import { writeFile } from 'node:fs/promises'

const { RELAY_URL, RELAY_SECRET, TELEGRAM_GROUP_ID, TELEGRAM_ORGANIZER_ID, TELEGRAM_BOT_USERNAME } = process.env
const url = new URL(RELAY_URL)
if (url.protocol !== 'https:' || url.href !== url.origin + '/' || url.username || url.password) {
  throw new Error('RELAY_URL must be an HTTPS origin without credentials or a path.')
}
if (!/^-[1-9]\d*$/.test(TELEGRAM_GROUP_ID ?? '') || !/^[1-9]\d*$/.test(TELEGRAM_ORGANIZER_ID ?? '') ||
    !/^[A-Za-z0-9_]{5,32}$/.test(TELEGRAM_BOT_USERNAME ?? '') || (RELAY_SECRET?.length ?? 0) < 32) {
  throw new Error('Set the dedicated group ID, organizer ID, bot username and a strong relay secret.')
}
const config = {
  relayUrl: url.origin,
  relaySecret: RELAY_SECRET,
  groupId: TELEGRAM_GROUP_ID,
  organizerId: TELEGRAM_ORGANIZER_ID,
  botUsername: TELEGRAM_BOT_USERNAME,
}
await writeFile(new URL('./tgcloud/lib/config.js', import.meta.url), 'export default ' + JSON.stringify(config, null, 2) + '\n', { mode: 0o600 })
console.log('Prepared the ignored Telegram Serverless config.')
