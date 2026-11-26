import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png' }
const fixtureViewer = 'fixture-viewer'
const fixturePublisher = 'fixture-publisher'

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function authorize(request, secret) {
  const actual = Buffer.from(request.headers.authorization ?? '')
  const expected = Buffer.from('Bearer ' + secret)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new HttpError(401, 'Check your PlanShift access code.')
  }
}

async function readJson(request) {
  if (request.headers['content-type']?.split(';', 1)[0] !== 'application/json') {
    throw new HttpError(415, 'Expected JSON.')
  }
  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (Buffer.byteLength(body) > 4096) throw new HttpError(413, 'Request too large.')
  }
  try {
    return JSON.parse(body)
  } catch {
    throw new HttpError(400, 'Invalid JSON.')
  }
}

function validatePlan(value) {
  if (!Number.isSafeInteger(value?.messageId) || value.messageId < 1 ||
      typeof value.location !== 'string' || !value.location.trim() || value.location.length > 36 ||
      /[\x00-\x1f\x7f]/.test(value.location) ||
      typeof value.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.time)) {
    throw new HttpError(400, 'Provide a message ID, a short location and an HH:MM time.')
  }
  return { version: value.messageId, location: value.location.trim(), time: value.time }
}

function groupStatus(plan, seen) {
  return ['Meetup moved', plan.location + ' · ' + plan.time, seen ? '1 confirmed' : '0 confirmed'].join('\n')
}

export function telegramApi(token, groupId, fetcher = fetch) {
  return async (method, fields) => {
    let response, body
    try {
      response = await fetcher('https://api.telegram.org/bot' + token + '/' + method, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: groupId, ...fields }),
        signal: AbortSignal.timeout(7000),
      })
      body = await response.json()
    } catch {
      throw new HttpError(502, 'Telegram is unreachable. Try again.')
    }
    if (method === 'editMessageText' && response.status === 400 &&
        /message is not modified/i.test(body.description ?? '')) return
    if (!response.ok || body.ok !== true) throw new HttpError(502, 'Telegram did not confirm the write.')
    return body.result
  }
}

export async function createRelay({ publishSecret, viewerSecret, statePath, site, fixture = false, telegram }) {
  let plan = null
  let statusText = null
  if (statePath) {
    try {
      plan = JSON.parse(await readFile(statePath, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  async function save(next) {
    if (statePath) {
      await mkdir(dirname(statePath), { recursive: true, mode: 0o700 })
      await writeFile(statePath + '.tmp', JSON.stringify(next), { mode: 0o600 })
      await rename(statePath + '.tmp', statePath)
    }
    plan = next
  }

  let queue = Promise.resolve()
  function serialize(operation) {
    const result = queue.then(operation)
    queue = result.catch(() => {})
    return result
  }

  function current() {
    return plan && { version: plan.version, location: plan.location, time: plan.time, seen: plan.seen }
  }

  async function publish(request) {
    authorize(request, publishSecret)
    const next = validatePlan(await readJson(request))
    return serialize(async () => {
      if (plan && next.version <= plan.version) return { plan: current() }
      const text = groupStatus(next, false)
      const result = await telegram('sendMessage', { text })
      if (!Number.isSafeInteger(result?.message_id)) throw new HttpError(502, 'Telegram status message is missing.')
      await save({ ...next, seen: false, groupMessageId: result.message_id })
      statusText = text
      return { plan: current() }
    })
  }

  async function acknowledge(request) {
    authorize(request, viewerSecret)
    const body = await readJson(request)
    return serialize(async () => {
      if (!plan || body?.version !== plan.version) return { stale: true, plan: current() }
      if (!plan.seen) {
        const text = groupStatus(plan, true)
        await telegram('editMessageText', { message_id: plan.groupMessageId, text })
        await save({ ...plan, seen: true })
        statusText = text
      }
      return { plan: current() }
    })
  }

  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('Referrer-Policy', 'no-referrer')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    const json = (status, value) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      response.end(JSON.stringify(value))
    }
    try {
      const pathname = new URL(request.url, 'http://localhost').pathname
      const route = request.method + ' ' + pathname
      switch (route) {
        case 'GET /api/config':
          return json(200, fixture ? { fixture: true, viewerCode: viewerSecret } : { fixture: false })
        case 'GET /api/plan':
          authorize(request, viewerSecret)
          return json(200, { plan: current() })
        case 'POST /api/telegram/plan':
          return json(200, await publish(request))
        case 'POST /api/seen': {
          const result = await acknowledge(request)
          return json(result.stale ? 409 : 200, result)
        }
        case 'GET /api/fixture/status':
          if (fixture) return json(200, { text: statusText })
          break
      }
      if (site && request.method === 'GET' && (pathname === '/' || /^\/assets\/[\w.-]+$/.test(pathname))) {
        const file = resolve(site, pathname === '/' ? 'index.html' : pathname.slice(1))
        if (file.startsWith(resolve(site) + sep)) {
          let contents
          try {
            contents = await readFile(file)
          } catch (error) {
            if (error.code !== 'ENOENT') throw error
            throw new HttpError(404, 'Build the app first with npm run build.')
          }
          response.writeHead(200, { 'Content-Type': types[file.split('.').at(-1)] ?? 'application/octet-stream' })
          return response.end(contents)
        }
      }
      json(404, { error: 'Not found.' })
    } catch (error) {
      json(error.status ?? 500, { error: error.status ? error.message : 'PlanShift could not complete the request.' })
    }
  })
}

async function main() {
  const fixture = process.env.PLANSHIFT_FIXTURE === '1'
  const { RELAY_SECRET, VIEWER_SECRET, TELEGRAM_GROUP_ID, TELEGRAM_BOT_TOKEN } = process.env
  if (!fixture && ((RELAY_SECRET?.length ?? 0) < 32 || (VIEWER_SECRET?.length ?? 0) < 32 ||
      RELAY_SECRET === VIEWER_SECRET || !/^-[1-9]\d*$/.test(TELEGRAM_GROUP_ID ?? '') ||
      !/^\d+:[\w-]+$/.test(TELEGRAM_BOT_TOKEN ?? ''))) {
    throw new Error('Set two distinct secrets, the dedicated group ID and a server-side Bot API token.')
  }
  let fixtureMessageId = 0
  const relay = await createRelay({
    fixture,
    site: 'dist',
    publishSecret: fixture ? fixturePublisher : RELAY_SECRET,
    viewerSecret: fixture ? fixtureViewer : VIEWER_SECRET,
    statePath: fixture ? null : '.planshift/state.json',
    telegram: fixture ? async () => ({ message_id: ++fixtureMessageId }) : telegramApi(TELEGRAM_BOT_TOKEN, TELEGRAM_GROUP_ID),
  })
  const port = Number(process.env.PORT ?? 5173)
  relay.listen(port, '127.0.0.1', () => {
    console.log('PlanShift ' + (fixture ? 'fixture' : 'relay') + ': http://127.0.0.1:' + port)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main()
}
