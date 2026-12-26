/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "http", hostname: "127.0.0.1", port: "8000", pathname: "/media/**" },
      { protocol: "http", hostname: "localhost", port: "8000", pathname: "/media/**" },
      { protocol: "https", hostname: "api.alfa.lk", pathname: "/media/**" },
      { protocol: "https", hostname: "alfa.lk", pathname: "/**" },
    ],
  },
  async redirects() {
    return [
      { source: "/uninterrupted-power-supply", destination: "/solutions/uninterrupted-power-supply", permanent: true },
      { source: "/online-ups-systems-true-online-ups-system", destination: "/solutions/online-ups-systems", permanent: true },
      { source: "/line-interactive-ups", destination: "/solutions/line-interactive-ups", permanent: true },
      { source: "/battery", destination: "/solutions/battery-backup-solutions", permanent: true },
      { source: "/repair-maintenance", destination: "/solutions/repair-and-maintenance", permanent: true },
      { source: "/isolation-transformer", destination: "/solutions/isolation-transformers", permanent: true },
      { source: "/inverter-solutions", destination: "/solutions/inverter-solutions", permanent: true },
      { source: "/air-conditioning-solutions", destination: "/solutions/air-conditioning-solutions", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
