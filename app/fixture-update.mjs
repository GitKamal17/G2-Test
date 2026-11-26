import { parseUpdate } from './tgcloud/lib/update.js'

const [id = '201', location = 'Entrance B', time = '18:40'] = process.argv.slice(2)
const config = { groupId: '-1', organizerId: '10', botUsername: 'PlanShiftTestBot' }
const update = parseUpdate({
  chat: { id: -1 },
  from: { id: 10 },
  message_id: Number(id),
  text: '/move@PlanShiftTestBot ' + location + ' | ' + time,
}, config)
if (!update) throw new Error('Use: node fixture-update.mjs 201 "Entrance B" 18:40')

const response = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 5173) + '/api/telegram/plan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fixture-publisher' },
  body: JSON.stringify(update),
})
if (!response.ok) throw new Error('Fixture update failed (' + response.status + ')')
console.log(await response.text())
