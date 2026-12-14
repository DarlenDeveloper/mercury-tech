import test from "node:test";
import assert from "node:assert/strict";
import {
  isStarlinkOrder,
  starlinkInquiryMessage,
  validateStarlinkInquiry,
} from "../starlink-inquiries.js";

test("validates and normalizes a Starlink inquiry before staff notification", () => {
  const inquiry = validateStarlinkInquiry({
    name: "  Amina   N. ",
    email: " AMINA@example.com ",
    region: "Other",
    location: " Jinja Town ",
    question: "Can I use this at my field office?",
  });
  assert.equal(inquiry.name, "Amina N.");
  assert.equal(inquiry.email, "amina@example.com");
  assert.match(starlinkInquiryMessage("abc123", inquiry), /Location: Other \(Jinja Town\)/);
  assert.throws(() => validateStarlinkInquiry({ ...inquiry, region: "Unknown" }), /Choose a region/);
});

test("only Starlink kit orders qualify for the Starlink order alert", () => {
  const kit = "starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";
  assert.equal(isStarlinkOrder({ items: [{ productId: "router" }, { productId: kit }] }), true);
  assert.equal(isStarlinkOrder({ items: [{ productId: "router", name: "Starlink Mini sticker" }] }), false);
  assert.equal(isStarlinkOrder({}), false);
});
