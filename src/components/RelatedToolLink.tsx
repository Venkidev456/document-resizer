'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { trackEvent } from '@/lib/analytics';

/** Internal link to another tool that reports which tool the visitor came from. */
export default function RelatedToolLink({
  href,
  from,
  className,
  children,
}: {
  href: string;
  from: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={className} onClick={() => trackEvent('related_tool_clicked', { from, to: href })}>
      {children}
    </Link>
  );
}
