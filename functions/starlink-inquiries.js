import { createHash } from "node:crypto";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import {
  KACYBER_APP_ID,
  KACYBER_API_KEY,
  KacyberWhatsAppError,
  normalizeWhatsAppMsisdn,
  sendKacyberWhatsApp,
} from "./kacyber-whatsapp.js";

const STAFF_NUMBER = "256755123452";
const STARLINK_PRODUCT_ID = "starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";
const REGIONS = new Set(["Central", "Eastern", "Northern", "Western", "Other"]);

export function validateStarlinkInquiry(data) {
  const name = String(data?.name ?? "").trim().replace(/\s+/g, " ");
  const email = String(data?.email ?? "").trim().toLowerCase();
  const phoneInput = String(data?.phone ?? "").trim();
  const phoneDigits = phoneInput ? normalizeWhatsAppMsisdn(phoneInput) : "";
  const region = String(data?.region ?? "").trim();
  const location = String(data?.location ?? "").trim().replace(/\s+/g, " ");
  const question = String(data?.question ?? "").trim();
  if (name.length < 2 || name.length > 100) throw new HttpsError("invalid-argument", "Enter your full name.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpsError("invalid-argument", "Enter a valid email address.");
  if (phoneInput && (!/^[+\d\s().-]+$/.test(phoneInput) || !phoneDigits)) throw new HttpsError("invalid-argument", "Enter a valid phone or WhatsApp number.");
  if (!REGIONS.has(region)) throw new HttpsError("invalid-argument", "Choose a region.");
  if (region === "Other" && (location.length < 2 || location.length > 100)) throw new HttpsError("invalid-argument", "Enter your location.");
  if (question.length < 10 || question.length > 1500) throw new HttpsError("invalid-argument", "Enter a question between 10 and 1500 characters.");
  return { name, email, phone: phoneDigits ? `+${phoneDigits}` : "", region, location: region === "Other" ? location : "", question };
}

export function starlinkInquiryMessage(id, inquiry) {
  return [
    "Inquiry created - Starlink Mini",
    `Ref: ${id}`,
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone/WhatsApp: ${inquiry.phone}` : "",
    `Location: ${inquiry.region}${inquiry.location ? ` (${inquiry.location})` : ""}`,
    `Question: ${inquiry.question}`,
  ].filter(Boolean).join("\n").slice(0, 1024);
}

export function isStarlinkOrder(order) {
  return Array.isArray(order?.items) && order.items.some(item => item?.productId === STARLINK_PRODUCT_ID);
}

export function isStarlinkQuotation(quotation) {
  if (quotation?.productId === STARLINK_PRODUCT_ID) return true;
  // Cart quotes currently store their items in the product name, not as IDs.
  return quotation?.productId === "bulk-cart" && /\bstarlink\s+mini\b/i.test(quotation.productName || "");
}

export const submitStarlinkInquiry = onCall(async request => {
  // A hidden honeypot field quietly discards automated submissions.
  if (request.data?.website) return { received: true };
  const inquiry = validateStarlinkInquiry(request.data);
  const db = getFirestore();
  const bucket = createHash("sha256").update(inquiry.email).digest("hex");
  const throttleRef = db.collection("starlink_inquiry_throttles").doc(bucket);
  const inquiryRef = db.collection("starlink_inquiries").doc();
  await db.runTransaction(async transaction => {
    const previous = await transaction.get(throttleRef);
    const last = previous.data()?.lastSubmittedAt?.toMillis?.() ?? 0;
    if (Date.now() - last < 5 * 60 * 1000) {
      throw new HttpsError("resource-exhausted", "Please wait a few minutes before sending another question.");
    }
    transaction.set(throttleRef, { lastSubmittedAt: FieldValue.serverTimestamp() });
    transaction.create(inquiryRef, { ...inquiry, source: "starlink-uganda", status: "new", createdAt: FieldValue.serverTimestamp() });
  });
  return { received: true, inquiryId: inquiryRef.id };
});

async function sendStaffAlert(kind, id, message) {
  const logRef = getFirestore().collection("starlink_whatsapp_notifications").doc(`${kind}_${id}`);
  const previous = await logRef.get();
  if (["accepted", "sent", "delivered", "read"].includes(previous.data()?.providerStatus)) return;
  try {
    const result = await sendKacyberWhatsApp({
      appId: KACYBER_APP_ID.value(),
      apiKey: KACYBER_API_KEY.value(),
      to: STAFF_NUMBER,
      text: message.slice(0, 1024),
      idempotencyKey: `${kind}_${id}`,
    });
    await logRef.set({ kind, sourceId: id, recipient: STAFF_NUMBER, providerStatus: result.status || "accepted", messageId: result.messageId || "", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (error) {
    const retryable = error instanceof KacyberWhatsAppError ? error.retryable : true;
    await logRef.set({ kind, sourceId: id, recipient: STAFF_NUMBER, providerStatus: "failed", retryable, failureReason: String(error?.message || error).slice(0, 500), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    if (retryable) throw error;
  }
}

export const onStarlinkInquiryCreatedWhatsApp = onDocumentCreated({
  document: "starlink_inquiries/{inquiryId}",
  secrets: [KACYBER_APP_ID, KACYBER_API_KEY],
  retry: true,
}, async event => {
  const inquiry = event.data?.data();
  if (!inquiry) return;
  await sendStaffAlert("inquiry", event.params.inquiryId, starlinkInquiryMessage(event.params.inquiryId, inquiry));
});

export const onStarlinkOrderCreatedWhatsApp = onDocumentCreated({
  document: "orders/{orderId}",
  secrets: [KACYBER_APP_ID, KACYBER_API_KEY],
  retry: true,
}, async event => {
  const order = event.data?.data();
  if (!isStarlinkOrder(order)) return;
  let customer = order.userName || "Customer";
  let email = order.userEmail || "";
  if (order.userId) {
    try {
      const user = await getAuth().getUser(order.userId);
      customer = order.userName || user.displayName || customer;
      email = order.userEmail || user.email || email;
    } catch (error) {
      console.warn(`Could not resolve customer for Starlink order ${event.params.orderId}`, error?.message || error);
    }
  }
  const items = order.items.filter(item => item?.productId === STARLINK_PRODUCT_ID);
  const message = [
    "Order created - Starlink Mini",
    `Ref: ${event.params.orderId}`,
    `Customer: ${customer}`,
    email ? `Email: ${email}` : "",
    `Kit quantity: ${items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)}`,
    Number.isFinite(Number(order.totalUsd)) ? `Order total: USD ${Number(order.totalUsd).toFixed(2)}` : "",
    `Delivery: ${order.deliveryAddress || "Not provided"}`,
    `Payment: ${order.paymentMethod || "Not provided"}`,
  ].filter(Boolean).join("\n");
  await sendStaffAlert("order", event.params.orderId, message);
});

export const onStarlinkQuotationCreatedWhatsApp = onDocumentCreated({
  document: "quotations/{quotationId}",
  secrets: [KACYBER_APP_ID, KACYBER_API_KEY],
  retry: true,
}, async event => {
  const quotation = event.data?.data();
  if (!isStarlinkQuotation(quotation)) return;
  let customer = quotation.userName || "Customer";
  let email = quotation.userEmail || "";
  if (quotation.userId && (!quotation.userName || !quotation.userEmail)) {
    try {
      const user = await getAuth().getUser(quotation.userId);
      customer = quotation.userName || user.displayName || customer;
      email = quotation.userEmail || user.email || email;
    } catch (error) {
      console.warn(`Could not resolve customer for Starlink quotation ${event.params.quotationId}`, error?.message || error);
    }
  }
  const message = [
    "Quote requested - Starlink Mini",
    `Ref: ${event.params.quotationId}`,
    `Customer: ${customer}`,
    email ? `Email: ${email}` : "",
    quotation.userPhone ? `Phone: ${quotation.userPhone}` : "",
    `Product: ${quotation.productName || "Starlink Mini"}`,
    quotation.message ? `Request: ${quotation.message}` : "",
  ].filter(Boolean).join("\n");
  await sendStaffAlert("quotation", event.params.quotationId, message);
});
