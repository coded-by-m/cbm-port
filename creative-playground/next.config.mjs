/** @type {import('next').NextConfig} */
const config = {
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
  devIndicators: { buildActivity: false },
  async headers() {
    return [{
      source: '/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
    }];
  },
};

export default config;
