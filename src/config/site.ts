/**
 * Single source of truth for every fact that is still open in the spec.
 * Anything in [brackets] is a placeholder that must be replaced before launch
 * (see "Facts to fill in" in the master build spec).
 */

export const company = {
  name: 'Infinitair',
  legalName: 'Infinitair Industrial Systems Corp.',
  city: '[City]', // Office city in Cavite, if it can be published
  year: 2026,
};

export const contact = {
  /** Shown to people. */
  phoneDisplay: '+63 9XX XXX XXXX',
  /** Used in tel: links. Digits only after the plus. */
  phoneE164: '+639000000000',
  /** Viber business number in E.164. */
  viberE164: '+639000000000',
  email: 'hello@infinitair.com',
  facebook: 'https://www.facebook.com/',
  officeHours: 'Mon to Sat, [8:00 AM to 5:00 PM]',
  replyHours: '[X]', // "Expect a reply within [X] business hours"
};

export const coverage = {
  /** Areas the team can reach same-week. Add confirmed areas here. */
  areas: ['Cavite', 'Laguna', 'Batangas'],
  extra: '[confirmed areas]',
};

export const team = {
  joseph: { name: 'Joseph Detecio', role: 'Sales Director', years: '[X]' },
  guillermo: { name: 'Guillermo Borabo', role: 'Technical Lead', years: '[X]' },
};

/** Copy toggles that the team meeting decides. */
export const features = {
  /** Free site assessment offer. Built and hidden until the team approves it. */
  freeAssessment: false,
  /** "We service Sollant and other major screw compressor brands." */
  showBrandsLine: false,
  /** Vendor accreditation line on About. Turn on after incorporation. */
  showAccreditation: false,
  /** Set true once Guillermo has signed off on every spec table and bullet. */
  specsSignedOff: false,
};

/**
 * Form delivery. Formspree-compatible endpoints (POST FormData, Accept: application/json).
 * Sales: quote, sizing, parts. Service: maintenance, installation, assessment, breakdown.
 * Set the shared CC inbox in each form's dashboard so nothing dies in one inbox.
 * Leave empty in development: the form then shows the thank-you state without sending.
 */
export const forms = {
  salesEndpoint: import.meta.env.PUBLIC_FORM_SALES ?? '',
  serviceEndpoint: import.meta.env.PUBLIC_FORM_SERVICE ?? '',
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '',
};

export const tel = `tel:${contact.phoneE164}`;
export const viberLink = `viber://chat?number=${encodeURIComponent(contact.viberE164)}`;

export const coverageSentence = `${coverage.areas.slice(0, -1).join(', ')}, ${coverage.areas.at(-1)}`;
