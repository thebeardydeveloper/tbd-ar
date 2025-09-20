const withBuilderDevTools = require("@builder.io/dev-tools/next")();

/** @type {import('next').NextConfig} */
const path = require("path");
const nextConfig = withBuilderDevTools({
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@": path.resolve(__dirname),
    };
    return config;
  },
  sassOptions: {
    // Allow Sass to resolve @ from project root as well
    includePaths: [path.resolve(__dirname)],
  },
});

module.exports = nextConfig;
