/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@towermind/ui', '@towermind/types'],
  reactStrictMode: true,
};

module.exports = nextConfig;
