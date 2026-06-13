/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: '/assayer',
  trailingSlash: true,
};

module.exports = nextConfig;
