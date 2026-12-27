/**
 * Section 07 — custom order enquiry.
 *
 * - Validates client-side (name, phone digits, design, date not in the past).
 * - Builds a prefilled WhatsApp message. If no WhatsApp number is configured
 *   (SITE.contact.whatsappNumber is empty by design), the message is copied to
 *   the clipboard and the user is sent to Instagram instead.
 * - NEVER claims an order is placed or confirmed: the copy says it is an
 *   enquiry, and pricing/availability are confirmed by the atelier.
 */
import { buildEnquiryMessage, buildWhatsAppLink } from '../lib/whatsapp';
import type { FoConfig } from './config';

export function initEnquiry(cfg: FoConfig): void {
  const form = document.querySelector<HTMLFormElement>('#enquiry-form');
  if (!form) return;
  const success = document.querySelector<HTMLElement>('#enquiry-success');
  const status = document.querySelector<HTMLElement>('#enquiry-status');
  const dateInput = form.querySelector<HTMLInputElement>('input[name="deliveryDate"]');
  const designSelect = form.querySelector<HTMLSelectElement>('select[name="design"]');

  // Earliest sensible delivery date: today (local timezone).
  if (dateInput) {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    dateInput.min = d.toISOString().slice(0, 10);
  }

  // Preselect a design when arriving from a product explorer deep-link.
  const pre = new URLSearchParams(location.search).get('design');
  if (pre && designSelect) {
    const opt = Array.from(designSelect.options).find((o) => o.value === pre);
    if (opt) designSelect.value = pre;
  }

  const setError = (name: string, msg: string) => {
    const field = form.querySelector<HTMLElement>(`[data-field="${name}"]`);
    const err = field?.querySelector<HTMLElement>('.field__err');
    if (err) err.textContent = msg;
    field?.classList.toggle('field--error', !!msg);
    const input = form.elements.namedItem(name) as HTMLElement | null;
    input?.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  const validate = (data: FormData): boolean => {
    let ok = true;
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').replace(/\s|-/g, '');
    const date = String(data.get('deliveryDate') ?? '');
    const design = String(data.get('design') ?? '');

    setError('name', name.length < 2 ? 'Please enter your name.' : '');
    if (name.length < 2) ok = false;

    const phoneOk = /^\+?\d{10,13}$/.test(phone);
    setError('phone', phoneOk ? '' : 'Enter a valid mobile number with 10–13 digits.');
    if (!phoneOk) ok = false;

    setError('design', design ? '' : 'Choose a design or "Custom".');
    if (!design) ok = false;

    const dateOk = !date || (dateInput?.min ? date >= dateInput.min : true);
    setError('deliveryDate', dateOk ? '' : 'Please choose today or a later date.');
    if (!dateOk) ok = false;
    return ok;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (!validate(data)) {
      form.querySelector<HTMLElement>('.field--error input, .field--error select, .field--error textarea')?.focus();
      return;
    }

    const designLabel = designSelect?.selectedOptions[0]?.textContent?.trim() ?? '';
    const message = buildEnquiryMessage({
      productName: designLabel,
      customization: String(data.get('customization') ?? '').trim() || undefined,
      deliveryDate: String(data.get('deliveryDate') ?? '') || undefined,
      notes: String(data.get('notes') ?? '').trim() || undefined,
    });
    // Name is shared with the atelier in the message so they can reply to the right person.
    const fullMessage = `${message}\nName: ${String(data.get('name') ?? '').trim()}\nContact: ${String(data.get('phone') ?? '').trim()}`;

    const wa = buildWhatsAppLink(cfg.whatsappNumber, fullMessage);
    if (wa) {
      window.open(wa, '_blank', 'noopener,noreferrer');
      announce('Opening WhatsApp with your enquiry prefilled. Send it to start the conversation — your enquiry is not an order until the atelier confirms it.');
    } else {
      try {
        await navigator.clipboard.writeText(fullMessage);
        announce(`WhatsApp number not yet set on this site. Your enquiry is copied — paste it into a message to ${cfg.instagramHandle} on Instagram. It is not an order until the atelier confirms.`);
      } catch {
        announce(`Please copy your enquiry manually and message ${cfg.instagramHandle} on Instagram. It is not an order until the atelier confirms.`);
      }
      window.open(cfg.instagram, '_blank', 'noopener,noreferrer');
    }
    if (success) {
      success.classList.add('is-on');
      success.focus();
    }
    form.hidden = true;
  });

  function announce(text: string) {
    if (status) status.textContent = text;
  }
}
