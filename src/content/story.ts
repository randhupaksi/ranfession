import { z } from 'zod'

// Personalize this file. IDs must be unique; chapter counts and order are automatic.
const base = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  heading: z.string().trim().min(1),
  emphasis: z.string().optional(),
  continueLabel: z.string().trim().min(1).optional(),
  revealLabel: z.string().trim().min(1).optional(),
  marginalia: z.string().optional(),
  notes: z.array(z.object({ title: z.string(), body: z.string() })).optional(),
})
export const sceneSchema = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('invitation'), body: z.string().min(1) }),
  base.extend({
    type: z.literal('narrative'),
    layout: z.enum([
      'editorial',
      'fragments',
      'quotation',
      'realization',
      'quiet',
      'keepsakes',
      'letter',
      'horizon',
    ]),
    fragments: z.array(z.string().trim().min(1)).min(1),
  }),
  base.extend({
    type: z.literal('confession'),
    introduction: z.string().min(1),
    confession: z.string().trim().min(1),
    supporting: z.string().min(1),
  }),
  base.extend({ type: z.literal('closing'), body: z.string().min(1) }),
])
export type Scene = z.infer<typeof sceneSchema>

export const storyConfig = {
  title: 'Ranfession | A few honest words',
  recipientName: '',
  senderName: '',
  dedication: 'Written for one person. Read in your own time.',
  visuals: { orbitalAccent: false, grain: true },
  bouquet: {
    label: 'One more thing, before you go',
    heading: 'If words were flowers,',
    emphasis: 'these would be yours.',
    note: 'A little garden, left here for you.',
    invitation: 'There is something growing for you',
    replay: 'Let them bloom again',
  },
  labels: {
    begin: 'Begin',
    reveal: 'Reveal',
    continue: 'Continue',
    back: 'Back',
    replay: 'Read again',
  },
  scenes: [
    {
      id: 'invitation',
      type: 'invitation',
      label: 'A letter, left open',
      heading: 'For the person',
      emphasis: 'on my mind.',
      body: 'I made a place for the words I want to say to you.\nCome in. Take your time.',
    },
    {
      id: 'beginning',
      type: 'narrative',
      layout: 'editorial',
      label: 'Dear you',
      heading: 'Let me start',
      emphasis: 'here.',
      fragments: [
        'I could have put all of this in a message. But I wanted to give these words a little room, and give you the time to read them in your own way.',
        'You don’t have to find the right thing to say while you’re here. For now, this is simply a letter from me to you.',
      ],
      marginalia: 'Read at your own pace.',
    },
    {
      id: 'little-things',
      type: 'narrative',
      layout: 'keepsakes',
      label: 'What matters to me',
      heading: 'The parts that',
      emphasis: 'never need a spotlight.',
      fragments: [
        'There is more to knowing someone than knowing their favourite things. These are the parts I want to keep paying attention to.',
      ],
      notes: [
        {
          title: 'The way you see things',
          body: 'What makes you curious. What you notice first. The thoughts you almost keep to yourself.',
        },
        {
          title: 'The way you care',
          body: 'What you make time for. What you protect. The people and things that matter to you.',
        },
        {
          title: 'The person you are becoming',
          body: 'The things you’re learning, the things you’re changing your mind about, and the dreams you’re still making room for.',
        },
      ],
    },
    {
      id: 'moments',
      type: 'narrative',
      layout: 'quotation',
      label: 'In the margin',
      heading: 'I want to know',
      emphasis: 'your version of the world.',
      fragments: [
        'Not just how your day went. What made you laugh. What stayed with you on the way home. What you wish someone had asked.',
      ],
      marginalia: 'There is so much of you I have yet to meet.',
    },
    {
      id: 'realization',
      type: 'narrative',
      layout: 'realization',
      label: 'A change of tense',
      heading: 'Over time,',
      emphasis: 'something quietly changed.',
      fragments: [
        'There’s a difference between finding someone interesting and wanting to make room for them in your life.',
        'I’m beginning to understand that difference. I want to listen for longer. Ask better questions. Learn who you are beyond the first impression.',
      ],
    },
    {
      id: 'ordinary-days',
      type: 'narrative',
      layout: 'horizon',
      label: 'A possibility',
      heading: 'An ordinary day.',
      emphasis: 'With room for two.',
      fragments: ['If you ever felt the same, I’d like to begin with something simple.'],
      notes: [
        {
          title: 'A walk without a plan',
          body: 'A turn we haven’t taken before. Enough time to stop when something catches your eye.',
        },
        {
          title: 'A table by the window',
          body: 'Something warm to drink. A conversation with no need to hurry to the next thing.',
        },
        {
          title: 'A day with nothing to prove',
          body: 'Room for laughter, pauses, and the comfort of being ourselves.',
        },
      ],
      marginalia: 'A possibility, never a promise made on your behalf.',
    },
    {
      id: 'whole-person',
      type: 'narrative',
      layout: 'letter',
      label: 'A page worth keeping',
      heading: 'You can arrive',
      emphasis: 'as yourself.',
      fragments: [
        'You don’t have to be endlessly cheerful or always know what to say. I want there to be room for the quieter days, too.',
        'And I know a letter can only say so much. Care is something we show in the way we listen, the time we make, and the boundaries we respect.',
        'That is the kind of care I would want to bring.',
      ],
    },
    {
      id: 'unsaid',
      type: 'narrative',
      layout: 'quiet',
      label: 'Before the last fold',
      heading: 'A breath.',
      emphasis: 'Then the words.',
      fragments: ['You can stay here a moment. The next page will wait.'],
    },
    {
      id: 'confession',
      type: 'confession',
      label: 'For you',
      heading: 'This is where',
      emphasis: 'I stop writing around it.',
      introduction: 'One sentence, in my own voice.',
      confession: 'I like you.',
      supporting: 'And I would like to get to know you with that feeling out in the open.',
    },
    {
      id: 'last-page',
      type: 'closing',
      label: 'With warmth',
      heading: 'The letter ends.',
      emphasis: 'The warmth stays.',
      body: 'Whatever you feel, you don’t owe this letter an answer.\n\nI hope the rest of your day holds something good: a song you want to hear again, a little less rushing, a reason to smile.\n\nThank you for spending this time with me.',
      marginalia: 'Left here, with care.',
    },
  ] satisfies Scene[],
}

