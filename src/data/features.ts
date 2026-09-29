export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'exact-dimensions',
    title: 'Exact Dimensions',
    description: 'We crop and resize your images to the exact pixel size you choose — an exam preset or the numbers from your notification.',
    icon: '📏',
  },
  {
    id: 'smart-compression',
    title: 'Smart Compression',
    description: 'Our algorithm reduces file size to your exam\'s target KB range without making your photo blurry.',
    icon: '🗜️',
  },
  {
    id: 'privacy-first',
    title: '100% Private',
    description: 'All processing happens in your browser. Your photos never leave your device or any server.',
    icon: '🔒',
  },
  {
    id: 'instant-results',
    title: 'Instant Results',
    description: 'No waiting queues. Get your processed image in milliseconds, ready for upload.',
    icon: '⚡',
  },
  {
    id: 'mobile-friendly',
    title: 'Mobile Friendly',
    description: 'Works perfectly on your phone. Take a selfie and convert it to a passport photo instantly.',
    icon: '📱',
  },
  {
    id: 'free-forever',
    title: 'Free Forever',
    description: 'No hidden costs, no watermarks, no sign-up required. Just a helpful tool for students.',
    icon: '💎',
  },
];

export default FEATURES;
