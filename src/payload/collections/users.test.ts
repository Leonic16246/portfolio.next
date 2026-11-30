// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { Forbidden } from 'payload'
import { blockPublicSignup } from './users'

type HookArgs = Parameters<typeof blockPublicSignup>[0]
const run = (operation: string, req: { user?: object | null; payloadAPI: string }) =>
  blockPublicSignup({ args: { marker: true }, operation, req: { t: (key: string) => key, ...req } } as unknown as HookArgs)

describe('blockPublicSignup', () => {
  it('stops an anonymous web request from creating a user, as create-first-user would', () => {
    expect(() => run('create', { user: null, payloadAPI: 'REST' })).toThrow(Forbidden)
    expect(() => run('create', { user: null, payloadAPI: 'GraphQL' })).toThrow(Forbidden)
  })

  it('lets a signed-in admin add a user', () => {
    expect(run('create', { user: { id: 1 }, payloadAPI: 'REST' })).toEqual({ marker: true })
  })

  it('lets server code add a user through the local API', () => {
    expect(run('create', { user: null, payloadAPI: 'local' })).toEqual({ marker: true })
  })

  it('leaves other operations, such as signing in, alone', () => {
    expect(run('login', { user: null, payloadAPI: 'REST' })).toEqual({ marker: true })
  })
})
