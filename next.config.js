/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/proclicker",
        destination: "/proclicker/privacy-policy.html",
      },
    ];
  },
};

module.exports = nextConfig;
