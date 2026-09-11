import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  // Add Home to the beginning
  const fullItems = [
    { label: 'Home', href: '/' },
    ...items,
  ];

  // Schema.org BreadcrumbList
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: fullItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://www.kbsnap.in'}${item.href}`,
    })),
  };

  return (
    <>
      {/* Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Breadcrumb Navigation */}
      <nav
        className={`flex items-center gap-2 text-sm text-gray-600 overflow-x-auto pb-2 ${className}`}
        aria-label="Breadcrumb"
      >
        {fullItems.map((item, index) => (
          <div key={item.href} className="flex items-center gap-2 whitespace-nowrap">
            {index > 0 && (
              <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
            {index === fullItems.length - 1 ? (
              // Last item (current page)
              <span className="text-gray-900 font-medium">{item.label}</span>
            ) : (
              // Intermediate item (link)
              <Link
                href={item.href}
                className="text-blue-600 hover:text-blue-700 hover:underline transition"
              >
                {item.label}
              </Link>
            )}
          </div>
        ))}
      </nav>
    </>
  );
}
