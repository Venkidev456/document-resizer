'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, Menu, X } from 'lucide-react';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  return (
    <nav className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            {/* Icon Logo */}
            <Image
              src="/kbsnap-icon.svg"
              alt="KbSnap Logo"
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10"
              priority
            />
            {/* Text Logo */}
            <div className="flex items-baseline gap-0">
              <span className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">kb</span>
              <span className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">snap</span>
              <span className="text-2xl sm:text-3xl font-black text-gray-600">.</span>
              <span className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">in</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {/* Exams Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 hover:text-blue-600 font-medium">
                Exams <ChevronDown className="w-4 h-4" />
              </button>
              <div className="absolute left-0 mt-0 w-56 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <div className="py-2">
                  {CATEGORY_DESCRIPTIONS.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/exams/${cat.slug}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                    >
                      <span className="text-xl">{cat.icon}</span>
                      <div>
                        <div className="font-semibold text-sm">{cat.name}</div>
                        <div className="text-xs text-gray-500">{cat.description.slice(0, 40)}...</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* All Exams Link */}
            <Link href="/tools" className="hover:text-blue-600 font-medium">
              All Exams
            </Link>

            {/* Guides Link */}
            <Link href="/guides" className="hover:text-blue-600 font-medium">
              Guides
            </Link>

            {/* Sitemap Link */}
            <Link href="/sitemap.xml" className="hover:text-blue-600 font-medium">
              Sitemap
            </Link>

            {/* About Link */}
            <Link href="/about" className="hover:text-blue-600 font-medium">
              About
            </Link>

            {/* Contact Link */}
            <Link href="/contact" className="hover:text-blue-600 font-medium">
              Contact
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-3 hover:bg-gray-100 rounded-lg min-h-12 min-w-12 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden mt-4 space-y-1">
            {/* Categories */}
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 rounded min-h-12 font-medium"
            >
              <span>Exams</span>
              <ChevronDown className={`w-4 h-4 transition ${isCategoriesOpen ? 'rotate-180' : ''}`} />
            </button>

            {isCategoriesOpen && (
              <div className="ml-2 space-y-1 bg-gray-50 rounded">
                {CATEGORY_DESCRIPTIONS.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/exams/${cat.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-100 rounded min-h-12"
                  >
                    <span className="text-lg">{cat.icon}</span>
                    <span className="font-medium">{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Other Links */}
            <Link
              href="/tools"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 hover:bg-gray-50 rounded font-medium min-h-12 flex items-center"
            >
              All Exams
            </Link>
            <Link
              href="/guides"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 hover:bg-gray-50 rounded font-medium min-h-12 flex items-center"
            >
              Guides
            </Link>
            <Link
              href="/sitemap.xml"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 hover:bg-gray-50 rounded font-medium min-h-12 flex items-center"
            >
              Sitemap
            </Link>
            <Link
              href="/about"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 hover:bg-gray-50 rounded font-medium min-h-12 flex items-center"
            >
              About
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 hover:bg-gray-50 rounded font-medium min-h-12 flex items-center"
            >
              Contact
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
