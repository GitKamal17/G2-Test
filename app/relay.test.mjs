import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createRelay, telegramApi } from './relay.mjs'
import { parseUpdate } from './tgcloud/lib/update.js'

const config = { groupId: '-1', organizerId: '2', botUsername: 'PlanShiftTestBot' }
const message = { chat: { id: -1 }, from: { id: 2 }, message_id: 10, text: '/move@PlanShiftTestBot Entrance B | 18:40' }

test('accepts only a valid, explicitly addressed command from the organizer in the test group', () => {
  assert.deepEqual(parseUpdate(message, config), { messageId: 10, location: 'Entrance B', time: '18:40' })
  for (const changes of [
    { chat: { id: -9 } },
    { from: { id: 3 } },
    { text: '/move Entrance B | 18:40' },
    { text: '/move@OtherBot Entrance B | 18:40' },
    { text: '/move@PlanShiftTestBot Entrance B | 25:00' },
  ]) assert.equal(parseUpdate({ ...message, ...changes }, config), null)
})

test('publishes once, retries a failed edit, rejects stale taps, and retains confirmation after restart', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'planshift-test-'))
  t.after(() => rm(folder, { force: true, recursive: true }))
  const calls = []
  let failEdit = true
  const relayOptions = {
    viewerSecret: 'test-viewer',
    publishSecret: 'test-publisher',
    statePath: join(folder, 'plan.json'),
    telegram: async (method, fields) => {
      calls.push({ method, fields })
      if (method === 'editMessageText' && failEdit) throw new Error('Simulated Telegram failure')
      return { message_id: 1000 + calls.length }
    },
  }

  async function open() {
    const server = await createRelay(relayOptions)
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    t.after(() => new Promise((resolve) => server.close(resolve)))
    const origin = 'http://127.0.0.1:' + server.address().port
    return (path, secret, body) => fetch(origin + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
  }

  const request = await open()
  const update = parseUpdate(message, config)
  const publish = (body) => request('/api/telegram/plan', 'test-publisher', body)
  const confirm = (version) => request('/api/seen', 'test-viewer', { version })
  assert.equal((await request('/api/plan', 'wrong')).status, 401)
  assert.equal((await request('/api/telegram/plan', 'test-viewer', update)).status, 401)
  assert.equal((await publish({ ...update, time: 'never' })).status, 400)
  assert.equal((await publish(update)).status, 200)
  assert.equal((await publish(update)).status, 200)
  assert.equal(calls.length, 1)

  assert.equal((await confirm(10)).status, 500)
  assert.equal((await (await request('/api/plan', 'test-viewer')).json()).plan.seen, false)
  failEdit = false
  for (const reply of await Promise.all([confirm(10), confirm(10)])) assert.equal(reply.status, 200)
  assert.equal(calls.length, 3)
  assert.equal(calls[2].fields.message_id, 1001)
  assert.match(calls[2].fields.text, /1 confirmed$/)

  assert.equal((await publish({ ...update, messageId: 11 })).status, 200)
  assert.equal((await confirm(10)).status, 409)
  assert.equal(calls.length, 4)
  assert.equal((await confirm(11)).status, 200)

  const reopened = await open()
  const { plan } = await (await reopened('/api/plan', 'test-viewer')).json()
  assert.equal(plan.seen, true)
  assert.equal(plan.version, 11)
  assert.equal((await reopened('/api/seen', 'test-viewer', { version: 11 })).status, 200)
  assert.equal(calls.length, 5)
})

test('treats Telegram’s unchanged edit response as a successful retry', async () => {
  const api = telegramApi('fixture', '-1', async () => new Response(
    JSON.stringify({ ok: false, description: 'Bad Request: message is not modified' }), { status: 400 },
  ))
  await assert.doesNotReject(api('editMessageText', { message_id: 1, text: 'Seen' }))
  await assert.rejects(api('sendMessage', { text: 'Seen' }), /did not confirm/)
})
