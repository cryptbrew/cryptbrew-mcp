import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ABOUT,
  CONTACT,
  HOW_IT_WORKS,
  LINKS,
  LOCK_INFO,
  PRICING,
  RECEIPTS_BRANDING,
  faqEntries,
  formatFaqAnswer,
  matchFaq,
} from "../content.js";

describe("product content", () => {
  it("about mentions invoicing and non-custody", () => {
    assert.match(ABOUT, /Bitcoin invoicing/i);
    assert.match(ABOUT, /private keys/i);
    assert.match(ABOUT, /not long-term custody/i);
  });

  it("pricing includes 1% min 10 sats and free app, not Lock price", () => {
    assert.match(PRICING, /1%/);
    assert.match(PRICING, /10 sats/i);
    assert.match(PRICING, /free/i);
    assert.doesNotMatch(PRICING, /\$9\.99/);
    assert.match(LOCK_INFO, /\$9\.99/);
  });

  it("links include required URLs", () => {
    for (const url of [
      "https://www.cryptbrew.com",
      "https://www.cryptbrew.com/help.html",
      "https://www.cryptbrew.com/downloads/",
      "https://www.cryptbrew.com/llms.txt",
      "https://www.cryptbrew.com/support.html",
      "https://api.cryptbrew.com/redoc",
      "https://php.cryptbrew.com/payment-link.php",
      "https://api.cryptbrew.com/payments/health",
      "https://api.cryptbrew.com/health",
    ]) {
      assert.ok(LINKS.includes(url), `missing ${url}`);
    }
  });

  it("links still point Lock seekers to lock page or lock tool", () => {
    assert.match(LINKS, /lock/i);
  });

  it("how it works and lock and contact are non-empty", () => {
    assert.ok(HOW_IT_WORKS.length > 80);
    assert.match(LOCK_INFO, /Touch ID/i);
    assert.match(LOCK_INFO, /cryptbrew\/tap/);
    assert.match(LOCK_INFO, /brew install --cask cryptbrew-lock/);
    assert.match(LOCK_INFO, /separate/i);
    assert.match(CONTACT, /support@cryptbrew\.com/);
    assert.match(CONTACT, /707/);
    assert.match(CONTACT, /hello@cryptbrew\.com/);
  });
});

describe("faq", () => {
  it("loads 8–25 FAQ entries", () => {
    assert.ok(faqEntries.length >= 8 && faqEntries.length <= 25);
  });

  it("matches fee-related questions", () => {
    const hits = matchFaq("What are the fees?");
    assert.ok(hits.length >= 1);
    assert.match(hits[0]!.answer, /1%/);
  });

  it("matches custody questions", () => {
    const hits = matchFaq("Do you store my private keys?");
    assert.ok(hits.some((h) => /private keys/i.test(h.answer)));
  });

  it("formatFaqAnswer returns structured text", () => {
    const text = formatFaqAnswer("How do I get support?");
    assert.match(text, /Matched FAQ/);
    assert.match(text, /support@cryptbrew\.com|WhatsApp/i);
  });
});

describe("receipts and store branding", () => {
  it("covers email receipt, store logo, payout destination and cancel", () => {
    assert.match(RECEIPTS_BRANDING, /Email receipt/);
    assert.match(RECEIPTS_BRANDING, /Processing fee \(1%\)/);
    assert.match(RECEIPTS_BRANDING, /Settings > Account > Store logo/);
    assert.match(RECEIPTS_BRANDING, /Powered by Cryptbrew/);
    assert.doesNotMatch(RECEIPTS_BRANDING, /via Cryptbrew/);
    assert.match(RECEIPTS_BRANDING, /5 logos per account every 24 hours/);
    assert.match(RECEIPTS_BRANDING, /Report this receipt/);
    assert.match(RECEIPTS_BRANDING, /Sent to Lightning address/);
    assert.match(RECEIPTS_BRANDING, /120 minutes/);
    assert.match(RECEIPTS_BRANDING, /48 hours/);
  });

  it("does not mix CryptBrew Lock into receipts copy", () => {
    assert.doesNotMatch(RECEIPTS_BRANDING, /lock/i);
  });

  it("FAQ answers receipt, logo, payout and cancel questions", () => {
    const cases: Array<[string, RegExp]> = [
      ["Can I email a receipt to my customer?", /Email receipt/],
      ["How do I add my store logo to receipts?", /Store logo/],
      ["Does the payout sent email show the lightning address?", /Sent to Lightning address/],
      ["How do I cancel an invoice?", /Cancel invoice/],
    ];
    for (const [q, re] of cases) {
      const hits = matchFaq(q);
      assert.ok(hits.some((h) => re.test(h.answer)), `no match for: ${q}`);
    }
  });
});
