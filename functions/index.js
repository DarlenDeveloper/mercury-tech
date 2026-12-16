import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

initializeApp();
const db = getFirestore();

// AI shopping & customer-service assistant (Gemini-backed callable function).
export { aiAgent } from "./ai-agent.js";
export {
  submitStarlinkInquiry,
  onStarlinkInquiryCreatedWhatsApp,
  onStarlinkOrderCreatedWhatsApp,
  onStarlinkQuotationCreatedWhatsApp,
} from "./starlink-inquiries.js";
export {
  saveLeasingProducts,
  submitLeasingInquiry,
  onLeasingInquiryCreatedWhatsApp,
} from "./leasing.js";

// Admin-only AI writing assistant for catalog descriptions.
export { enhanceProductDescription } from "./product-description.js";

// Public key-authenticated REST API (products, orders, quotations, repairs).
export { api } from "./api.js";

// Admin-only callables to manage API keys.
export {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  deleteApiKey,
  getApiActivity,
} from "./apikeys-admin.js";

// Workshop technicians exist independently of Firebase Auth accounts.
export {
  manageTechnician,
  listTechnicians,
  onUserTechnicianMatch,
} from "./technicians-admin.js";
export { downloadRepairJobCard } from "./repair-job-card.js";

// Transactional notifications: order / quotation / repair status changes
// (per-user push + in-app feed) plus admin alerts on new activity.
export {
  onOrderStatusChanged,
  onQuotationStatusChanged,
  onRepairStatusChanged,
  onRepairCreatedWhatsApp,
  onRepairAssignmentsChanged,
  onOrderCreatedNotifyAdmins,
  onRepairCreatedNotifyAdmins,
  onQuotationCreatedNotifyAdmins,
} from "./notifications.js";

/**
 * Daily cleanup of API request logs older than 30 days, so the apiLogs
 * collection doesn't grow unbounded. Runs once a day; deletes in batches.
 */
export const cleanupApiLogs = onSchedule("every 24 hours", async () => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  let totalDeleted = 0;
  // Delete in batches of 400 to stay under Firestore's 500-write batch limit.
  while (true) {
    const snap = await db
      .collection("apiLogs")
      .where("timestamp", "<", cutoff)
      .limit(400)
      .get();

    if (snap.empty) break;

    const batch = db.batch();
    snap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    totalDeleted += snap.size;

    if (snap.size < 400) break;
  }

  if (totalDeleted > 0) {
    console.log(`cleanupApiLogs: deleted ${totalDeleted} log(s) older than 30 days`);
  }
});

/**
 * Triggered when a new notification document is created.
 * If status is "sent", sends push notification to all users via FCM topic.
 */
export const onNotificationCreated = onDocumentCreated(
  "notifications/{notifId}",
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    // Only send if status is "sent"
    if (data.status !== "sent") return;

    await sendPushNotification(data.title, data.message, data.audience, event.params.notifId);
  }
);

/**
 * Runs every minute to check for scheduled notifications that are due.
 */
export const processScheduledNotifications = onSchedule(
  "every 1 minutes",
  async () => {
    const now = new Date();
    const snap = await db
      .collection("notifications")
      .where("status", "==", "scheduled")
      .where("scheduledAt", "<=", now)
      .get();

    if (snap.empty) return;

    const promises = snap.docs.map(async (doc) => {
      const data = doc.data();
      await sendPushNotification(data.title, data.message, data.audience, doc.id);
      await doc.ref.update({
        status: "sent",
        sentAt: FieldValue.serverTimestamp(),
      });
    });

    await Promise.all(promises);
    console.log(`Processed ${snap.size} scheduled notifications`);
  }
);

/**
 * Sends a push notification via FCM.
 * - "All customers" → sends to topic "all"
 * - Specific segment → sends to that topic
 * - Email/uid → sends to individual device token
 */
async function sendPushNotification(title, body, audience, notifId) {
  const messaging = getMessaging();

  try {
    if (audience === "All customers") {
      // Send to "all" topic — mobile app subscribes to this on login
      const result = await messaging.send({
        topic: "all",
        notification: { title, body },
        data: { notifId, type: "promo" },
        android: {
          priority: "high",
          notification: { channelId: "mercury_notifications" },
        },
        apns: {
          payload: { aps: { sound: "default", badge: 1 } },
        },
      });
      console.log(`Sent to topic "all":`, result);
    } else {
      // Try sending to a topic based on audience name (e.g. "Wishlist: Laptops" → topic "wishlist_laptops")
      const topicName = audience
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

      const result = await messaging.send({
        topic: topicName,
        notification: { title, body },
        data: { notifId, type: "targeted" },
        android: {
          priority: "high",
          notification: { channelId: "mercury_notifications" },
        },
        apns: {
          payload: { aps: { sound: "default", badge: 1 } },
        },
      });
      console.log(`Sent to topic "${topicName}":`, result);
    }

    // Update notification doc with delivery info
    await db.doc(`notifications/${notifId}`).update({
      deliveredAt: FieldValue.serverTimestamp(),
      deliveryStatus: "delivered",
    });
  } catch (error) {
    console.error("FCM send error:", error);
    await db.doc(`notifications/${notifId}`).update({
      deliveryStatus: "failed",
      deliveryError: error.message,
    });
  }
}

// Payment-gated repair workflow and public status lookup.
export { manageRepair, listRepairPayments, lookupRepairStatus } from "./repair-admin.js";

// Daily, idempotent reminders for technicians with open assigned repair jobs.
export { sendTechnicianRepairReminders } from "./technician-reminders.js";

// Staff-only customer WhatsApp reminder history and failure monitoring.
export { listRepairReminders } from "./reminders-admin.js";

// Super-admin-only staff dashboard and page access management.
export { manageAdminAccess } from "./admin-access.js";
