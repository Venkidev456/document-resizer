export const SITE_URL = 'https://www.kbsnap.in';

/** Date the privacy policy and terms were last changed (shown on the page, in structured data and in the sitemap). */
export const LEGAL_PAGES_UPDATED = '2026-10-04';

/** Date tool pages and specs were last reviewed (shown as "Updated <Month YYYY>"). */
export const CONTENT_UPDATED = '2026-09-29';

/** Date /tools/compress-pdf was last edited (page budget table, size presets). */
export const COMPRESS_PDF_UPDATED = '2026-10-29';

/** Date the main tool pages were last edited (rejection reasons, guide links). */
export const TOOL_PAGES_UPDATED = '2026-10-09';

/** Date the parent tools that absorbed the removed size pages were last edited. */
export const SIZE_PRESET_PAGES_UPDATED = '2026-10-29';

// The only public mailbox; support, privacy and legal requests all go here.
export const CONTACT_EMAIL = 'support@kbsnap.in';

export const OWNER = {
  name: 'Venkatesh',
  role: 'Founder & developer',
  city: 'Hyderabad',
  region: 'Telangana',
  country: 'India',
} as const;

export const OWNER_PERSON_SCHEMA = {
  '@type': 'Person',
  name: OWNER.name,
  jobTitle: OWNER.role,
  url: `${SITE_URL}/about`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: OWNER.city,
    addressRegion: OWNER.region,
    addressCountry: 'IN',
  },
} as const;