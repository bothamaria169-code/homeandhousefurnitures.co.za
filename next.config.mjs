/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // A small self-contained server for the Docker image.
  ...(process.env.DOCKER_BUILD ? { output: "standalone" } : {}),
  images: {
    // Resizing happens on the image CDN itself (Unsplash or Cloudinary), so we
    // skip Next's own optimizer. See src/lib/image-loader.ts.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [360, 480, 640, 828, 1080, 1440, 1920],
    imageSizes: [64, 96, 160, 240, 320],
  },
  experimental: { optimizePackageImports: ["lucide-react"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
export default nextConfig;
