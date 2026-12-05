/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Lets styled-components generate stable class names and render styles on the server
  compiler: {
    styledComponents: true,
  },

  // The page files keep their existing names (Contribute.js, Admin.js, CountryView.js),
  // so these friendly URLs point at them.
  async rewrites() {
    return [
      { source: '/contribute', destination: '/Contribute' },
      { source: '/admin', destination: '/Admin' },
      { source: '/country/:id', destination: '/CountryView?id=:id' },
    ];
  },
};

module.exports = nextConfig;
