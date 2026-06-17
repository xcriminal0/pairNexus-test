import type { HomeEditContent } from './types'
import { uid } from './utils'

/**
 * Default content for a freshly-created homeedits doc. The user's
 * source JSON had empty-string ids on list items — we replace those
 * with real ids here so React keys are stable and the repeater
 * controls don't conflate two pristine rows.
 */
export function emptyHomeEditContent(): HomeEditContent {
  return {
    section_2: {
      subheading: 'HEllo',
      heading: 'Automating smarter patient continuity with zero manual errors',
      list: [
        { id: uid(), icon: '', heading: 'Handwritten notes create workflow inefficiencies', description: '' },
        { id: uid(), icon: '', heading: 'Manual data entry consumes valuable clinical time', description: '' },
        { id: uid(), icon: '', heading: 'Administrative errors lead to revenue leakage', description: '' },
        { id: uid(), icon: '', heading: 'Fragmented systems disrupt continuity of care', description: '' },
      ],
    },
    section_3: {
      subheading: 'DESIGNED FOR SMARTER HEALTHCARE OPERATIONS',
      heading: 'Intelligent Healthcare Operations Suite',
      description: '',
      video: '',
    },
    section_5: {
      subheading: 'MAXIMIZING EFFICIENCY, PROTECTING PATIENT DATA',
      heading: 'Why Healthcare Leaders Trust PAIRnexus',
      list: [
        { id: uid(), image: '', icon: '', heading: 'Time-Saving Workflow', description: '' },
      ],
    },
    section_6: {
      subheading: 'World',
      heading: 'Comprehensive Patient Management In One Platform',
      tabs: [
        { id: uid(), name: 'tab name', heading: '', description: '', image: '' },
        { id: uid(), name: 'tab name', heading: '', description: '', image: '' },
      ],
    },
    section_7: {
      heading: 'Pair Wins Best Brand at ET Now Conclave 2024',
      description: '',
      image: '',
    },
    section_9: {
      subheading: 'REAL STORIES FROM OUR CLIENTS',
      heading: 'Hear What Our Clients Say',
      testimonials: [
        { id: uid(), name: '', video: '' },
      ],
    },
    section_10: {
      subheading: 'ANSWERS TO COMMON QUESTIONS',
      heading: 'Frequently Asked Questions',
      faqs: [
        { id: uid(), question: '', answer: '' },
      ],
    },
    section_11: {
      subheading: 'LATEST BLOG & NEWS',
      heading: 'The latest stories, insights, and healthcare innovations',
      blogs: [
        { id: uid(), type: 'BLOG', title: '', description: '', image: '', author: '', publishDate: '', slug: '' },
      ],
    },
  }
}
