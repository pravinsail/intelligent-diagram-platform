/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@diagram-compiler/core-types', '@diagram-compiler/utils'],
  experimental: {
    appDir: true,
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  },
};

module.exports = nextConfig;
