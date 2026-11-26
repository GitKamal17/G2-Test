export function parseUpdate(message, { groupId, organizerId, botUsername }) {
  if (String(message.chat?.id) !== groupId || String(message.from?.id) !== organizerId) return null
  const command = /^\/move@([A-Za-z0-9_]+)\s+([^|\r\n]+)\s*\|\s*((?:[01]\d|2[0-3]):[0-5]\d)\s*$/.exec(message.text ?? '')
  if (command?.[1].toLowerCase() !== botUsername.toLowerCase()) return null
  const location = command[2].trim()
  if (!location || location.length > 36 || !Number.isSafeInteger(message.message_id) || message.message_id < 1) return null
  return { messageId: message.message_id, location, time: command[3] }
}
