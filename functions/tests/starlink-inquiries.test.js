import test from "node:test";
import assert from "node:assert/strict";
import {
  isStarlinkOrder,
  isStarlinkQuotation,
  starlinkInquiryMessage,
  validateStarlinkInquiry,
} from "../starlink-inquiries.js";

test("validates and normalizes a Starlink inquiry before staff notification", () => {
  const inquiry = validateStarlinkInquiry({
    name: "  Amina   N. ",
    email: " AMINA@example.com ",
    phone: "0755 123 456",
    region: "Other",
    location: " Jinja Town ",
    question: "Can I use this at my field office?",
  });
  assert.equal(inquiry.name, "Amina N.");
  assert.equal(inquiry.email, "amina@example.com");
  assert.equal(inquiry.phone, "+256755123456");
  assert.match(starlinkInquiryMessage("abc123", inquiry), /Location: Other \(Jinja Town\)/);
  assert.match(starlinkInquiryMessage("abc123", inquiry), /Phone\/WhatsApp: \+256755123456/);
  assert.throws(() => validateStarlinkInquiry({ ...inquiry, region: "Unknown" }), /Choose a region/);
  assert.throws(() => validateStarlinkInquiry({ ...inquiry, phone: "not-a-number" }), /valid phone/);
});

test("only Starlink kit orders qualify for the Starlink order alert", () => {
  const kit = "starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";
  assert.equal(isStarlinkOrder({ items: [{ productId: "router" }, { productId: kit }] }), true);
  assert.equal(isStarlinkOrder({ items: [{ productId: "router", name: "Starlink Mini sticker" }] }), false);
  assert.equal(isStarlinkOrder({}), false);
});

test("Starlink quotes qualify from both product and cart requests", () => {
  const kit = "starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";
  assert.equal(isStarlinkQuotation({ productId: kit, productName: "Starlink Mini" }), true);
  assert.equal(isStarlinkQuotation({ productId: "bulk-cart", productName: "Cart (2 items): 1× Laptop, 1× Starlink Mini Portable Satellite Internet Kit" }), true);
  assert.equal(isStarlinkQuotation({ productId: "bulk-cart", productName: "Cart (1 item): 1× Laptop" }), false);
  assert.equal(isStarlinkQuotation({ productId: "other-router", productName: "Starlink Mini sticker" }), false);
});
