import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'
import { createPinia, setActivePinia } from 'pinia'
import axios from 'axios'
import { fileURLToPath } from 'node:url'

const stored = new Map()
globalThis.localStorage = {
  getItem: key => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
  removeItem: key => stored.delete(key),
}
let responseStatus
axios.defaults.adapter = async config => {
  throw new axios.AxiosError('Simulated sign-in failure', 'ERR_BAD_RESPONSE', config, null,
    { status: responseStatus, data: { message: 'Failure' }, headers: {}, config })
}
const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), server: { middlewareMode: true }, appType: 'custom' })
const { useAuthStore } = await vite.ssrLoadModule('/src/iam/application/auth.store.js')
after(() => vite.close())
beforeEach(() => {
  stored.clear()
  stored.set('auth_token', 'stale-local-test-token')
  setActivePinia(createPinia())
})

test('401 displays invalid credentials and removes stale credentials', async () => {
  responseStatus = 401
  const store = useAuthStore()
  await store.signIn('missing@example.com', 'WrongPassword1!', { push() {} })
  assert.equal(store.errors.at(-1).message, 'login.errors.invalidCredentials')
  assert.equal(stored.has('auth_token'), false)
})

test('500 remains a server error instead of pretending credentials were incorrect', async () => {
  responseStatus = 500
  const store = useAuthStore()
  await store.signIn('missing@example.com', 'WrongPassword1!', { push() {} })
  assert.equal(store.errors.at(-1).message, 'login.errors.serverError')
})
