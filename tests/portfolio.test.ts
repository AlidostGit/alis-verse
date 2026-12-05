import { describe, expect, test } from 'vitest'
import { CHAPTERS, FAST_SCAN_HIGHLIGHTS, LANDMARKS, PROFILE, landmark } from '../src/game/portfolio'
import { PLACEMENTS } from '../src/game/landmarks'
import { renderPanel } from '../src/ui/ui'
import { existsSync } from 'node:fs'

describe('portfolio content', () => {
  test('nine chapters with unique ids, colours and complete roles', () => {
    expect(CHAPTERS).toEqual(['welcome', 'roots', 'motive', 'musictribe', 'wastelab', 'projects', 'learning', 'play', 'ai'])
    expect(new Set(LANDMARKS.map(l => l.color)).size).toBe(LANDMARKS.length)
    for (const l of LANDMARKS) {
      expect(l.heading.length).toBeGreaterThan(3)
      expect(l.roles.length).toBeGreaterThan(0)
      for (const r of l.roles) expect(r.points.length).toBeGreaterThan(0)
      expect(l.skills.length).toBeGreaterThan(0)
    }
  })
  test('covers every role from the resume and LinkedIn', () => {
    const text = JSON.stringify(LANDMARKS)
    for (const s of ['The Waste Lab', 'Music Tribe', 'House and Hedges', 'Motive', 'KeepTruckin', 'MEPCO', 'AIESEC', 'NFC Institute', 'Project Argo', 'Sydney Alvarez', 'Marcus Aurelius', 'Anthropic', 'Lara Hussein', 'Ceylan'])
      expect(text).toContain(s)
  })

  test('data investigations explain survivorship bias with bundled accessible figures', ()=>{
    const projects = landmark('projects')
    const investigation = projects.roles.find(r => r.group === 'Data investigations')
    expect(investigation).toBeDefined()
    if (!investigation) return
    const explanation = investigation.points.join(' ')
    expect(explanation).toContain('Abraham Wald')
    expect(explanation).toContain('never came back')
    expect(explanation).toContain('survivorship bias')
    expect(explanation).toContain('missing records')
    const media = investigation.media
    expect(media).toBeDefined()
    if (!media) return
    expect(media).toHaveLength(2)
    const html = renderPanel(projects)
    for (const m of media) {
      expect(m.src.startsWith('/images/')).toBe(true)
      expect(existsSync(`public${m.src}`)).toBe(true)
      expect(m.alt.length).toBeGreaterThan(40)
      expect(m.caption.length).toBeGreaterThan(30)
      expect(html).toContain(m.src)
      expect(html).toContain(m.caption)
    }
    expect(html).toContain('panel-media')
    expect(html).toContain('loading="lazy"')
  })
  test('fast-scan highlights are real facts already stated elsewhere, not new claims', () => {
    expect(FAST_SCAN_HIGHLIGHTS).toHaveLength(3)
    const text = FAST_SCAN_HIGHLIGHTS.join(' ')
    expect(text).toContain('The Waste Lab')
    expect(text).toContain('Music Tribe')
    expect(text).toContain('Motive')
    // The SKU figure must match the one already shown on the Music Tribe landmark's stat chip.
    const musicTribeSkus = landmark('musictribe').stats?.find(s => s.label.includes('SKU'))?.value
    expect(musicTribeSkus).toBeDefined()
    expect(text).toContain(musicTribeSkus!)
    // "5 yrs @ Motive" must match the tenure already stated in the profile summary.
    expect(PROFILE.summary).toContain('Five years at Motive')
  })
  test('the CV link only renders once a real URL is set (no invented/dead link)', () => {
    if (!PROFILE.cv) return
    expect(PROFILE.cv.startsWith('http') || PROFILE.cv.startsWith('/')).toBe(true)
  })
  test('gaming and game development are presented as hobbies, not professional skills', () => {
    const play = landmark('play')
    expect(play.intro).toMatch(/hobby/i)
    for (const l of LANDMARKS.filter(x => x.id !== 'play')) expect(l.skills.join(' ')).not.toMatch(/game/i)
  })
  test('headline and LinkedIn URL match the profile', () => {
    expect(PROFILE.headline).toBe('Product-Minded Engineer and Tech Leader | AI-Native Building, Data and Customer Outcomes')
    expect(PROFILE.linkedin).toBe('https://www.linkedin.com/in/ali-dost-0a24a4113/')
  })
  test('every chapter except the biplane has a placement inside the walkable hill', () => {
    const placed = PLACEMENTS.map(p => p.id).sort()
    expect(placed).toEqual(CHAPTERS.filter(id => id !== 'roots').sort())
    for (const p of PLACEMENTS) expect(Math.hypot(p.x, p.z)).toBeLessThan(50)
    for (let i = 0; i < PLACEMENTS.length; i += 1)
      for (let j = i + 1; j < PLACEMENTS.length; j += 1)
        expect(Math.hypot(PLACEMENTS[i].x - PLACEMENTS[j].x, PLACEMENTS[i].z - PLACEMENTS[j].z)).toBeGreaterThan(8)
  })
})
