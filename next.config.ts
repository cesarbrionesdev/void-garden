import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Todo el sitio se prerenderiza en build. No hay rutas de API.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/acerca-de",
        destination: "/#sobre-mi",
        permanent: true,
      },
      {
        source: "/sobre-mi",
        destination: "/#sobre-mi",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
