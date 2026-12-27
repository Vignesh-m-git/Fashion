/**
 * WhatsApp deep-link helper.
 *
 * RULE: we never invent a business phone number. If no number is configured in
 * site config, `buildWhatsAppLink` returns `null` and the UI falls back to the
 * Instagram profile. The link format follows WhatsApp's official click-to-chat
 * API: https://wa.me/<number>?text=<urlencoded>
 */

export function buildWhatsAppLink(number: string, message: string): string | null {
  const n = number.trim().replace(/[^0-9]/g, '');
  if (n.length < 8) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export interface EnquirySeed {
  productName?: string;
  collectionName?: string;
  customization?: string;
  deliveryDate?: string;
  notes?: string;
}

/** Build a prefilled, human-readable enquiry message for WhatsApp. */
export function buildEnquiryMessage(seed: EnquirySeed): string {
  const lines: string[] = [];
  lines.push(`Hello ${'Fashion Outfits'}, I would like to enquire about a custom blouse.`);
  if (seed.productName) lines.push(`• Design of interest: ${seed.productName}`);
  if (seed.collectionName) lines.push(`• Collection: ${seed.collectionName}`);
  if (seed.customization) lines.push(`• Customisation: ${seed.customization}`);
  if (seed.deliveryDate) lines.push(`• Preferred delivery date: ${seed.deliveryDate}`);
  if (seed.notes) lines.push(`• Notes: ${seed.notes}`);
  lines.push('Could you please share availability, pricing and the next steps? Thank you.');
  return lines.join('\n');
}
