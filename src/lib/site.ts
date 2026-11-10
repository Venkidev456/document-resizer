export const SITE_URL = 'https://www.kbsnap.in';

/** Date the privacy policy and terms were last changed (shown on the page, in structured data and in the sitemap). */
export const LEGAL_PAGES_UPDATED = '2026-11-07';

/** Date tool pages and specs were last reviewed (shown as "Updated <Month YYYY>"). */
export const CONTENT_UPDATED = '2026-09-29';

/** Date /tools/compress-pdf was last edited (page budget table, size presets). */
export const COMPRESS_PDF_UPDATED = '2026-10-29';

/** Date the PDF page tools (split, organize, rotate, page numbers) were last edited (how-it-works sections). */
export const TOOL_PAGES_UPDATED = '2026-11-05';

/** Date /about was last edited (general-purpose positioning). */
export const ABOUT_PAGE_UPDATED = '2026-11-07';

/** Date the home page, /tools, /guides and /faq hubs were last edited (general-purpose positioning, rewritten FAQ). */
export const HUB_PAGES_UPDATED = '2026-11-07';

/** Date the signature resizer was last edited (signature size and declaration guides added). */
export const SIGNATURE_GUIDES_UPDATED = '2026-11-05';

/** Date the TIFF to JPG converter and GIF compressor pages were published or last edited. */
export const IMAGE_FORMAT_TOOLS_UPDATED = '2026-11-07';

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