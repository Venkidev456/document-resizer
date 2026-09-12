import type { Metadata } from 'next';
import ResizeToKBTool from '@/components/ResizeToKBTool';

export const metadata: Metadata = {
  title: 'Resize Image to 20KB, 50KB or 100KB Online — Free | kbsnap.in',
  description: 'Compress your photo to an exact file size — 20KB, 50KB, 100KB or custom — for government forms and exam applications. Instant, free, no signup.',
  keywords: ['resize image to 20kb', 'compress image to 20kb', 'resize image to 50kb', 'resize image to 100kb', 'photo resizer in kb', 'image size reducer kb'],
  alternates: {
    canonical: 'https://www.kbsnap.in/tools/resize-image-to-kb',
  },
};

export default function ResizeImageToKBPage() {
  return <ResizeToKBTool />;
}
