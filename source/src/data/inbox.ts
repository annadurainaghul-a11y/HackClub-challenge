export type Email = {
  id: string
  from: string
  subject: string
  unread: boolean
  today: boolean
  important: boolean
  hero?: boolean
}

export const inbox: Email[] = [
  {
    id: 'scholarship',
    from: 'Scholarship Office',
    subject: 'ACTION REQUIRED: Accept your $15,000 Scholarship Offer by 5:00 PM Friday.',
    unread: true,
    today: false,
    important: true,
    hero: true,
  },
  { id: 'hoodies', from: 'Hoodie Barn', subject: 'LAST CHANCE (for real this time)', unread: true, today: false, important: false },
  { id: 'rec', from: 'Mr. Okafor', subject: 'Your rec letter. Save this!', unread: false, today: false, important: true },
  { id: 'prom', from: 'Prom Committee', subject: 'Theme vote, round 4', unread: true, today: true, important: false },
  { id: 'grandma', from: 'Grandma', subject: 'me and the dog (photo)', unread: false, today: false, important: false },
  { id: 'college', from: 'A College', subject: 'Dear [FIRST_NAME], you belong here', unread: true, today: false, important: false },
  { id: 'slides', from: 'Group project', subject: 'who is doing slide 3', unread: false, today: true, important: false },
]