// A separate safe fallback remains valid even when the editable story is broken.
const fallbackScenes: Scene[] = [
  {
    id: 'safe-invitation',
    type: 'invitation',
    label: 'A note for you',
    heading: 'A few honest words.',
    body: 'Something small, and sincerely meant.',
  },
  {
    id: 'safe-confession',
    type: 'confession',
    label: 'One last thing',
    heading: 'Something worth saying.',
    introduction: "There's something I want you to know.",
    confession: 'I like you.',
    supporting: 'I just wanted to be honest about how I feel.',
  },
  {
    id: 'safe-closing',
    type: 'closing',
    label: 'The last page',
    heading: 'Thank you for reading.',
    body: 'Whatever you feel, nothing is owed. I just wanted to share this with you.',
  },
]

export function resolveScenes(input: unknown): { scenes: Scene[]; usedFallback: boolean } {
  if (!Array.isArray(input)) return { scenes: fallbackScenes, usedFallback: true }
  const scenes: Scene[] = []
  const ids = new Set<string>()
  for (const candidate of input) {
    const result = sceneSchema.safeParse(candidate)
    if (result.success && !ids.has(result.data.id)) {
      ids.add(result.data.id)
      scenes.push(result.data)
    }
  }
  const invitation = scenes.findIndex(scene => scene.type === 'invitation')
  const confession = scenes.findIndex(scene => scene.type === 'confession')
  const closing = scenes.findIndex(scene => scene.type === 'closing')
  const valid =
    invitation === 0 &&
    confession > invitation &&
    closing === scenes.length - 1 &&
    closing > confession &&
    scenes.filter(scene => scene.type === 'confession').length === 1 &&
    scenes.filter(scene => scene.type === 'invitation').length === 1 &&
    scenes.filter(scene => scene.type === 'closing').length === 1
  return valid
    ? { scenes, usedFallback: scenes.length !== input.length }
    : { scenes: fallbackScenes, usedFallback: true }
}
