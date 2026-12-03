import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'
import { createPinia, setActivePinia } from 'pinia'
import axios from 'axios'
import { fileURLToPath } from 'node:url'

// No server is contacted: the adapter models the API's wrapped READ/UNREAD resources.
globalThis.localStorage = { getItem: () => null }
let rows, rejectPatch, patches
axios.defaults.adapter = async (config) => {
  if (config.method === 'patch') {
    patches.push(config.url)
    if (rejectPatch) throw new Error('Local simulated network failure')
    const id = Number(config.url.match(/notifications\/(\d+)\/read$/)[1])
    rows.find(row => row.id === id).status = 'READ'
    return { data: '', status: 204, headers: {}, config }
  }
  return { data: { message: 'Notifications', data: structuredClone(rows) }, status: 200, headers: {}, config }
}
const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), server: { middlewareMode: true }, appType: 'custom' })
const { useNotificationStore } = await vite.ssrLoadModule('/src/communication/application/notification.store.js')
after(() => vite.close())
beforeEach(() => {
  setActivePinia(createPinia())
  rows = [{ id: 7, title: 'Pago', message: 'Aviso', status: 'UNREAD', createdAt: '2026-12-02T12:00:00Z' }]
  patches = []
  rejectPatch = false
})

test('read state is restored from the API after recreating the store', async () => {
  const first = useNotificationStore()
  await first.fetchAll(42)
  assert.equal(first.unreadCount, 1)
  await first.markRead(7)
  assert.deepEqual(patches, ['notifications/7/read'])
  setActivePinia(createPinia())
  const reloaded = useNotificationStore()
  await reloaded.fetchAll(42)
  assert.equal(reloaded.notifications.length, 1)
  assert.equal(reloaded.unreadCount, 0)
})

test('failed persistence leaves the item unread and allows a retry', async () => {
  const store = useNotificationStore()
  await store.fetchAll(42)
  rejectPatch = true
  await store.markRead(7)
  assert.equal(store.unreadCount, 1)
  assert.ok(store.error)
  rejectPatch = false
  await store.markRead(7)
  assert.equal(store.unreadCount, 0)
  assert.equal(store.error, null)
})

test('mark all persists each unread item without sending already-read items', async () => {
  rows.push({ ...rows[0], id: 8 }, { ...rows[0], id: 9, status: 'READ' })
  const store = useNotificationStore()
  await store.fetchAll(42)
  await store.markAllRead()
  assert.deepEqual(patches.sort(), ['notifications/7/read', 'notifications/8/read'])
  assert.equal(store.unreadCount, 0)
})
