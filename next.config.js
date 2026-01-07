/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable PWA
  reactStrictMode: true,
  // Allow Webpack config for worker support
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

module.exports = nextConfig;
