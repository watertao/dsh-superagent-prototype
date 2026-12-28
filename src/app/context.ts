/** Built-in prompt sections, role policies, and transcript projections for orchestrator and worker Sessions. */
import { bundledSkills, promptFile } from './skill-files.ts'
export { textPage } from './cards.ts'

/** Built-in host-delivery and tool-usage rules shared by all Sessions; a team may override them (`builtInParts`). */
export const sharedPrompt = promptFile('shared')
export const masterPrompt = promptFile('orchestrator')
export const workerPrompt = promptFile('worker')
/** Built-in policy sections referenced by role prompts; a team may override them. */
export const guides: Readonly<Record<string, string>> = Object.fromEntries(['subscriptions', 'replies', 'dispatch', 'work']
  .map(name => [name, promptFile(name)]))
/** Bundled Source skills registered by dsh-superagent; a team may override their text. */
export const sourceSkills: Readonly<Record<'feishu' | 'github', string>> = { feishu: bundledSkills.feishu.content, github: bundledSkills.github.content }
export const cliNotes = promptFile('cli')
/** Default text for the team-editable prompt sections (communication, ticket scope, and PR delivery). */
export const teamDefaults = {
  communication: promptFile('team/communication'), scope: promptFile('team/scope'), delivery: promptFile('team/delivery'),
}

export const mainAdmissionPolicy = promptFile('admission')

const handoff = { shared: promptFile('handoff'), orchestrator: promptFile('handoff-orchestrator'), worker: promptFile('handoff-worker') }
export const handoffPolicy = (role: 'orchestrator' | 'worker'): string => `${handoff.shared}\n${handoff[role]}`

export const autoMergeThreshold = (lines: number): string => `it changes fewer than ${lines} lines (additions plus deletions);`

/** The fields one durable event contributes to a transcript, in either the Session event union or the history wire form. */
export interface TranscriptEvent {
  readonly type: string
  readonly data: unknown
}

/** One rendered message block; other block kinds degrade to their tag. */
interface TranscriptBlock {
  readonly type: string
  readonly text?: string
}

/** Read one JSON object, or undefined for every other value. */
function recordOf(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined
}

/** Whether a value is a message block the transcript can render. */
function isTranscriptBlock(value: unknown): value is TranscriptBlock {
  const block = recordOf(value)
  return block !== undefined && typeof block.type === 'string'
}

/**
 * Retains message content while omitting streamed chunks, usage accounting, and reasoning blocks.
 * @param event - committed event, in the Session union or the history API's wire form.
 * @returns the message-bearing transcript entry, or undefined for every other event.
 */
export function transcriptEntry(event: TranscriptEvent) {
  if (event.type !== 'user/message' && event.type !== 'tool/result' && event.type !== 'assistant/message') return undefined
  const data = recordOf(event.data)
  const message = event.type === 'user/message' ? data : recordOf(data?.message)
  if (message === undefined || typeof message.role !== 'string' || !Array.isArray(message.content)) return undefined
  const content = message.content.filter(isTranscriptBlock).filter(block => block.type !== 'reasoning')
  return { type: event.type, message: { role: message.role, content } }
}
