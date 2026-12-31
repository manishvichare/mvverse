const { networkInterfaces } = require("node:os");

// Allow Next's development assets on this computer's private LAN addresses.
const lanHosts = Object.values(networkInterfaces()).flatMap((interfaces) =>
  (interfaces || [])
    .filter(({ family, internal, address }) =>
      family === "IPv4" && !internal &&
      (/^10\./.test(address) || /^192\.168\./.test(address) || /^172\.(1[6-9]|2\d|3[01])\./.test(address))
    )
    .map(({ address }) => address)
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  allowedDevOrigins: [...new Set(lanHosts)],
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

module.exports = nextConfig;

