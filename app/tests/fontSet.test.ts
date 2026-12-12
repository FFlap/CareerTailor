import { describe, expect, it } from 'vitest'

import {
  buildCoverLetterTypstSource,
  buildResumeTypstSource,
  type CoverTemplateId,
  type ResumeTemplateId,
} from '../convex/lib/templates'
import { fetchFontExtras, fontExtrasFor, type FontExtra } from '../src/lib/typst/fontSet'
import { GENERATED_COVER_LETTER, GENERATED_RESUME, JOB, PROFILE } from './fixtures'

// Each template's icons resolve to one Font Awesome major; without its faces
// they render as missing-glyph boxes.
const RESUME_ICONS: Record<ResumeTemplateId, FontExtra[]> = {
  basic_resume: [],
  simple_technical_resume: [],
  modern_cv: ['fa7'],
  neat_cv: ['fa7'],
  metronic: ['fa6'],
  impressive_impression: ['fa6'],
}

const COVER_ICONS: Record<CoverTemplateId, FontExtra[]> = {
  modern_cv_cover: ['fa7'],
  modern_cv_cover_alt: ['fa7'],
  neat_cv_letter: ['fa7'],
}

describe('fontExtrasFor', () => {
  it.each(Object.entries(RESUME_ICONS))('loads the icon faces %s needs', (templateId, extras) => {
    const source = buildResumeTypstSource({
      templateId: templateId as ResumeTemplateId,
      resume: GENERATED_RESUME,
      profile: PROFILE,
    })
    expect(fontExtrasFor(source)).toEqual(extras)
  })

  it.each(Object.entries(COVER_ICONS))('loads the icon faces %s needs', (templateId, extras) => {
    const source = buildCoverLetterTypstSource({
      templateId: templateId as CoverTemplateId,
      coverLetter: GENERATED_COVER_LETTER,
      profile: PROFILE,
      job: JOB,
    })
    expect(fontExtrasFor(source)).toEqual(extras)
  })

  it('adds CJK faces only for CJK text', () => {
    expect(fontExtrasFor('= 履歴書')).toEqual(['cjk'])
    expect(fontExtrasFor('= Résumé')).toEqual([])
  })

  it('reads icon fonts off a custom template too', () => {
    expect(fontExtrasFor('#import "@preview/fontawesome:0.4.0": *')).toEqual(['fa6'])
    expect(fontExtrasFor('#import "@preview/fontawesome:0.6.0": *')).toEqual(['fa7'])
    expect(
      fontExtrasFor('#import "@preview/fontawesome:0.6.0": *\n#fa-version("6")'),
    ).toEqual(['fa6'])
  })

  it('follows the document’s own Font Awesome version pins', () => {
    // modern-cv re-exports fa-version, so a document can pin its icons to 6.
    expect(fontExtrasFor('#import "@preview/modern-cv:0.9.0": *\n#fa-version("6")')).toEqual(['fa6'])
    expect(
      fontExtrasFor('#import "@preview/fontawesome:0.6.0": *\n// #fa-version("6")\n/* #fa-version("6") */'),
    ).toEqual(['fa7'])
    expect(
      fontExtrasFor('#import "@preview/fontawesome:0.6.0": *\n#fa-version("6")\n#fa-icon("github")\n#fa-version("7")'),
    ).toEqual(['fa6', 'fa7'])
  })

  const OPENTYPE = new Uint8Array([0x4f, 0x54, 0x54, 0x4f, 0, 1])

  it('drops only the face set that fails to download', async () => {
    const fetcher = (async (url: string) =>
      url.includes('fontawesome')
        ? new Response('unavailable', { status: 503 })
        : new Response(OPENTYPE)) as typeof fetch
    const { loaded, failed } = await fetchFontExtras(['cjk', 'fa6'], fetcher)
    expect(failed).toEqual(['fa6'])
    expect(loaded).toEqual(new Map([['cjk', [OPENTYPE]]]))
  })

  it('treats a web page served in place of a font as a failed download', async () => {
    const fetcher = (async () =>
      new Response('<!doctype html><title>Sign in to Wi-Fi</title>', { status: 200 })) as typeof fetch
    const { loaded, failed } = await fetchFontExtras(['fa7'], fetcher)
    expect(failed).toEqual(['fa7'])
    expect(loaded.size).toBe(0)
  })
})
