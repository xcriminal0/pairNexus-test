// ─── Admin / API types ────────────────────────────────────────────────
// Mirrors what the pairNexus-api returns. The page document stores
// `sections` as a **keyed object** (one entry per known section name
// — section_2, section_3, …, section_11), not an array.

export type PageStatus = 'draft' | 'in_review' | 'approved' | 'published'

export interface PendingPublishDto {
  pendingPublishId: string
  scheduledFor: string
}

export interface PageDto {
  _id: string
  slug: string
  title: string
  status: PageStatus
  sections: Partial<HomeEditContent>
  createdAt?: string
  updatedAt?: string
  updatedBy?: string
  pendingPublish?: PendingPublishDto | null
}

export interface MediaAssetDto {
  _id: string
  publicId: string
  url: string
  mimeType: string
  width: number
  height: number
  alt: string
  createdAt?: string
}

export interface UserDto {
  id: string
  email: string
  name: string
  role: 'editor' | 'publisher'
}

// ─── HomeEdits types ──────────────────────────────────────────────────
// Fixed-shape "homepage doc" content. Each section_N is one entry in
// the page's sections object; the field-level shapes are defined here
// and validated server-side by per-section Zod schemas at
// pairNexus-api/src/pages/section-schemas.ts.

export interface ListItem {
  id: string
  icon: string
  heading: string
  description: string
}

export interface FeatureItem {
  id: string
  image: string
  icon: string
  heading: string
  description: string
}

export interface TabItem {
  id: string | number
  name: string
  heading: string
  description: string
  image: string
}

export interface Testimonial {
  id: string
  name: string
  video: string
}

export interface Faq {
  id: string
  question: string
  answer: string
}

export interface BlogItem {
  id: string
  type: 'BLOG' | 'NEWS'
  title: string
  description: string
  image: string
  author: string
  publishDate: string
  slug: string
}

export interface Section2 {
  subheading: string
  heading: string
  list: ListItem[]
}

export interface Section3 {
  subheading: string
  heading: string
  description: string
  video: string
}

export interface Section5 {
  subheading: string
  heading: string
  list: FeatureItem[]
}

export interface Section6 {
  subheading: string
  heading: string
  tabs: TabItem[]
}

export interface Section7 {
  heading: string
  description: string
  image: string
}

export interface Section9 {
  subheading: string
  heading: string
  testimonials: Testimonial[]
}

export interface Section10 {
  subheading: string
  heading: string
  faqs: Faq[]
}

export interface Section11 {
  subheading: string
  heading: string
  blogs: BlogItem[]
}

export interface HomeEditContent {
  section_2: Section2
  section_3: Section3
  section_5: Section5
  section_6: Section6
  section_7: Section7
  section_9: Section9
  section_10: Section10
  section_11: Section11
}

export type SectionKey = keyof HomeEditContent

export const SECTION_KEYS: readonly SectionKey[] = [
  'section_2', 'section_3', 'section_5', 'section_6',
  'section_7', 'section_9', 'section_10', 'section_11',
] as const

export const SECTION_LABELS: Record<SectionKey, string> = {
  section_2: 'Section 2 — Pain points',
  section_3: 'Section 3 — Headline + video',
  section_5: 'Section 5 — Trust features',
  section_6: 'Section 6 — Tabbed features',
  section_7: 'Section 7 — Award / spotlight',
  section_9: 'Section 9 — Testimonials',
  section_10: 'Section 10 — FAQ',
  section_11: 'Section 11 — Blog grid',
}
