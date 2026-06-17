// The seed value used by minimalSectionFor (see section-seeds.ts) for any
// image slot. It's a Cloudinary-shaped string but doesn't correspond to a
// real asset, so the custom image loader would build a 404 URL for it.
// Callers use isSeedPlaceholder to render a friendly "Pick an image" UI
// instead of a broken image.
export const SEED_PLACEHOLDER_PUBLIC_ID = 'placeholder'

export function isSeedPlaceholder(publicId: string | null | undefined): boolean {
  return !publicId || publicId === SEED_PLACEHOLDER_PUBLIC_ID
}
