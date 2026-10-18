export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-3 sm:px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 mb-6 sm:mb-8">
          <div>
            <h2 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">KbSnap.in</h2>
            <p className="text-xs sm:text-sm leading-relaxed">Free image and PDF tools for exam and application forms. Files never leave your device.</p>
          </div>
          <div>
            <h2 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">Image tools</h2>
            <ul className="text-xs sm:text-sm">
              <li><a href="/tools" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">All tools</a></li>
              <li><a href="/tools/resize-image-to-kb" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Resize Image in KB</a></li>
              <li><a href="/tools/signature-resize" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Signature Resizer</a></li>
              <li><a href="/tools/image-compressor" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Image Compressor</a></li>
              <li><a href="/tools/passport-size-photo-maker" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Passport Photo Maker</a></li>
            </ul>
          </div>
          <div>
            <h2 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">PDF tools</h2>
            <ul className="text-xs sm:text-sm">
              <li><a href="/tools/compress-pdf" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Compress PDF</a></li>
              <li><a href="/tools/jpg-to-pdf" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">JPG to PDF</a></li>
              <li><a href="/tools/merge-pdf" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Merge PDF</a></li>
              <li><a href="/tools/split-pdf" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Split PDF</a></li>
              <li><a href="/tools/organize-pdf" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Organize PDF</a></li>
            </ul>
          </div>
          <div>
            <h2 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">Company</h2>
            <ul className="text-xs sm:text-sm">
              <li><a href="/about" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">About</a></li>
              <li><a href="/spec-updates" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Spec Updates</a></li>
              <li><a href="/contact" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Contact</a></li>
              <li><a href="/privacy" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Privacy Policy</a></li>
              <li><a href="/terms" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Terms of Service</a></li>
              <li><a href="/sitemap.xml" className="inline-block py-1.5 sm:py-2 text-gray-300 hover:text-white">Sitemap</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-6 sm:pt-8 text-xs sm:text-sm text-center">
          <a
            href="https://launchkiwi.com/p/kbsnap-document-resizer"
            target="_blank"
            rel="noopener"
            className="inline-block mb-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://launchkiwi.com/badge-light.svg"
              alt="Featured on LaunchKiwi"
              height={54}
              loading="lazy"
              className="h-[54px] w-auto"
            />
          </a>
          <p>&copy; 2026 KbSnap.in. Files are processed in your browser and never uploaded.</p>
          <p className="mt-2 text-gray-400">KbSnap is an independent tool and is not affiliated with UPSC, SSC, NTA, IBPS or any government body.</p>
        </div>
      </div>
    </footer>
  );
}

