export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'exact-kb',
    title: 'Exact KB for any form',
    description: 'Choose 10KB to 500KB or enter your own limit, for photos, signatures and PDFs.',
    icon: '🗜️',
  },
  {
    id: 'exact-dimensions',
    title: 'Exact dimensions',
    description: 'Type the width and height in pixels from your form, and the photo is cropped to fit, never stretched.',
    icon: '📏',
  },
  {
    id: 'privacy-first',
    title: 'Files stay on your device',
    description: 'Processing happens in your browser. Nothing is uploaded to a server.',
    icon: '🔒',
  },
  {
    id: 'preview-first',
    title: 'See it before you download',
    description: 'Check the final size and quality first, so your upload is not rejected.',
    icon: '👀',
  },
  {
    id: 'mobile-friendly',
    title: 'Works on your phone',
    description: 'Take a photo, resize it, and download it in one go.',
    icon: '📱',
  },
  {
    id: 'free-to-use',
    title: 'Free to use',
    description: 'No sign-up or watermark. The site is supported by ads.',
    icon: '💎',
  },
];

export default FEATURES;
