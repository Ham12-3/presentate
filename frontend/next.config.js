/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ];
  },
  // Increase timeout for API routes (AI generation takes time)
  experimental: {
    proxyTimeout: 180000, // 3 minutes (180 seconds)
  },
};

module.exports = nextConfig;

