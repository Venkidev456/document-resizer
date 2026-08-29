import { PRESETS, getPreset } from "./presets.js";
import { INFO_ROUTES } from "./pageContent.js";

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

  if (INFO_ROUTES[normalizedPath]) return buildInfoSeo(normalizedPath, INFO_ROUTES[normalizedPath]);

  const route = RESIZER_ROUTES.find((item) => normalizePath(item.path) === normalizedPath);
  if (!route) return null;

  const preset = getPreset(route.presetId);
  return buildResizerSeo(route, preset);
}
