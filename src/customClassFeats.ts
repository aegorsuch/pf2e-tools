import type { ContentEntry } from './types'

type CustomFeat = {
  name: string
  level: number
  traits?: string[]
  actions?: string
  prerequisite?: string
  requirements?: string
  trigger?: string
  frequency?: string
  repeatable?: boolean
  description: string
}

const barbarian: CustomFeat[] = [
  { name: 'Menacing Glare', level: 1, traits: ['Rage'], actions: 'Reaction',
    trigger: 'A creature you can see targets you with an attack.',
    description: 'The attacker attempts a Will save against your class DC. On a success, its attack takes a -1 circumstance penalty; on a failure, -2. On a critical failure, it also becomes frightened 1.' },
  { name: 'Bloodsense', level: 2,
    description: 'Through the haze of battle, you feel the weakening heartbeats of wounded prey. Your instincts sharpen at the scent and sound of weakened prey. When you focus your attention, you can pick up the subtle signs of fading vitality.\n\nWhile you are actively Searching, you gain a +1 circumstance bonus to Perception checks and Seek checks involving any creatures that are below half their maximum Hit Points.\n\nIf a creature that is below half HP is within 15 feet of you, you gain a +2 circumstance bonus to Perception checks involving that creature.' },
  { name: 'Reckless Smash', level: 4, traits: ['Rage', 'Attack', 'Flourish'], actions: 'Single Action',
    description: 'Make a Strike with an additional failure effect. The source does not specify that effect; it says the extra dice increase to two at level 10 and three at level 18.' },
  { name: 'Crushing Intimidation', level: 4, traits: ['Rage', 'Attack', 'Flourish'], actions: 'Two Actions',
    description: 'On a critical Strike, the target takes a -2 circumstance penalty to attack rolls until the end of its next turn. On a successful Strike, it takes a -1 circumstance penalty to attacks against you for the same duration.' },
  { name: 'Rooted Rage', level: 6, traits: ['Rage'], prerequisite: 'ligneous instinct', requirements: 'You are touching the ground.',
    description: 'While raging and touching the ground, gain a +1 circumstance bonus to Fortitude or Reflex DC against Reposition, Shove, and Trip, and to saves against forced movement or being knocked prone. This increases to +2 if you have not moved during your turn. Forced movement moves you half the normal distance.' },
  { name: 'Clutch of Rot', level: 6, traits: ['Rage'], prerequisite: 'decay instinct',
    description: 'A successful Grapple while raging deals your rotting rage damage of the same type. A critical success also makes the target sickened 1; its recovery Fortitude save uses your class DC.' },
  { name: 'Feast of Violence', level: 6, traits: ['Rage', 'Auditory', 'Concentrate', 'Visual'], actions: 'Single Action', frequency: 'once per round',
    description: 'Enemies within 15 feet that see or hear you attempt a Will save against your class DC and are immune to this feat until the end of your next turn. On a success, their Strikes against others take a -1 circumstance penalty until your next turn starts; failure gives -2, critical failure gives -3 and requires a Strike against you as their next available action if able. Creatures that do not critically succeed are marked until your next turn starts. If one hits you, gain +1 status to attacks until the end of your next turn; if one critically hits, gain +2 instead.' },
  { name: 'Head Butt', level: 8, traits: ['Rage'], actions: 'Two Actions',
    description: 'Make a head unarmed Strike. On a hit, you are stunned 1 and the target attempts a Fortitude save against your class DC: success stuns it 1, failure stuns it 2, and critical failure stuns it 3.' },
  { name: 'Bloodfury Surge', level: 8, traits: ['Rage'], actions: 'Free Action', frequency: 'once per 10 minutes',
    trigger: 'You take damage while at half your HP or less.',
    description: 'Choose one benefit through the end of your next turn: +10-foot circumstance Speed, +4 circumstance damage, or +1 circumstance attack.' },
  { name: 'Relentless Blood', level: 10, traits: ['Rage'], actions: 'Reaction', frequency: 'once per day',
    trigger: 'You would be reduced to 0 HP but not immediately killed.',
    description: 'Remain at 1 HP and increase wounded by 1. Make an attack against a creature in reach without multiple attack penalty. If it kills the target, do not increase wounded; if it also critically hits, gain temporary HP equal to your level plus Constitution modifier.' },
  { name: 'Spreading Rot', level: 12, traits: ['Rage', 'Aura'], actions: 'Single Action', prerequisite: 'decay instinct',
    description: 'Create a 10-foot aura. At the start of each creature’s turn in it, that creature attempts a Fortitude save: critical success gives immunity for 1 hour; success deals half your decay rage damage; failure deals full damage; critical failure deals double and sickens 1. Sickened cannot fall below 1 in the aura and recovery uses your class DC. A separate single action with rage and concentrate traits ends the aura. It persists through unconsciousness or death.' },
  { name: 'Sproutblood', level: 14, traits: ['Rage', 'Healing'], actions: 'Two Actions', prerequisite: 'ligneous instinct', frequency: 'once per day',
    description: 'Gain regeneration 15 for 1 minute. Fire damage disables the regeneration until the end of your next turn. At level 18, the frequency becomes once per hour.' },
]

