import { describe, expect, it } from 'vitest'

import { hasSessionHint, parseCookieHeader } from '../src/components/landing/sessionHint'

const hint = (header: string) => hasSessionHint(parseCookieHeader(header))

describe('hasSessionHint', () => {
  it('is set while Clerk holds a session', () => {
    expect(hint('__client_uat=1796832514')).toBe(true)
    expect(hint('theme=dark; __client_uat_OcCe7Joz=1796832514')).toBe(true)
  })

  it('is clear when signed out or Clerk never ran', () => {
    expect(hint('__client_uat=0')).toBe(false)
    expect(hint('__client_uat=0; __client_uat_OcCe7Joz=0')).toBe(false)
    expect(hint('')).toBe(false)
    expect(hint('__client_uat')).toBe(false)
    expect(hint('__client_uatx=1796832514')).toBe(false)
  })
})
