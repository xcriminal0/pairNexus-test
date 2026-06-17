/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { typedRoutes: false },
  // Allow Cloudinary-hosted images (admin uses Cloudinary as the media
  // provider). We don't ship a custom loader here; we just whitelist the
  // domain so <Image> can render uploaded media.
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
}
export default nextConfig
