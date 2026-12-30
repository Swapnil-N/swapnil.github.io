import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  // The site is plain static files served by Cloudflare. The only server code
  // is the family tree API in worker/.
  output: 'export',
  images: { unoptimized: true },
  // In development, forward API calls to `npm run dev:worker`.
  ...(isDev && {
    output: undefined,
    rewrites: async () => [
      { source: '/api/:path*', destination: 'http://localhost:8787/api/:path*' },
    ],
  }),
};

export default nextConfig;
