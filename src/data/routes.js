import { PRESETS, getPreset } from "./presets.js";
import { INFO_ROUTES } from "./pageContent.js";
import { GUIDES, getGuideBySlug } from "./guides.js";

const SITE_URL = "https://kbsnap.in";

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function buildResizerSeo(route, preset) {
  const baseTitle = `KbSnap.in - ${preset.exam} ${preset.document} Resizer`;
  const metaDescription = `Resize and compress ${preset.document.toLowerCase()} for ${preset.exam} to ${preset.wPx}x${preset.hPx} pixels and ${preset.minKB}-${preset.maxKB} KB with a private browser-based tool.`;
  const keywords = `${preset.exam} ${preset.document} resize, ${preset.exam} photo size, ${preset.exam} signature size, exam photo resizer, ${preset.document} KB converter, KbSnap.in`;

  return {
    ...route,
    title: baseTitle,
    metaDescription,
    keywords,
    canonicalPath: route.path,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: baseTitle,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      url: `${SITE_URL}${route.path}`,
      description: metaDescription,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      keywords,
    },
    preset,
  };
}

function buildInfoSeo(pathname, content) {
  const metaDescription = content.sections?.[0]?.[1] || content.title;
  const keywords = `${content.title}, KbSnap.in, exam photo resize, signature resize, privacy policy`;

  return {
    path: pathname,
    ...content,
    title: content.title,
    metaDescription,
    keywords,
    canonicalPath: pathname.endsWith("/") ? pathname : `${pathname}/`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: content.title,
      description: metaDescription,
      url: `${SITE_URL}${pathname.endsWith("/") ? pathname : `${pathname}/`}`,
    },
  };
}

function buildGuideSeo(guide) {
  return {
    path: `/guides/${guide.slug}/`,
    type: "guide",
    title: guide.title,
    metaDescription: guide.description,
    keywords: guide.keywords,
    canonicalPath: `/guides/${guide.slug}/`,
    ogImage: `${SITE_URL}/og-guide-default.png`,
    twitterCard: "summary_large_image",
    schema: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: guide.title,
      description: guide.description,
      image: `${SITE_URL}/og-guide-default.png`,
      datePublished: guide.date,
      author: {
        "@type": "Organization",
        name: guide.author,
      },
      url: `${SITE_URL}/guides/${guide.slug}/`,
    },
  };
}

function buildFaqSeo() {
  return {
    path: "/faq/",
    type: "faq",
    title: "Frequently Asked Questions - Exam Photo Size & Signature Resize Guide - KbSnap.in",
    metaDescription: "Get answers about exam photo size, signature KB requirements for SSC, UPSC, NEET, IBPS. Is KbSnap free? Is it private & secure?",
    keywords: "exam photo size, signature size, KB requirements, exam photo FAQ, SSC UPSC NEET photo dimensions, image size guide",
    canonicalPath: "/faq/",
    ogImage: `${SITE_URL}/og-faq.png`,
    schema: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I know which exam preset to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Search for your exam name (SSC CGL, UPSC, Banking, etc.) in the preset picker. Each exam has one preset per document type (Photo, Signature, Thumb). If you can't find it, use Custom Specs and enter your exact dimensions and KB range.",
          },
        },
        {
          "@type": "Question",
          name: "Is my photo uploaded to a server?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. KbSnap.in processes everything in your browser. Your photo never leaves your device. No uploads, no tracking, no storage on servers.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use KbSnap.in on mobile?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes! KbSnap.in is fully responsive and works perfectly on phones, tablets, and desktops. Touch gestures (pinch-to-zoom, pan) work great on mobile devices.",
          },
        },
        {
          "@type": "Question",
          name: "What file formats are supported?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "JPG, PNG, WebP, and HEIC (iPhone photos) are supported. The output is always JPG for best compatibility with exam portals.",
          },
        },
        {
          "@type": "Question",
          name: "How do I verify the file size is correct?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "KbSnap.in displays the final file size during download. Right-click your downloaded file and check 'Properties' (Windows) or 'Get Info' (Mac) to verify the exact KB size before uploading.",
          },
        },
        {
          "@type": "Question",
          name: "Can I edit the photo after downloading?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We recommend not editing after download. Any re-compression or editing might change the file size and break the KB requirements. If you need to edit, download from KbSnap.in again.",
          },
        },
      ],
    },
  };
}

