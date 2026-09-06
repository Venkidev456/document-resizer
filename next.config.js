/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  trailingSlash: false,
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
  // Generate static pages for all exams at build time
  experimental: {
    staticGenerationRetryCount: 1,
  },
};

export default nextConfig;
