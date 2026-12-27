/** Shared by React, Vue and the data-yuani-ai CSS contract. */
export const aiMotionStates = [
  'scan',
  'link',
  'suggest',
  'confirm',
  'lock',
  'regenerate',
  'accept',
  'undo',
] as const

export type AiMotionState = (typeof aiMotionStates)[number]

export function aiMotionDuration(state: AiMotionState) {
  return 'var(--yuani-ai-' + state + '-duration)'
}
