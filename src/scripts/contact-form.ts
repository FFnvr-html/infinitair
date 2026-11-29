/**
 * Contact / RFQ form.
 * - ?type= preselects the request type (prefill map in the build spec); &model= fills the model.
 * - Breakdown replaces the form with a call prompt; details stay optional.
 * - Routes to the sales or service endpoint by type. Honeypot + optional Cloudflare Turnstile.
 * - Inline thank-you state, no page change.
 */

const form = document.querySelector<HTMLFormElement>('[data-rfq]')!;
const thanks = document.querySelector<HTMLElement>('[data-thanks]')!;
const body = form.querySelector<HTMLElement>('[data-form-body]')!;
const radios = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="request_type"]'));
const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
const status = form.querySelector<HTMLElement>('[data-status]')!;
const subject = form.querySelector<HTMLInputElement>('[data-subject]')!;

const LABELS: Record<string, string> = Object.fromEntries(
  radios.map((r) => [r.value, r.nextElementSibling?.textContent?.trim() ?? r.value]),
);

// ---------- Prefill from URL ----------
const params = new URLSearchParams(location.search);
let initial = params.get('type') ?? 'quote';
if (!radios.some((r) => r.value === initial)) initial = initial === 'audit' ? 'maintenance' : 'quote'; // audit falls back while the offer is hidden
const model = params.get('model');
if (model) {
  const m = form.querySelector<HTMLInputElement>('[data-model]');
  if (m) m.value = model;
}

let sendDetails = false;

function current() {
  return radios.find((r) => r.checked)?.value ?? 'quote';
}

function setSlide(el: Element, open: boolean) {
  el.classList.toggle('open', open);
  const inner = el.querySelector<HTMLElement>(':scope > .slide-inner');
  if (!inner) return;
  if (inner instanceof HTMLFieldSetElement) inner.disabled = !open;
  inner.toggleAttribute('inert', !open);
}

function update(fromUser = false) {
  const type = current();
  const isBd = type === 'breakdown';
  form.querySelectorAll('[data-when]').forEach((el) => {
    const when = (el as HTMLElement).dataset.when;
    setSlide(el, when === type && (!isBd || when === 'breakdown'));
  });
  setSlide(body, !isBd || sendDetails);
  document.body.classList.toggle('is-breakdown', isBd);
  subject.value = `Website request: ${LABELS[type]}`;
  if (fromUser) {
    const url = new URL(location.href);
    url.searchParams.set('type', type);
    if (type !== 'quote') url.searchParams.delete('model');
    history.replaceState(null, '', url);
  }
}

radios.forEach((r) => {
  r.checked = r.value === initial;
  r.addEventListener('change', () => {
    sendDetails = false;
    update(true);
  });
});
form.querySelector('[data-send-details]')?.addEventListener('click', () => {
  sendDetails = true;
  update();
  form.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
});
update();

// ---------- File label ----------
const file = form.querySelector<HTMLInputElement>('[data-file]');
const fileLabel = form.querySelector<HTMLElement>('[data-file-label]');
file?.addEventListener('change', () => {
  if (fileLabel && file.files?.[0]) fileLabel.textContent = `Attached: ${file.files[0].name}`;
});

// ---------- Turnstile (only if a site key is configured) ----------
const tsKey = form.dataset.turnstile;
if (tsKey) {
  const holder = form.querySelector<HTMLElement>('[data-ts]')!;
  holder.className = 'cf-turnstile';
  holder.dataset.sitekey = tsKey;
  holder.dataset.theme = 'light';
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  s.async = true;
  s.defer = true;
  document.head.append(s);
}

// ---------- Validation ----------
function validate(): boolean {
  let ok = true;
  let first: HTMLElement | null = null;
  form.querySelectorAll<HTMLInputElement>('.common input[name="name"], .common input[name="phone"], .common input[name="email"]').forEach((input) => {
    const field = input.closest('.field')!;
    const valid = input.checkValidity() && (!input.required || input.value.trim() !== '');
    field.classList.toggle('invalid', !valid);
    input.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      ok = false;
      first ??= input;
    }
  });
  const consent = form.querySelector<HTMLInputElement>('input[name="consent"]')!;
  const consentErr = form.querySelector('.consent-err')!;
  consentErr.classList.toggle('show', !consent.checked);
  if (!consent.checked) {
    ok = false;
    first ??= consent;
  }
  (first as HTMLElement | null)?.focus();
  return ok;
}
form.addEventListener('input', (e) => {
  const field = (e.target as HTMLElement).closest('.field.invalid');
  if (field) field.classList.remove('invalid');
  if ((e.target as HTMLInputElement).name === 'consent') form.querySelector('.consent-err')!.classList.remove('show');
});

// ---------- Submit ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  status.textContent = '';
  status.classList.remove('error');
  if (!validate()) return;

  const data = new FormData(form);
  if (String(data.get('_gotcha') ?? '') !== '') return; // bot

  const type = current();
  const route = radios.find((r) => r.checked)?.dataset.route ?? 'sales';
  const endpoint = route === 'service' ? form.dataset.service : form.dataset.sales;
  data.set('request_label', LABELS[type]);
  data.set('route', route === 'service' ? 'Service (Guillermo)' : 'Sales (Joseph)');
  if (!file?.files?.length) data.delete('nameplate');

  submit.disabled = true;
  submit.classList.add('is-sending');
  submit.querySelector('.submit-label')!.textContent = 'Sending';

  try {
    if (endpoint) {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } else {
      // No endpoint configured yet (development). Log and show the thank-you state.
      console.info('[rfq] No form endpoint configured. Payload:', Object.fromEntries(data.entries()));
      await new Promise((r) => setTimeout(r, 400));
    }
    submit.classList.add('is-done');
    showThanks(String(data.get('name') ?? ''), String(data.get('phone') ?? ''));
  } catch (err) {
    console.error(err);
    status.classList.add('error');
    status.textContent = "That didn't go through. Please try again, or call or message us on Viber.";
    submit.disabled = false;
    submit.classList.remove('is-sending');
    submit.querySelector('.submit-label')!.textContent = 'Send request';
  }
});

function showThanks(name: string, phone: string) {
  const first = name.trim().split(/\s+/)[0] || 'there';
  thanks.querySelector('[data-t-name]')!.textContent = first;
  thanks.querySelector('[data-t-phone]')!.textContent = phone.trim();
  form.hidden = true;
  thanks.hidden = false;
  thanks.focus();
  thanks.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
