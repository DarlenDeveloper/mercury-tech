import test from "node:test";
import assert from "node:assert/strict";
import {
  handleSaveLeasingProducts,
  leasingInquiryMessage,
  validateLeasingInquiry,
  validateLeasingProductIds,
} from "../leasing.js";

test("leasing request normalizes contact details and includes the selected product in the staff message", () => {
  const inquiry = validateLeasingInquiry({
    name: "  Amina   K. ",
    email: " AMINA@example.com ",
    phone: "0707 123 456",
    organization: "  Kampala School ",
    location: "  Kampala ",
    term: "medium-term",
    productId: "printer-123",
    quantity: "3",
    message: "We need three printers for our new campus.",
  });
  assert.equal(inquiry.phone, "+256707123456");
  assert.equal(inquiry.email, "amina@example.com");
  assert.equal(inquiry.quantity, 3);
  assert.match(leasingInquiryMessage("abc123", { ...inquiry, productName: "Office Printer" }), /Product: Office Printer/);
  assert.match(leasingInquiryMessage("abc123", { ...inquiry, productName: "Office Printer" }), /Organisation: Kampala School/);
  assert.throws(() => validateLeasingInquiry({ ...inquiry, phone: "not-a-phone" }), /valid phone/);
  assert.throws(() => validateLeasingInquiry({ ...inquiry, term: "free" }), /lease duration/);
});

test("only sales staff with leasing access can publish selected products", async () => {
  const writes = [];
  const db = {
    doc: path => ({
      get: async () => ({ data: () => path === "config/admins" ? {
        admins: [
          { email: "leasing@example.com", access: "admin", dashboards: ["sales"], pages: ["leasing"] },
          { email: "other@example.com", access: "admin", dashboards: ["sales"], pages: ["products"] },
        ],
      } : {} }),
      set: async data => { writes.push({ path, data }); },
    }),
    collection: name => ({
      doc: id => ({ get: async () => ({ exists: id === "printer-123", data: () => ({ status: "published" }) }) }),
      add: async () => {},
    }),
  };
  const request = email => ({ auth: { uid: email, token: { email } }, data: { productIds: ["printer-123"] } });
  await assert.rejects(handleSaveLeasingProducts(request("other@example.com"), db), /do not have access/);
  await assert.rejects(handleSaveLeasingProducts(request("leasing@example.com"), {
    ...db,
    collection: () => ({ doc: () => ({ get: async () => ({ exists: false }) }) }),
  }), /unavailable/);
  const result = await handleSaveLeasingProducts(request("leasing@example.com"), db);
  assert.deepEqual(result.productIds, ["printer-123"]);
  assert.deepEqual(writes[0].data.productIds, ["printer-123"]);
});

test("leasing selection rejects duplicates and excess products", () => {
  assert.deepEqual(validateLeasingProductIds(["one", "two"]), ["one", "two"]);
  assert.throws(() => validateLeasingProductIds(["one", "one"]), /without duplicates/);
  assert.throws(() => validateLeasingProductIds(Array.from({ length: 13 }, (_, index) => `product-${index}`)), /up to 12/);
  assert.throws(() => validateLeasingProductIds(["path/escape"]), /valid products/);
});
