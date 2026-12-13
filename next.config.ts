import type { NextConfig } from "next";

// Las imágenes que se suben desde el panel viven en Supabase Storage; Figure
// usa next/image, así que hay que autorizar ese host.
function supabaseRemotePattern() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];

  try {
    return [
      {
        protocol: "https" as const,
        hostname: new URL(url).hostname,
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  // Todo el sitio se prerenderiza en build. No hay rutas de API.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseRemotePattern(),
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
