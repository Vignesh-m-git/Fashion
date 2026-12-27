/**
 * Unit tests for pure modules (run: npm test). Uses node:test — no extra deps.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildEnquiryMessage, buildWhatsAppLink } from '../src/lib/whatsapp';
import { placeholderSVG } from '../src/lib/placeholder';
import { COLLECTIONS, PRODUCTS, getProductsByCollection } from '../src/data/catalog';
import { SITE } from '../src/data/site';

test('WhatsApp link is null when no number is configured (never invent a contact)', () => {
  assert.equal(buildWhatsAppLink('', 'hi'), null);
  assert.equal(buildWhatsAppLink('  ', 'hi'), null);
  assert.equal(SITE.contact.whatsappNumber, '');
});

test('WhatsApp link strips formatting and URL-encodes the message', () => {
  const url = buildWhatsAppLink('+91 98765-43210', 'Hello & welcome?');
  assert.equal(url, 'https://wa.me/919876543210?text=Hello%20%26%20welcome%3F');
});

test('Enquiry message includes only provided fields and never claims an order', () => {
  const msg = buildEnquiryMessage({ productName: 'Malli Aari Blouse' });
  assert.match(msg, /Malli Aari Blouse/);
  assert.doesNotMatch(msg, /Collection:/);
  assert.doesNotMatch(msg, /order (is )?confirmed/i);
});

test('Placeholder SVG is deterministic and escapes titles', () => {
  const a = placeholderSVG({ title: 'A & <B>', kind: 'front', seed: 'x' });
  const b = placeholderSVG({ title: 'A & <B>', kind: 'front', seed: 'x' });
  assert.equal(a, b);
  assert.match(a, /A &amp; &lt;B&gt;/);
  assert.match(a, /SAMPLE FRAME/);
});

test('Catalogue integrity: unique ids, every product maps to a collection, bridal starts at indicative price', () => {
  const ids = PRODUCTS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const collIds = new Set(COLLECTIONS.map((c) => c.id));
  for (const p of PRODUCTS) assert.ok(collIds.has(p.collectionId), `${p.id} has unknown collection`);
  assert.ok(getProductsByCollection('bridal').length > 0);
  for (const p of PRODUCTS.filter((x) => x.priceFrom !== undefined)) {
    assert.ok((p.priceFrom ?? 0) > 0);
  }
});