const inventor: CustomFeat[] = [
  { name: 'Flashguard', level: 1, traits: ['Modification', 'Unstable'], actions: 'Free Action', prerequisite: 'Shield Block',
    trigger: 'You used Shield Block against an adjacent creature’s attack.',
    description: 'The attacker attempts a Fortitude save against your class DC: success dazzles it until your next turn starts; failure blinds it for that duration; critical failure blinds it for 1 minute.' },
  { name: 'Marked for Efficiency', level: 2, actions: 'Two Actions', requirements: 'You are wielding a melee weapon.',
    description: 'Strike an enemy. On a hit, the first allied attack against it before the end of your next turn gains a +1 status bonus.' },
  { name: 'Protect Me! (Inventor)', level: 2, actions: 'Reaction', prerequisite: 'construct companion',
    trigger: 'An attack would deal physical damage to you while your construct companion is within 10 feet.',
    description: 'Your construct gains temporary HP equal to 3 + your level until your next turn starts. It may Step, ending adjacent to you, and takes the triggering damage instead of you.' },
  { name: 'Reckless Feedback', level: 4, actions: 'Reaction', trigger: 'You fail the flat check for an unstable action.',
    description: 'Gain a +2 status bonus to attack rolls until the end of your next turn.' },
  { name: 'Aegis Drone', level: 4, actions: 'Single Action', prerequisite: 'Shield Block',
    description: 'Give an adjacent ally the benefit of Raise a Shield instead of yourself. You can use Shield Block as a reaction against physical damage that ally takes while protected.' },
  { name: 'Failsafe', level: 6, actions: 'Free Action', frequency: 'once per day',
    trigger: 'You critically fail the flat check for an unstable action.',
    description: 'Until the end of your next turn, use unstable actions despite the malfunction. Any unstable action used before the end of your turn treats its flat check as a failure. With legendary Crafting, the trigger also includes a failed flat check.' },
  { name: 'Elemental Modulation', level: 6, traits: ['Modification'], prerequisite: 'weapon innovation',
    description: 'During daily preparations, choose corrosive, flame, or plasma until your next preparations. A damaged target takes 1d6 persistent acid, fire, or electricity damage respectively, plus an item bonus equal to the weapon’s attack item bonus. On a critical hit, you can replace the normal critical specialization with the chosen elemental effect.' },
  { name: 'Intellectual Failsafe', level: 8, traits: ['Modification'], repeatable: true,
    description: 'Choose an inventor feat or class feature with the unstable trait. When its flat check fails or critically fails, only that action is unavailable until retuning; other unstable actions remain available. Each additional selection must choose a different action.' },
  { name: 'Overcharge Plating', level: 8, traits: ['Unstable'], actions: 'Single Action', prerequisite: 'armor innovation',
    description: 'Gain temporary HP equal to your level plus Intelligence modifier for 1 minute. If they reach 0 before expiration, adjacent creatures are dazzled until your next turn starts.' },
  { name: 'Overloaded Resonance', level: 10, traits: ['Modification', 'Unstable'], actions: 'Two Actions',
    prerequisite: 'armor innovation, construct innovation, or weapon innovation; offensive boost',
    description: 'Creatures in a 5-foot emanation attempt a Fortitude save against your class DC. On failure, apply the selected offensive boost: Chill: clumsy 1 and -10-foot status Speed until your next turn; Ignition: 1d8 persistent fire; Jolt: stunned 1; Momentum: push 5 feet and prone; Saws: 1d6 persistent bleed; Spike: enfeebled 1 until your next turn; Vitriol: 1d4 persistent acid and -1 status AC until your next turn. With a construct innovation, the emanation originates from it and can exclude you.' },
]

export const customClassFeats: ContentEntry[] = [
  ...barbarian.map(feat => ({ feat, className: 'Barbarian', url: 'https://scribe.pf2.tools/v/z8VpxV95-barbarian' })),
  ...inventor.map(feat => ({ feat, className: 'Inventor', url: 'https://scribe.pf2.tools/v/cSQ0wtQP-inventor' })),
].map(({ feat, className, url }) => ({
  id: `homebrew:${className.toLowerCase()}-${feat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`,
  name: feat.name, level: feat.level, traits: [className, ...feat.traits ?? []],
  description: [
    feat.prerequisite && `Prerequisites ${feat.prerequisite}`,
    feat.requirements && `Requirements ${feat.requirements}`,
    feat.frequency && `Frequency ${feat.frequency}`,
    feat.trigger && `Trigger ${feat.trigger}`,
    feat.description,
  ].filter(Boolean).join('\n\n'),
  systems: ['pf2e'], kind: 'feat', source: 'homebrew', effects: [], updatedAt: 1,
  data: { class: className, url, sourceBook: 'Homebrew',
    ...(feat.actions ? { actions: feat.actions } : {}), ...(feat.prerequisite ? { prerequisite: feat.prerequisite } : {}),
    ...(feat.requirements ? { requirements: feat.requirements } : {}), ...(feat.trigger ? { trigger: feat.trigger } : {}),
    ...(feat.frequency ? { frequency: feat.frequency } : {}), ...(feat.repeatable ? { repeatable: true } : {}) },
}))
