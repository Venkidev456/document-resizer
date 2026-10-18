'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, Menu, X } from 'lucide-react';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { TOOL_CATALOG } from '@/data/toolCatalog';

type DesktopMenu = 'image' | 'pdf' | null;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [desktopMenu, setDesktopMenu] = useState<DesktopMenu>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!desktopMenu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDesktopMenu(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setDesktopMenu(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [desktopMenu]);

  const closeAll = () => {
    setIsOpen(false);
    setDesktopMenu(null);
  };

  const menuButton = (menu: Exclude<DesktopMenu, null>, label: string) => (
    <button
      type="button"
      className="flex items-center gap-1 py-2 font-medium hover:text-blue-600"
      aria-expanded={desktopMenu === menu}
      aria-controls={`nav-menu-${menu}`}
      onClick={(event) =>
        // Mouse clicks keep a hover-opened menu open; keyboard (detail 0) toggles.
        setDesktopMenu(desktopMenu === menu && event.detail === 0 ? null : menu)
      }
    >
      {label}
      <ChevronDown className={`h-4 w-4 transition ${desktopMenu === menu ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  );

  const panelClass = (menu: Exclude<DesktopMenu, null>) =>
    `absolute top-full rounded-lg border bg-white shadow-lg transition-all ${
      desktopMenu === menu ? 'visible opacity-100' : 'invisible opacity-0'
    }`;

  return (
    <nav ref={navRef} className="sticky top-0 z-50 border-b bg-white" aria-label="Main">
      <div className="mx-auto max-w-7xl px-3 py-3 sm:px-4 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3" onClick={closeAll}>
            <Image
              src="/kbsnap-icon.svg"
              alt="KbSnap Logo"
              width={40}
              height={40}
              className="h-8 w-8 sm:h-10 sm:w-10"
              priority
            />
            <div className="flex items-baseline gap-0">
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-2xl font-black text-transparent sm:text-3xl">kb</span>
              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-2xl font-black text-transparent sm:text-3xl">snap</span>
              <span className="text-2xl font-black text-gray-600 sm:text-3xl">.</span>
              <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-2xl font-black text-transparent sm:text-3xl">in</span>
            </div>
          </Link>

          {/* Desktop menu */}
          <div className="relative hidden items-center gap-7 md:flex">
            <div
              onMouseEnter={() => setDesktopMenu('image')}
              onMouseLeave={() => setDesktopMenu(null)}
            >
              {menuButton('image', 'Image tools')}
              <div
                id="nav-menu-image"
                className={`${panelClass('image')} right-0 w-[42rem] max-w-[calc(100vw-1.5rem)] p-5`}
              >
                <div className="grid grid-cols-2 gap-6">
                  {TOOL_CATALOG.filter((group) => group.id === 'image').map((group) => (
                    <div key={group.id}>
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{group.label}</p>
                      <ul className="space-y-1">
                        {group.tools.map((tool) => (
                          <li key={tool.href}>
                            <Link
                              href={tool.href}
                              onClick={closeAll}
                              className="block rounded px-2 py-1.5 text-sm font-medium text-gray-900 hover:bg-blue-50 hover:text-blue-700"
                            >
                              {tool.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <Link
                  href="/tools"
                  onClick={closeAll}
                  className="mt-4 block border-t pt-3 text-sm font-semibold text-blue-700 hover:underline"
                >
                  View all image tools →
                </Link>
              </div>
            </div>

            <div
              onMouseEnter={() => setDesktopMenu('pdf')}
              onMouseLeave={() => setDesktopMenu(null)}
            >
              {menuButton('pdf', 'PDF tools')}
              <div
                id="nav-menu-pdf"
                className={`${panelClass('pdf')} right-0 w-[28rem] max-w-[calc(100vw-1.5rem)] p-5`}
              >
                <div className="space-y-3">
                  {TOOL_CATALOG.filter((group) => group.id === 'pdf').map((group) => (
                    <div key={group.id}>
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{group.label}</p>
                      <ul className="space-y-1">
                        {group.tools.map((tool) => (
                          <li key={tool.href}>
                            <Link
                              href={tool.href}
                              onClick={closeAll}
                              className="block rounded px-2 py-1.5 text-sm font-medium text-gray-900 hover:bg-blue-50 hover:text-blue-700"
                            >
                              {tool.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <Link
                  href="/tools"
                  onClick={closeAll}
                  className="mt-4 block border-t pt-3 text-sm font-semibold text-blue-700 hover:underline"
                >
                  View all PDF tools →
                </Link>
              </div>
            </div>

            <Link href="/tools" className="font-medium hover:text-blue-600">
              All tools
            </Link>
            <Link href="/guides" className="font-medium hover:text-blue-600">
              Guides
            </Link>
            <Link href="/about" className="font-medium hover:text-blue-600">
              About
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-lg p-3 hover:bg-gray-100 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="mt-4 max-h-[75vh] space-y-1 overflow-y-auto md:hidden">
            {TOOL_CATALOG.map((group) => ({
              id: group.id,
              label: group.label,
              links: group.tools.map((tool) => ({ href: tool.href, label: tool.label })),
            })).map((section) => (
              <div key={section.id}>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === section.id ? null : section.id)}
                  aria-expanded={mobileSection === section.id}
                  className="flex min-h-12 w-full items-center justify-between rounded px-4 py-3 text-left font-medium hover:bg-gray-50"
                >
                  <span>{section.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition ${mobileSection === section.id ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {mobileSection === section.id && (
                  <div className="ml-2 space-y-1 rounded bg-gray-50">
                    {section.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={closeAll}
                        className="flex min-h-12 items-center rounded px-4 py-3 text-sm font-medium hover:bg-gray-100"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {[
              { href: '/tools', label: 'All Tools' },
              { href: '/guides', label: 'Guides' },
              { href: '/about', label: 'About' },
              { href: '/contact', label: 'Contact' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeAll}
                className="flex min-h-12 items-center rounded px-4 py-3 font-medium hover:bg-gray-50"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
