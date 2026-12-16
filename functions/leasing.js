import { createHash } from "node:crypto";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { adminHasDashboard, adminHasPage } from "./admin-access.js";
import {
  KACYBER_APP_ID,
  KACYBER_API_KEY,
  KacyberWhatsAppError,
  normalizeWhatsAppMsisdn,
  sendKacyberWhatsApp,
} from "./kacyber-whatsapp.js";

const LEASING_HANDLER_NUMBER = "256707749509";
const MAX_FEATURED_PRODUCTS = 12;
const TERMS = new Set(["short-term", "medium-term", "long-term", "lease-to-own", "not-sure"]);

function cleanText(value, max) {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, max + 1);
}

export function validateLeasingProductIds(value) {
  if (!Array.isArray(value) || value.length > MAX_FEATURED_PRODUCTS) {
    throw new HttpsError("invalid-argument", `Select up to ${MAX_FEATURED_PRODUCTS} products.`);
  }
  const ids = value.map(id => typeof id === "string" ? id.trim() : "");
  if (ids.some(id => !id || id.length > 200 || id.includes("/")) || new Set(ids).size !== ids.length) {
    throw new HttpsError("invalid-argument", "Select valid products without duplicates.");
  }
  return ids;
}

export function validateLeasingInquiry(data) {
  const name = cleanText(data?.name, 100);
  const email = cleanText(data?.email, 254).toLowerCase();
  const phoneInput = cleanText(data?.phone, 30);
  const phoneDigits = normalizeWhatsAppMsisdn(phoneInput);
  const organization = cleanText(data?.organization, 120);
  const location = cleanText(data?.location, 120);
  const term = cleanText(data?.term, 30);
  const productId = cleanText(data?.productId, 200);
  const quantity = Number(data?.quantity);
  const message = cleanText(data?.message, 1500);

  if (name.length < 2 || name.length > 100) throw new HttpsError("invalid-argument", "Enter your full name.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpsError("invalid-argument", "Enter a valid email address.");
  if (!phoneInput || !/^[+\d\s().-]+$/.test(phoneInput) || !phoneDigits) throw new HttpsError("invalid-argument", "Enter a valid phone number.");
  if (organization.length > 120) throw new HttpsError("invalid-argument", "Enter a shorter organisation name.");
  if (location.length < 2 || location.length > 120) throw new HttpsError("invalid-argument", "Enter your town or location.");
  if (!TERMS.has(term)) throw new HttpsError("invalid-argument", "Choose a lease duration.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) throw new HttpsError("invalid-argument", "Enter a quantity between 1 and 1000.");
  if (productId && (productId.length > 200 || productId.includes("/"))) throw new HttpsError("invalid-argument", "Choose a valid product.");
  if (message.length < 10 || message.length > 1500) throw new HttpsError("invalid-argument", "Enter a message between 10 and 1500 characters.");

  return { name, email, phone: `+${phoneDigits}`, organization, location, term, productId, quantity, message };
}

export function leasingInquiryMessage(id, inquiry) {
  return [
    "New leasing request",
    `Ref: ${id}`,
    `Name: ${inquiry.name}`,
    inquiry.organization ? `Organisation: ${inquiry.organization}` : "",
    `Phone: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Location: ${inquiry.location}`,
    `Product: ${inquiry.productName || "General leasing enquiry"}`,
    `Quantity: ${inquiry.quantity}`,
    `Term: ${inquiry.term}`,
    `Request: ${inquiry.message}`,
  ].filter(Boolean).join("\n").slice(0, 1024);
}

async function requireLeasingAdmin(request, db) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const email = String(request.auth.token.email || "").trim().toLowerCase();
  const config = (await db.doc("config/admins").get()).data() || {};
  const entry = (config.admins || []).find(item => item.email?.toLowerCase() === email)
    || ((config.emails || []).some(item => item.toLowerCase() === email)
      ? { email, access: "super_admin", pages: ["*"] }
      : null);
  if (!entry || !adminHasDashboard(entry, "sales") || !adminHasPage(entry, "leasing")) {
    throw new HttpsError("permission-denied", "You do not have access to leasing products.");
  }
  return email;
}

export async function handleSaveLeasingProducts(request, db) {
  const email = await requireLeasingAdmin(request, db);
  const productIds = validateLeasingProductIds(request.data?.productIds);
  const products = await Promise.all(productIds.map(id => db.collection("products").doc(id).get()));
  if (products.some(snapshot => !snapshot.exists || snapshot.data()?.status === "draft")) {
    throw new HttpsError("failed-precondition", "One or more selected products are unavailable for the public page.");
  }
  await db.doc("config/leasing").set({ productIds, updatedBy: email, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  try {
    await db.collection("audit_logs").add({ actor: email, actorId: request.auth.uid, action: "leasing_products_updated", target: "Leasing page", details: `${productIds.length} products selected`, timestamp: FieldValue.serverTimestamp() });
  } catch (error) {
    console.error("Leasing audit write failed", error?.message || error);
  }
  return { saved: true, productIds };
}

export const saveLeasingProducts = onCall(request => handleSaveLeasingProducts(request, getFirestore()));

export const submitLeasingInquiry = onCall(async request => {
  if (request.data?.website) return { received: true };
  const inquiry = validateLeasingInquiry(request.data);
  const db = getFirestore();
  let productName = "";
  if (inquiry.productId) {
    const config = (await db.doc("config/leasing").get()).data() || {};
    if (!Array.isArray(config.productIds) || !config.productIds.includes(inquiry.productId)) {
      throw new HttpsError("invalid-argument", "This product is no longer available for leasing. Please refresh the page.");
    }
    const product = await db.collection("products").doc(inquiry.productId).get();
    if (!product.exists || product.data()?.status === "draft") {
      throw new HttpsError("invalid-argument", "This product is no longer available for leasing. Please refresh the page.");
    }
    productName = String(product.data()?.name || "").slice(0, 200);
  }

  const bucket = createHash("sha256").update(inquiry.email).digest("hex");
  const throttleRef = db.collection("leasing_inquiry_throttles").doc(bucket);
  const inquiryRef = db.collection("leasing_inquiries").doc();
  await db.runTransaction(async transaction => {
    const previous = await transaction.get(throttleRef);
    const last = previous.data()?.lastSubmittedAt?.toMillis?.() ?? 0;
    if (Date.now() - last < 5 * 60 * 1000) {
      throw new HttpsError("resource-exhausted", "Please wait a few minutes before sending another request.");
    }
    transaction.set(throttleRef, { lastSubmittedAt: FieldValue.serverTimestamp() });
    transaction.create(inquiryRef, { ...inquiry, productName, source: "leasing", status: "new", createdAt: FieldValue.serverTimestamp() });
  });
  return { received: true, inquiryId: inquiryRef.id };
});

export const onLeasingInquiryCreatedWhatsApp = onDocumentCreated({
  document: "leasing_inquiries/{inquiryId}",
  secrets: [KACYBER_APP_ID, KACYBER_API_KEY],
  retry: true,
}, async event => {
  const inquiry = event.data?.data();
  if (!inquiry) return;
  const id = event.params.inquiryId;
  const logRef = getFirestore().collection("leasing_whatsapp_notifications").doc(id);
  const previous = await logRef.get();
  if (["accepted", "sent", "delivered", "read"].includes(previous.data()?.providerStatus)) return;
  try {
    const result = await sendKacyberWhatsApp({
      appId: KACYBER_APP_ID.value(),
      apiKey: KACYBER_API_KEY.value(),
      to: LEASING_HANDLER_NUMBER,
      text: leasingInquiryMessage(id, inquiry),
      idempotencyKey: `leasing_inquiry_${id}`,
    });
    await logRef.set({ sourceId: id, recipient: LEASING_HANDLER_NUMBER, providerStatus: result.status || "accepted", messageId: result.messageId || "", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (error) {
    const retryable = error instanceof KacyberWhatsAppError ? error.retryable : true;
    await logRef.set({ sourceId: id, recipient: LEASING_HANDLER_NUMBER, providerStatus: "failed", retryable, failureReason: String(error?.message || error).slice(0, 500), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    if (retryable) throw error;
  }
});
