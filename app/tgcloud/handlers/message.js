import { fetch } from 'sdk'
import config from '../lib/config.js'
import { parseUpdate } from '../lib/update.js'

export default async function (message) {
  const update = parseUpdate(message, config)
  if (!update) return

  const response = await fetch(config.relayUrl + '/api/telegram/plan', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + config.relaySecret,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(update),
  })
  if (!response.ok) throw new Error('PlanShift relay rejected the update (' + response.status + ')')
}
