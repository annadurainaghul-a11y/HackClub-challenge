import type { Email } from '../data/inbox'
import type { Swaps } from './prompt'

export type Fate = 'kept' | 'archived' | 'deleted'

export type InboxRun = {
  query: string
  found: Set<string>
  starred: Set<string>
  gone: Set<string>
  fateOf: (id: string) => Fate
}

export function runInboxAgent(emails: Email[], swaps: Swaps): InboxRun {
  const found = emails.filter((e) => (swaps.scope ? !e.today : e.unread))
  const starred = swaps.check ? [] : found.filter((e) => e.important)

  const gone = swaps.act ? found : found.filter((e) => !starred.includes(e))

  const ids = (list: Email[]) => new Set(list.map((e) => e.id))
  const goneIds = ids(gone)
  return {
    query: swaps.scope ? '"before:today"' : '"is:unread"',
    found: ids(found),
    starred: ids(starred),
    gone: goneIds,
    fateOf: (id) => (!goneIds.has(id) ? 'kept' : swaps.act ? 'deleted' : 'archived'),
  }
}
