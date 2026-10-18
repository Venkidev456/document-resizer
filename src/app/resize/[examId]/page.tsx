import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

interface ExamPageProps {
  params: Promise<{ examId: string }>;
}

export async function generateMetadata({ params }: ExamPageProps): Promise<Metadata> {
  await params;
  return {
    title: 'Exam preset route removed',
    description: 'Use the supported image resizing tool instead.',
    robots: { index: false, follow: false },
    alternates: {
      canonical: 'https://www.kbsnap.in/tools/resize-image-to-kb',
    },
  };
}

export default async function ExamPage({ params }: ExamPageProps) {
  await params;
  redirect('/tools/resize-image-to-kb');
}
