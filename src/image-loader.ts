'use client'

// Custom Next/Image loader for Cloudinary. Wire it up in next.config.mjs:
//   images: { loader: 'custom', loaderFile: './src/image-loader.ts' }
//
// Section-slot image data is stored as a Cloudinary publicId (e.g.
// "folder/image-name"). next/image's default loader doesn't know what to
// do with that, so we translate it to a Cloudinary delivery URL with
// f_auto / q_auto / width negotiation.

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD ?? ''

export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}): string {
  // Pass through already-resolved URLs and public-folder paths.
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
    return src
  }
  if (!CLOUD_NAME) {
    // Dev fallback: don't crash, just return the raw value so the broken
    // image is obvious in the UI. Production deploys must set
    // NEXT_PUBLIC_CLOUDINARY_CLOUD.
    return src
  }
  const q = quality ?? 'auto'
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_${q},w_${width}/${src}`
}