function buildSearchSeo() {
  return {
    path: "/search/",
    type: "search",
    title: "Search Exam Photo Size Requirements - KbSnap.in",
    metaDescription: "Find exact photo and signature size for 85+ exams. Search SSC CGL, UPSC IAS, NEET, SBI, Railway, Police photo dimensions & KB.",
    keywords: "exam photo size search, SSC photo size, UPSC photo dimensions, NEET image size, exam photo KB requirements, photo size finder",
    canonicalPath: "/search/",
    ogImage: `${SITE_URL}/og-search.png`,
    schema: {
      "@context": "https://schema.org",
      "@type": "SearchResultsPage",
      name: "KbSnap.in Exam Search",
      url: `${SITE_URL}/search/`,
      description: "Search for your exam and get exact photo/signature specifications",
    },
  };
}

function buildFeaturesSeo() {
  return {
    path: "/features/",
    type: "features",
    title: "Features - Free Exam Photo Resizer - Best Online Photo Tool",
    metaDescription: "Resize exam photos free online. Crop, compress, adjust brightness, compare, add stamps. 100% private, no uploads. 85+ exam presets.",
    keywords: "free photo resizer, online photo compressor, exam photo resize, crop photo online, image resize tool, free image editor",
    canonicalPath: "/features/",
    ogImage: `${SITE_URL}/og-features.png`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "KbSnap.in Features",
      description: "Complete feature set for exam photo preparation",
      url: `${SITE_URL}/features/`,
      mainEntity: {
        "@type": "SoftwareApplication",
        name: "KbSnap.in",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
      },
    },
  };
}

export const RESIZER_ROUTES = PRESETS.map((preset) => ({
  path: `/resizer/${preset.slug}/`,
  presetId: preset.id,
  title: `KbSnap.in - ${preset.exam} ${preset.document} Resizer`,
}));

export function getRouteForPath(pathname) {
  const normalizedPath = normalizePath(pathname);

  if (normalizedPath === "/") {
    return {
      path: "/",
      type: "home",
      title: "KbSnap.in — Exam Photo & Signature Tool",
      metaDescription: "Resize, crop and compress SSC, UPSC, NEET, banking, and police exam photos and signatures to exact pixel and KB requirements in your browser.",
      keywords: "SSC photo resizer, UPSC photo resizer, NEET signature resizer, government exam photo resize, exam signature compressor, KbSnap.in",
      canonicalPath: "/",
      schema: {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "KbSnap.in",
        description: "Resize, crop and compress SSC, UPSC, NEET, banking, and police exam photos and signatures to exact pixel and KB requirements in your browser.",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
        mainEntity: {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How do I resize my exam photograph to the correct size?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Upload the image, crop to the required frame, and export the result within the exact KB range using the exam preset built for your form.",
              },
            },
            {
              "@type": "Question",
              name: "Does KbSnap.in upload my files to a server?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. The app processes the image locally in the browser so your photo or signature stays on your device while you prepare the upload.",
              },
            },
          ],
        },
      },
    };
  }

  // Check new routes
  if (normalizedPath === "/faq") return buildFaqSeo();
  if (normalizedPath === "/search") return buildSearchSeo();
  if (normalizedPath === "/features") return buildFeaturesSeo();

  // Guide routes: /guides/ (list) and /guides/{slug}/ (detail)
  if (normalizedPath === "/guides") {
    return {
      path: "/guides/",
      type: "guides-list",
      title: "Guides & Blog - KbSnap.in",
      metaDescription: "Expert guides on exam photo preparation, resizing tips, common mistakes, and best practices for SSC, UPSC, Banking, and all competitive exams.",
      keywords: "exam guides, exam tips, photo resizing guide, signature preparation, KbSnap blog",
      canonicalPath: "/guides/",
      ogImage: `${SITE_URL}/og-guides.png`,
      schema: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "KbSnap.in Guides",
        url: `${SITE_URL}/guides/`,
        description: "Expert guides on exam photo and signature preparation",
      },
    };
  }

  // Parse guide slug: /guides/getting-started/
  const guideMatch = normalizedPath.match(/^\/guides\/([a-z0-9-]+)\/?$/);
  if (guideMatch) {
    const slug = guideMatch[1];
    const guide = getGuideBySlug(slug);
    if (guide) return buildGuideSeo(guide);
  }

  // Check info routes (about, privacy, terms, contact)
  if (INFO_ROUTES[normalizedPath]) return buildInfoSeo(normalizedPath, INFO_ROUTES[normalizedPath]);

  // Check preset routes
  const route = RESIZER_ROUTES.find((item) => normalizePath(item.path) === normalizedPath);
  if (!route) return null;

  const preset = getPreset(route.presetId);
  return buildResizerSeo(route, preset);
}
