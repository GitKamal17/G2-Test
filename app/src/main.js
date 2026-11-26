import {
  waitForEvenAppBridge, TextContainerProperty, CreateStartUpPageContainer,
  TextContainerUpgrade, OsEventTypeList,
} from '@evenrealities/even_hub_sdk'
import './style.css'

const byId = (id) => document.getElementById(id)
const source = byId('source')
const status = byId('state')
const location = byId('location')
const time = byId('time')
const seen = byId('seen')
const pair = byId('pair')
const code = byId('code')
const device = byId('device')

let viewerCode = window.localStorage.getItem('planshift-viewer') ?? ''
let fixture = false
let bridge
let plan
let displayedVersion
let error = ''
let busy = false
let connecting = true
let glassesReady = false
let lastGlassesText = ''

function content() {
  if (error) return error
  if (connecting) return 'Connecting…'
  if (!viewerCode) return 'Enter viewer code on your phone'
  if (!plan) return 'Waiting for a meetup update'
  if (!plan.seen) return 'Meetup moved'
  return fixture ? 'Seen · local fixture confirmed' : 'Seen · confirmed in Telegram'
}

async function paint() {
  status.textContent = content()
  source.hidden = !fixture
  location.hidden = time.hidden = !plan
  location.textContent = plan?.location ?? ''
  time.textContent = plan?.time ?? ''
  seen.hidden = !plan || plan.seen
  seen.disabled = busy
  pair.hidden = connecting || (Boolean(viewerCode) && !error) || fixture
  if (!glassesReady) return

  const action = plan && !plan.seen ? 'Tap to confirm seen' : ''
  const label = plan ? [content(), '', plan.location, plan.time, '', action].join('\n') : 'PlanShift\n\n' + content()
  const version = plan?.version
  if (label === lastGlassesText) {
    displayedVersion = version
    return
  }
  const updated = await bridge.textContainerUpgrade(new TextContainerUpgrade({
    containerID: 1, containerName: 'plan', content: label,
  })).catch(() => false)
  if (updated) {
    lastGlassesText = label
    displayedVersion = version
  }
}

async function request(path, body) {
  const headers = viewerCode ? { Authorization: 'Bearer ' + viewerCode } : {}
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  })
  const value = await response.json()
  if (response.status === 401) {
    viewerCode = ''
    plan = null
    window.localStorage.removeItem('planshift-viewer')
  }
  if (!response.ok && response.status !== 409) throw new Error(value.error)
  return value
}

async function refresh() {
  if (busy || connecting || !viewerCode) return
  busy = true
  try {
    const result = await request('/api/plan')
    plan = result.plan
    error = ''
    if (!fixture) window.localStorage.setItem('planshift-viewer', viewerCode)
  } catch {
    error = viewerCode ? 'Connection lost · retrying' : 'Check your viewer code'
  } finally {
    busy = false
    await paint()
  }
}

async function confirm(version) {
  if (busy || !plan || plan.seen || version !== plan.version) return
  busy = true
  await paint()
  try {
    const result = await request('/api/seen', { version })
    plan = result.plan
    error = result.stale ? 'Plan changed · check the new update' : ''
  } catch {
    error = 'Confirmation failed · tap to retry'
  } finally {
    busy = false
    await paint()
  }
}

pair.addEventListener('submit', (event) => {
  event.preventDefault()
  if (busy) return
  viewerCode = code.value.trim()
  code.value = ''
  if (viewerCode) void refresh()
})
seen.addEventListener('click', () => void confirm(plan?.version))

function eventType(event) {
  if (!event) return undefined
  return event.eventType ?? OsEventTypeList.CLICK_EVENT
}

async function connectGlasses() {
  bridge = await waitForEvenAppBridge()
  const result = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer({
    containerTotalNum: 1,
    textObject: [new TextContainerProperty({
      xPosition: 28, yPosition: 34, width: 520, height: 230,
      paddingLength: 4, borderWidth: 0, containerID: 1, containerName: 'plan',
      content: 'PlanShift\n\nConnecting…', isEventCapture: 1,
    })],
  }))
  if (result !== 0) throw new Error('The G2 display could not start. Restart the app.')
  glassesReady = true
  device.textContent = 'Even Hub display connected'
  await paint()
  const unsubscribe = bridge.onEvenHubEvent((event) => {
    const system = eventType(event.sysEvent)
    const text = eventType(event.textEvent)
    if (system === OsEventTypeList.DOUBLE_CLICK_EVENT || text === OsEventTypeList.DOUBLE_CLICK_EVENT) {
      void bridge.shutDownPageContainer(1)
    } else if (system === OsEventTypeList.SYSTEM_EXIT_EVENT || system === OsEventTypeList.ABNORMAL_EXIT_EVENT) {
      glassesReady = false
      unsubscribe()
    } else if (system === OsEventTypeList.CLICK_EVENT || text === OsEventTypeList.CLICK_EVENT) {
      void confirm(displayedVersion)
    }
  })
}

const polling = window.setInterval(() => void refresh(), 1800)
window.addEventListener('pagehide', () => window.clearInterval(polling), { once: true })
void connectGlasses().catch(() => { device.textContent = 'Restart PlanShift in Even Hub to connect the G2 display.' })
try {
  const config = await request('/api/config')
  fixture = config.fixture
  if (fixture) viewerCode = config.viewerCode
} catch {
  error = 'Could not connect · reload to retry'
} finally {
  connecting = false
  await paint()
  await refresh()
}
