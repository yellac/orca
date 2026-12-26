// From a bot's own chat, list shows that bot's automations and edit and remove take no other bot's.
import type { Automation } from '../../../../../shared/automations/automation-definition'
import { botOfSession } from '../../../../bots/bot-session-tabs'
import { InvalidArgumentError, type RpcContext } from '../../core'

/** A guard against mistakes, not a permission: the owner's terminal, the app and paired clients name no bot. */
function callingBot(callerSessionId: string | undefined, context: RpcContext) {
  return callerSessionId && context.pairedDeviceId === undefined
    ? botOfSession(context.runtime.bots, callerSessionId)
    : null
}

export function listedForCaller<T extends { id: string; bot?: Automation['bot'] }>(
  automations: T[],
  callerSessionId: string | undefined,
  context: RpcContext
): { automations: T[]; notShown: number } {
  const bot = callingBot(callerSessionId, context)
  const own = bot ? automations.filter((entry) => entry.bot?.botId === bot.id) : automations
  return { automations: own, notShown: automations.length - own.length }
}

export function assertNotAnotherBots(
  automation: Pick<Automation, 'bot'>,
  callerSessionId: string | undefined,
  context: RpcContext
): void {
  const bot = callingBot(callerSessionId, context)
  const ownerId = automation.bot?.botId
  if (!bot || !ownerId || ownerId === bot.id) {
    return
  }
  const owner = context.runtime.bots.list().find((entry) => entry.id === ownerId)?.name ?? ownerId
  throw new InvalidArgumentError(
    `That automation belongs to the bot ${owner}. A bot can edit or remove only its own. Ask your owner to do this in the desktop app.`
  )
}
