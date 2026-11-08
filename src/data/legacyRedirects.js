// Legacy Vite-SPA URLs (/resizer/<preset-slug>/ etc.) still indexed/linked externally — 301 them
// to the closest current tool so they keep working without exposing the removed exam preset pages.
// Signature presets go to the signature resizer and everything else to the general resize tool, so the
// redirect target still matches what people searched for.

const RESIZER_SLUG_TO_EXAM = {
  'ssc-cgl-signature': 'ssc-cgl',
  'ssc-gd-photo': 'ssc-gd',
  'ssc-gd-signature': 'ssc-gd',
  'upsc-ias-photo': 'upsc',
  'upsc-ias-signature': 'upsc',
  'jee-main-photo': 'jee-main',
  'neet-postcard-photo': 'neet-ug',
  'ibps-sbi-photo': 'ibps',
  'ibps-sbi-signature': 'ibps',
  'ssc-chsl-photo': 'ssc-chsl',
  'ssc-chsl-signature': 'ssc-chsl',
  'ssc-mts-photo': 'ssc-mts',
  'ssc-mts-signature': 'ssc-mts',
  'upsc-nda-na-photo': 'upsc-nda',
  'upsc-nda-na-signature': 'upsc-nda',
  'upsc-capf-photo': 'upsc-capf',
  'upsc-capf-signature': 'upsc-capf',
  'ssc-steno-photo': 'ssc-steno',
  'ssc-steno-signature': 'ssc-steno',
  'ssc-selection-post-photo': 'ssc-selection-post',
  'ssc-selection-post-signature': 'ssc-selection-post',
  'ctet-photo': 'ctet',
  'ctet-signature': 'ctet',
  'india-post-gds-photo': 'india-post-gds',
  'india-post-gds-signature': 'india-post-gds',
  'rrb-alp-photo': 'rrb-alp',
  'rrb-alp-signature': 'rrb-alp',
  'rrb-ntpc-photo': 'rrb-ntpc',
  'rrb-ntpc-signature': 'rrb-ntpc',
  'rrb-group-d-photo': 'rrb-group-d',
  'rrb-group-d-signature': 'rrb-group-d',
  'armed-forces-agniveer-photo': 'agniveer-army',
  'armed-forces-agniveer-signature': 'agniveer-army',
  'navy-agniveer-photo': 'indian-navy-agniveer',
  'navy-agniveer-signature': 'indian-navy-agniveer',
  'aibe-law-photo': 'aibe',
  'aibe-law-signature': 'aibe',
  'gate-engineering-photo': 'gate',
  'gate-engineering-signature': 'gate',
  'ugc-net-photo': 'ugc-net',
  'ugc-net-signature': 'ugc-net',
  'sbi-clerk-po-photo': 'sbi-clerk',
  'sbi-clerk-po-signature': 'sbi-clerk',
  'sbi-clerk-po-thumb': 'sbi-clerk',
  'rbi-assistant-photo': 'rbi-assistant',
  'rbi-assistant-signature': 'rbi-assistant',
  'dsssb-delhi-photo': 'dsssb',
  'dsssb-delhi-signature': 'dsssb',
  'wbcs-wbpsc-photo': 'wbcs',
  'wbcs-wbpsc-signature': 'wbcs',
  'uppsc-uttar-pradesh-photo': 'uppsc',
  'uppsc-uttar-pradesh-signature': 'uppsc',
  'bpsc-bihar-photo': 'bpsc',
  'bpsc-bihar-signature': 'bpsc',
  'rpsc-rajasthan-photo': 'rpsc',
  'rpsc-rajasthan-signature': 'rpsc',
  'tnpsc-tamil-nadu-photo': 'tnpsc',
  'tnpsc-tamil-nadu-signature': 'tnpsc',
  'mppsc-mp-photo': 'mppsc',
  'mppsc-mp-signature': 'mppsc',
  'delhi-judicial-services-photo': 'djs',
  'delhi-judicial-services-signature': 'djs',
  'maharashtra-police-photo': 'police-maharashtra',
  'maharashtra-police-signature': 'police-maharashtra',
  'crpf-recruitment-photo': 'crpf',
  'crpf-recruitment-signature': 'crpf',
  'up-police-si-constable-photo': 'police-up',
  'up-police-si-constable-signature': 'police-up',
  'delhi-police-constable-photo': 'police-delhi-constable',
  'delhi-police-constable-signature': 'police-delhi-constable',
  'kerala-police-constable-photo': 'police-kerala',
  'kerala-police-constable-signature': 'police-kerala',
  'polytechnic-admissions-photo': 'polytechnic',
  'polytechnic-admissions-signature': 'polytechnic',
};

// Legacy presets with no matching exam page — route them to a broad tool or category hub instead.
const RESIZER_SLUG_TO_PATH = {
  'rpf-constable-photo': '/tools/resize-image-to-kb',
  'rpf-constable-signature': '/tools/signature-resize',
  'rpf-si-photo': '/tools/resize-image-to-kb',
  'rpf-si-signature': '/tools/signature-resize',
  'iaf-agniveer-vayu-photo': '/tools/resize-image-to-kb',
  'iaf-agniveer-vayu-signature': '/tools/signature-resize',
  'lic-aao-ado-photo': '/tools/resize-image-to-kb',
  'lic-aao-ado-signature': '/tools/signature-resize',
  'nabard-grade-a-photo': '/tools/resize-image-to-kb',
  'nabard-grade-a-signature': '/tools/signature-resize',
  'custom-spec': '/tools/resize-image-to-kb',
};

