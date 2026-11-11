/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Self-contained server bundle for a small production Docker image
  output: 'standalone',
  experimental: {
    // Tree-shake icon/animation libraries so each page only ships what it imports
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

module.exports = nextConfig;
