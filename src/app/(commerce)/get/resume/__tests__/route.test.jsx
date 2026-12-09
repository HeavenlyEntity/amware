import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/getPayloadClient', () => ({ getPayloadClient: vi.fn() }))
vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

import { getPayloadClient } from '@/lib/getPayloadClient'
import { POST } from '../route'

const request = (body, headers = {}) =>
  new Request('https://example.com/get/resume', {
    method: 'POST',
    headers: { 'user-agent': 'Mozilla/5.0 Safari', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

describe('POST /get/resume', () => {
  const create = vi.fn()

  beforeEach(() => {
    create.mockReset().mockResolvedValue({ id: 1 })
    getPayloadClient.mockReset().mockResolvedValue({ create })
  })

  it('records a click with its format and placement', async () => {
    const res = await POST(request({ format: 'docx', source: 'home-hero' }))
    expect(res.status).toBe(204)
    expect(create).toHaveBeenCalledWith({
      collection: 'resume-downloads',
      data: { format: 'docx', source: 'home-hero' },
    })
  })

  it.each([
    ['an unknown format', { format: 'exe', source: 'home-hero' }],
    ['an unknown placement', { format: 'pdf', source: 'anything I like' }],
    ['a missing placement', { format: 'pdf' }],
    ['a body that is not JSON', 'not json'],
    ['an oversized body', { format: 'pdf', source: 'x'.repeat(400) }],
  ])('answers 204 and records nothing for %s', async (_, body) => {
    const res = await POST(request(body))
    expect(res.status).toBe(204)
    expect(create).not.toHaveBeenCalled()
  })

  it('does not count crawlers', async () => {
    const res = await POST(
      request(
        { format: 'pdf', source: 'hire-header' },
        { 'user-agent': 'Googlebot/2.1' }
      )
    )
    expect(res.status).toBe(204)
    expect(create).not.toHaveBeenCalled()
  })

  it('still answers 204 when the write fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    create.mockRejectedValue(new Error('db down'))
    const res = await POST(request({ format: 'pdf', source: 'hire-contact' }))
    expect(res.status).toBe(204)
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