const STATIC_LEGACY = {
  '/privacy-policy': '/privacy',
  '/terms-of-service': '/terms',
  '/features': '/',
  '/search': '/tools',
  // Guides from the old SPA that no longer exist — send to the closest current guide.
  '/guides/getting-started': '/guides/printed-passport-photo-vs-upload-photo',
  '/guides/exam-prep-tips': '/guides',
  '/guides/common-mistakes': '/guides/photo-rejection-reasons',
  '/guides/mobile-vs-desktop': '/guides/live-photo-capture-guide',
  // Exam-rule guides removed because their claims could not be checked against official notices.
  '/guides/ssc-signature-guidelines': '/guides/signature-size-for-online-forms',
  '/guides/upsc-photo-resize': '/tools/resize-image-to-kb',
  '/guides/rrb-photo-resize': '/guides/photo-rejection-reasons',
  '/guides/neet-jee-photo-guidelines': '/guides/add-name-and-date-on-photo',
  // Guides renamed to general-purpose slugs.
  '/guides/passport-vs-exam-photo': '/guides/printed-passport-photo-vs-upload-photo',
  '/guides/name-and-date-on-exam-photo': '/guides/add-name-and-date-on-photo',
};

export function getLegacyRedirectMap() {
  const map = {
    ...STATIC_LEGACY,
    '/resize': '/tools/resize-image-to-kb',
    '/resize/:examId': '/tools/resize-image-to-kb',
    '/exams': '/tools',
    '/exams/:category': '/tools',
    '/resizer': '/tools/resize-image-to-kb',
  };
  for (const slug of Object.keys(RESIZER_SLUG_TO_EXAM)) {
    map[`/resizer/${slug}`] = slug.endsWith('-signature') ? '/tools/signature-resize' : '/tools/resize-image-to-kb';
  }
  for (const [slug, path] of Object.entries(RESIZER_SLUG_TO_PATH)) {
    map[`/resizer/${slug}`] = path;
  }
  // Next.js applies redirects in order, so the catch-all must come after the specific preset slugs.
  map['/resizer/:slug'] = '/tools/resize-image-to-kb';

  // Size-variant pages were near-duplicates of their parent tool; the parent reads the size from the URL.
  Object.assign(map, SIZE_VARIANT_REDIRECTS);

  // Exam-specific pages were removed from the site.
  map['/spec-updates'] = '/guides';
  map['/guides/category'] = '/guides';
  map['/guides/category/:slug'] = '/guides';
  map['/tools/ssc-photo-resizer'] = '/tools/signature-resize?min=10&max=20';
  map['/tools/pan-card-photo-resize'] = '/tools/resize-image-to-kb';
  map['/guides/bank-exam-document-upload'] = '/guides/handwritten-declaration-thumb-impression';
  return map;
}

export const SIZE_VARIANT_REDIRECTS = {
  '/tools/resize-image-to-10kb': '/tools/resize-image-to-kb?size=10',
  '/tools/resize-image-to-20kb': '/tools/resize-image-to-kb?size=20',
  '/tools/resize-image-to-30kb': '/tools/resize-image-to-kb?size=30',
  '/tools/resize-image-to-50kb': '/tools/resize-image-to-kb?size=50',
  '/tools/resize-image-to-100kb': '/tools/resize-image-to-kb?size=100',
  '/tools/resize-image-to-200kb': '/tools/resize-image-to-kb?size=200',
  '/tools/signature-resize-10kb-to-20kb': '/tools/signature-resize?min=10&max=20',
  '/tools/compress-pdf-to-50kb': '/tools/compress-pdf?size=50',
  '/tools/compress-pdf-to-100kb': '/tools/compress-pdf?size=100',
  '/tools/compress-pdf-to-200kb': '/tools/compress-pdf?size=200',
  '/tools/compress-pdf-to-300kb': '/tools/compress-pdf?size=300',
  '/tools/compress-pdf-to-500kb': '/tools/compress-pdf?size=500',
  '/tools/jpg-to-pdf-under-50kb': '/tools/jpg-to-pdf?size=50',
  '/tools/jpg-to-pdf-under-100kb': '/tools/jpg-to-pdf?size=100',
  '/tools/jpg-to-pdf-under-200kb': '/tools/jpg-to-pdf?size=200',
  '/tools/jpg-to-pdf-under-300kb': '/tools/jpg-to-pdf?size=300',
  '/tools/pdf-to-jpg-under-100kb': '/tools/pdf-to-jpg?size=100',
  '/tools/pdf-to-jpg-under-200kb': '/tools/pdf-to-jpg?size=200',
  '/tools/merge-pdf-under-200kb': '/tools/merge-pdf?size=200',
  '/tools/heic-to-jpg-under-50kb': '/tools/heic-to-jpg?size=50',
};

export function getLegacyRedirects() {
  const rules = Object.entries(getLegacyRedirectMap()).map(([source, destination]) => ({
    source,
    destination,
    permanent: true,
  }));
  return rules;
}
