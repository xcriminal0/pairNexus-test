'use client'

import type {
  Section2, Section3, Section5, Section6, Section7,
  Section9, Section10, Section11, BlogItem,
} from '@/lib/types'
import { IconSlot, ImageSlot, TextSlot, TextareaSlot, VideoSlot } from './slots'
import { RichTextSlot } from './RichTextSlot'
import { RepeatList } from './RepeatList'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/**
 * One stateless editor per section. Each takes the current value and
 * an `onChange` that hands back the next value. The parent decides
 * how to persist.
 */

// ─── Section 2 — Pain-points list ─────────────────────────────────────
export function Section2Editor({ value, onChange }: { value: Section2; onChange: (v: Section2) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Pain points"
        items={value.list}
        onChange={(list) => onChange({ ...value, list })}
        empty={() => ({ icon: '', heading: '', description: '' })}
        render={(item, update) => (
          <>
            <IconSlot label="Icon" value={item.icon} onChange={(icon) => update({ icon })} />
            <TextSlot label="Heading" value={item.heading} onChange={(heading) => update({ heading })} />
            <TextareaSlot label="Description" value={item.description} onChange={(description) => update({ description })} />
          </>
        )}
      />
    </div>
  )
}

// ─── Section 3 — Headline + video ─────────────────────────────────────
export function Section3Editor({ value, onChange }: { value: Section3; onChange: (v: Section3) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RichTextSlot label="Description" value={value.description} onChange={(description) => onChange({ ...value, description })} />
      <VideoSlot label="Video URL" value={value.video} onChange={(video) => onChange({ ...value, video })} />
    </div>
  )
}

// ─── Section 5 — Trust features ───────────────────────────────────────
export function Section5Editor({ value, onChange }: { value: Section5; onChange: (v: Section5) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Trust features"
        items={value.list}
        onChange={(list) => onChange({ ...value, list })}
        empty={() => ({ image: '', icon: '', heading: '', description: '' })}
        render={(item, update) => (
          <>
            <ImageSlot label="Image" value={item.image} onChange={(image) => update({ image })} />
            <IconSlot label="Icon" value={item.icon} onChange={(icon) => update({ icon })} />
            <TextSlot label="Heading" value={item.heading} onChange={(heading) => update({ heading })} />
            <TextareaSlot label="Description" value={item.description} onChange={(description) => update({ description })} />
          </>
        )}
      />
    </div>
  )
}

// ─── Section 6 — Tabs ─────────────────────────────────────────────────
export function Section6Editor({ value, onChange }: { value: Section6; onChange: (v: Section6) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Tabs"
        items={value.tabs}
        onChange={(tabs) => onChange({ ...value, tabs })}
        empty={() => ({ name: '', heading: '', description: '', image: '' })}
        addLabel="Add tab"
        render={(tab, update) => (
          <>
            <TextSlot label="Tab name" value={tab.name} onChange={(name) => update({ name })} />
            <TextSlot label="Heading" value={tab.heading} onChange={(heading) => update({ heading })} />
            <RichTextSlot label="Description" value={tab.description} onChange={(description) => update({ description })} />
            <ImageSlot label="Image" value={tab.image} onChange={(image) => update({ image })} />
          </>
        )}
      />
    </div>
  )
}

// ─── Section 7 — Award / spotlight ────────────────────────────────────
export function Section7Editor({ value, onChange }: { value: Section7; onChange: (v: Section7) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RichTextSlot label="Description" value={value.description} onChange={(description) => onChange({ ...value, description })} />
      <ImageSlot label="Image" value={value.image} onChange={(image) => onChange({ ...value, image })} />
    </div>
  )
}

// ─── Section 9 — Testimonials ─────────────────────────────────────────
export function Section9Editor({ value, onChange }: { value: Section9; onChange: (v: Section9) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Testimonials"
        items={value.testimonials}
        onChange={(testimonials) => onChange({ ...value, testimonials })}
        empty={() => ({ name: '', video: '' })}
        addLabel="Add testimonial"
        render={(t, update) => (
          <>
            <TextSlot label="Name" value={t.name} onChange={(name) => update({ name })} />
            <VideoSlot label="Video URL" value={t.video} onChange={(video) => update({ video })} />
          </>
        )}
      />
    </div>
  )
}

// ─── Section 10 — FAQ ─────────────────────────────────────────────────
export function Section10Editor({ value, onChange }: { value: Section10; onChange: (v: Section10) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Questions"
        items={value.faqs}
        onChange={(faqs) => onChange({ ...value, faqs })}
        empty={() => ({ question: '', answer: '' })}
        addLabel="Add FAQ"
        render={(f, update) => (
          <>
            <TextSlot label="Question" value={f.question} onChange={(question) => update({ question })} />
            <RichTextSlot label="Answer" value={f.answer} onChange={(answer) => update({ answer })} />
          </>
        )}
      />
    </div>
  )
}

// ─── Section 11 — Blog grid ───────────────────────────────────────────
export function Section11Editor({ value, onChange }: { value: Section11; onChange: (v: Section11) => void }) {
  return (
    <div className="space-y-4">
      <TextSlot label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      <TextSlot label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
      <RepeatList
        label="Blog posts"
        items={value.blogs}
        onChange={(blogs) => onChange({ ...value, blogs })}
        empty={() => ({
          type: 'BLOG', title: '', description: '', image: '',
          author: '', publishDate: '', slug: '',
        } satisfies Omit<BlogItem, 'id'>)}
        addLabel="Add blog post"
        render={(b, update) => (
          <>
            <div className="flex gap-2">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <select
                  value={b.type}
                  onChange={(e) => update({ type: e.target.value as BlogItem['type'] })}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="BLOG">BLOG</option>
                  <option value="NEWS">NEWS</option>
                </select>
              </div>
              <div className="flex-1">
                <TextSlot label="Title" value={b.title} onChange={(title) => update({ title })} />
              </div>
            </div>
            <TextareaSlot label="Description" value={b.description} onChange={(description) => update({ description })} />
            <ImageSlot label="Cover image" value={b.image} onChange={(image) => update({ image })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextSlot label="Author" value={b.author} onChange={(author) => update({ author })} />
              <div className="space-y-1.5">
                <Label>Publish date</Label>
                <Input
                  type="date"
                  value={b.publishDate ? b.publishDate.slice(0, 10) : ''}
                  onChange={(e) => update({ publishDate: e.target.value })}
                />
              </div>
            </div>
            <TextSlot label="Slug" value={b.slug} onChange={(slug) => update({ slug })} placeholder="my-blog-post" />
          </>
        )}
      />
    </div>
  )
}
