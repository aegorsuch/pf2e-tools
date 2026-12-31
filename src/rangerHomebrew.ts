import type { ContentEntry } from './types'

type RangerFeat = {
  id: string
  name: string
  level: number
  description: string
  traits?: string[]
  data?: ContentEntry['data']
}

const actionCosts: Record<string, string> = Object.fromEntries([
  ...['Frostbound Resolve', 'Icebound Quarry', 'Relentless Hunter'].map(name => [name, 'Free Action']),
  ...['Protect Me!', 'Victorious Momentum', 'Coordinated Volley', 'Intercepting Strike'].map(name => [name, 'Reaction']),
  ...['Terrain Tactician', 'Expose the Hidden', 'Shifting Pursuit', 'Felling Strike',
    'Quarry without Limit', 'Apex Instinct'].map(name => [name, 'Single Action']),
  ...['Dread Mark', 'Cross-Range Rhythm', 'Thrown Pursuit', 'Toppling Execution',
    "Companion's Follow-Through", 'Press or Withdraw', 'Skyfall Strike', 'Anatomical Exploit',
    'Bloodtrail Assault', 'Shrink Companion', 'Shardburst', 'Echo Strike', 'Verdant Bulwark'].map(name => [name, 'Two Actions']),
  ['Sweeping Pursuit', 'Three Actions'],
])

const feats: RangerFeat[] = [
  { id: 'patch-and-set', name: 'Patch and Set', level: 1,
    description: "Requirements You have a Hunter's Edge and are trained in Survival.\n\nYou gain the Battle Medicine skill feat, except you use Survival instead of Medicine for all of its checks and requirements. When you use Battle Medicine on yourself in this way, you regain additional Hit Points equal to twice your level.",
    data: { requirements: "You have a Hunter's Edge and are trained in Survival." } },
  { id: 'frostbound-resolve', name: 'Frostbound Resolve', level: 1,
    description: "Frequency once per hour\n\nTrigger You designate a creature as your Hunted Prey.\n\nYou harden your resolve as the hunt begins. You gain temporary Hit Points equal to your level.",
    data: { frequency: 'once per hour', trigger: 'You designate a creature as your Hunted Prey.' } },
  { id: 'dread-mark', name: 'Dread Mark', level: 1, traits: ['Flourish'],
    description: 'Designate a creature you can see as your Hunted Prey, then make a Strike against it. If the Strike hits, the target becomes frightened 1, or frightened 2 on a critical hit.' },
  { id: 'protect-me', name: 'Protect Me!', level: 2,
    description: "Prerequisites animal companion\n\nTrigger You would take physical damage (bludgeoning, piercing, or slashing) from an attack, and your animal companion is within 10 feet of you.\n\nYou call out for your companion's protection. Your animal companion gains temporary Hit Points equal to 3 + your level until the start of your next turn. Your animal companion can Step, but it must end its movement adjacent to you. Your animal companion takes the damage instead of you.",
    data: { prerequisite: 'animal companion', trigger: 'You would take physical damage (bludgeoning, piercing, or slashing) from an attack, and your animal companion is within 10 feet of you.' } },
  { id: 'cross-range-rhythm', name: 'Cross-Range Rhythm', level: 2, traits: ['Flourish'],
    description: 'Make two Strikes against your Hunted Prey. If you hit your Hunted Prey with a melee attack, you gain a +2 status bonus to the damage roll of the next ranged attack you make against that enemy before the end of your next turn. If you hit your Hunted Prey with a ranged attack, you gain a +2 status bonus to the damage roll of the next melee attack you make against that enemy before the end of your next turn.\n\nThis bonus increases to +3 when you gain Weapon Specialization and to +4 when you gain Greater Weapon Specialization.' },
  { id: 'icebound-quarry', name: 'Icebound Quarry', level: 2,
    description: "Trigger You designate a creature as your Hunted Prey.\n\nYour prey is seized by supernatural frost. Until the end of your next turn, the target can't Step. After this effect ends, the target is temporarily immune to Icebound Quarry for 1 minute.",
    data: { trigger: 'You designate a creature as your Hunted Prey.' } },
  { id: 'wilderness-aptitude', name: 'Wilderness Aptitude', level: 4,
    description: 'Prerequisites Favored Terrain, expert in Survival\n\nIf you spend 10 minutes analyzing your favored terrain, you can use Survival instead of Athletics to Climb, High Jump, Long Jump, and Swim while within that terrain. You can also use Survival to Aid your allies on these checks, but only while you and the ally are within your favored terrain.',
    data: { prerequisite: 'Favored Terrain; expert in Survival' } },
  { id: 'terrain-tactician', name: 'Terrain Tactician', level: 4,
    description: 'Prerequisites expert in Survival\n\nFrequency once per hour\n\nYou attempt to Trip, Grapple, Shove, or Reposition your Hunted Prey, using a Survival check in place of the required Athletics check.',
    data: { prerequisite: 'expert in Survival', frequency: 'once per hour' } },
  { id: 'expose-the-hidden', name: 'Expose the Hidden', level: 4,
    description: 'Requirements A creature is undetected by one or more of your allies but is observed by you.\n\nYou Point Out the enemy and make a Strike against it.',
    data: { requirements: 'A creature is undetected by one or more of your allies but is observed by you.' } },
  { id: 'shifting-pursuit', name: 'Shifting Pursuit', level: 4,
    description: 'Stride, then designate a creature you can see as your Hunted Prey.' },
  { id: 'relentless-quarry', name: 'Relentless Hunter', level: 6,
    description: 'Trigger Your Hunted Prey gains the dying or unconscious condition.\n\nAs your prey falls, you immediately focus on another target. You designate a different creature you can see as your Hunted Prey.',
    data: { trigger: 'Your Hunted Prey gains the dying or unconscious condition.' } },
  { id: 'thrown-pursuit', name: 'Thrown Pursuit', level: 6,
    description: "Requirements You're wielding two weapons, one of which is a thrown weapon. Your Hunted Prey is within the thrown weapon's first range increment.\n\nMake a ranged Strike with your thrown weapon against your Hunted Prey. If this Strike hits, your Hunted Prey is off-guard until the end of your turn. Then Stride. At the end of your movement, if you're adjacent to your Hunted Prey, make a melee Strike with your other weapon against the same target. Both Strikes count toward your multiple attack penalty, but the penalty doesn't increase until after you've made both attacks.",
    data: { requirements: "You're wielding two weapons, one of which is a thrown weapon. Your Hunted Prey is within the thrown weapon's first range increment." } },
  { id: 'victorious-momentum', name: 'Victorious Momentum', level: 6,
    description: 'Frequency once per hour\n\nTrigger Your ranged Strike reduces your Hunted Prey to 0 Hit Points.\n\nYou gain temporary Hit Points equal to your level and the quickened condition until the end of your next turn. The additional action granted by quickened can be used only to Stride or Strike.',
    data: { frequency: 'once per hour', trigger: 'Your ranged Strike reduces your Hunted Prey to 0 Hit Points.' } },
  { id: 'toppling-execution', name: 'Toppling Execution', level: 6, traits: ['Flourish'],
    description: "Requirements You're wielding a weapon in each hand, and the target is your Hunted Prey.\n\nAttempt to Trip your Hunted Prey. You don't need a free hand to Trip in this way. If you succeed, make a melee Strike against that creature. Your multiple attack penalty doesn't increase until after you've resolved both the Trip and the Strike.",
    data: { requirements: "You're wielding a weapon in each hand, and the target is your Hunted Prey." } },
  { id: 'companions-follow-through', name: "Companion's Follow-Through", level: 8,
    description: 'Prerequisites animal companion\n\nRequirements Your animal companion is adjacent to the target.\n\nMake a Strike against the target. If it hits, your animal companion deals one damage die to the target, using the highest damage die among its unarmed attacks.\n\nSpecial If your animal companion has a specialization, it deals two damage dice instead.',
    data: { prerequisite: 'animal companion', requirements: 'Your animal companion is adjacent to the target.' } },
  { id: 'press-or-withdraw', name: 'Press or Withdraw', level: 8,
    description: "Make a melee Strike. If it hits, you can Shove the target. This Shove uses the same multiple attack penalty as the Strike and doesn't count toward your multiple attack penalty, but you must Stride after the pushed creature. If the Strike misses, you can Step up to three times, each of which must take you farther from the target. You can Hide if, after the Steps, you have cover or concealment from the target." },
  { id: 'felling-arrow', name: 'Felling Strike', level: 8, traits: ['Flourish'],
    description: "Make a ranged Strike. If it hits and deals damage to a flying target, the target falls up to 120 feet but takes no damage from the fall. The creature can't Fly, Leap, levitate, or otherwise leave the ground until the end of your next turn." },
  { id: 'patient-ambusher', name: 'Patient Ambusher', level: 8,
    description: 'Prerequisites master in Survival\n\nWhen you Ready a Strike against your Hunted Prey, doing so requires only 1 action instead of 2 actions.',
    data: { prerequisite: 'master in Survival' } },
  { id: 'opening-sprint', name: 'Opening Sprint', level: 10,
    description: 'You gain a +5-foot status bonus to your Speed. During the first round of an encounter, this bonus is doubled.' },
  { id: 'skyfall-arrow', name: 'Skyfall Strike', level: 10, traits: ['Flourish'],
    description: 'Make a ranged Strike. If the Strike deals damage, the target must succeed at a Reflex save against your class DC or fall prone.' },
  { id: 'sweeping-pursuit', name: 'Sweeping Pursuit', level: 12,
    description: "Requirements You are wielding two weapons.\n\nYou Shove all adjacent creatures except your Hunted Prey, then make a Strike against your Hunted Prey with your second weapon. You don't need a free hand to Shove in this way. Each Shove and the Strike count toward your multiple attack penalty, but the penalty doesn't increase until after you've attempted all the Shoves and the Strike.",
    data: { requirements: 'You are wielding two weapons.' } },
  { id: 'coordinated-volley', name: 'Coordinated Volley', level: 12,
    description: "Requirements You're wielding a ranged weapon with reload 0, or you're wielding a loaded ranged weapon, and your Hunted Prey is within your weapon's first range increment.\n\nTrigger An ally damages your Hunted Prey with a ranged Strike.\n\nYou immediately make a ranged Strike against your Hunted Prey.",
    data: { requirements: "You're wielding a ranged weapon with reload 0, or you're wielding a loaded ranged weapon, and your Hunted Prey is within your weapon's first range increment.", trigger: 'An ally damages your Hunted Prey with a ranged Strike.' } },
  { id: 'anatomical-exploit', name: 'Anatomical Exploit', level: 12,
    description: 'Requirements The target is your Hunted Prey.\n\nMake a Strike against your Hunted Prey. If the Strike hits, choose bludgeoning, piercing, or slashing damage. Until the start of your next turn, your Hunted Prey gains weakness to the chosen damage type equal to half your level. After this effect ends, the target is temporarily immune to Anatomical Exploit for 24 hours.',
    data: { requirements: 'The target is your Hunted Prey.' } },
  { id: 'intercepting-shot', name: 'Intercepting Strike', level: 12,
    description: "Requirements You're wielding a ranged weapon with reload 0, or you're wielding a loaded ranged weapon, and your Hunted Prey is within your weapon's first range increment.\n\nTrigger Your Hunted Prey makes a ranged attack against one of your allies.\n\nYou make a ranged Strike against your Hunted Prey. If the Strike hits, you block 8 damage from the triggering attack. If your Strike is a critical hit, double the amount of damage blocked. The amount of damage blocked increases by 2 at 14th level and every 2 levels thereafter.",
    data: { requirements: "You're wielding a ranged weapon with reload 0, or you're wielding a loaded ranged weapon, and your Hunted Prey is within your weapon's first range increment.", trigger: 'Your Hunted Prey makes a ranged attack against one of your allies.' } },
  { id: 'isolated-quarry', name: 'Isolated Quarry', level: 14,
    description: 'When you use Hunt Prey, you gain a +1 status bonus to attack rolls against your Hunted Prey before the end of your next turn. If no other creatures are adjacent to it, the status bonus increases to +2. After this effect ends, the target is temporarily immune to Isolated Quarry for 24 hours.' },
  { id: 'bloodtrail-assault', name: 'Bloodtrail Assault', level: 14,
    description: "Make a Strike against a creature, then Stride. This Stride doesn't trigger reactions. If you end this Stride in a different space adjacent to the same creature, make another Strike against it. If both Strikes succeed, the creature is off-guard until the start of your next turn and takes 2 persistent bleed damage for each weapon damage die of the second Strike. Each attack counts toward your multiple attack penalty, but the penalty doesn't increase until you've made both attacks." },
]

export const rangerHomebrewFeats: ContentEntry[] = feats.map(({ id, name, level, traits = [], description, data = {} }) => ({
  id: `homebrew:${id}`, name, level, traits: ['Ranger', ...traits], description,
  systems: ['pf2e'], kind: 'feat', source: 'homebrew',
  data: { class: 'Ranger', ...data, ...(actionCosts[name] ? { actions: actionCosts[name] } : {}) }, effects: [], updatedAt: 1,
}))

const spells: Pick<ContentEntry, 'id' | 'name' | 'level' | 'traits' | 'description' | 'data'>[] = [
  {
    id: 'homebrew:shardburst', name: 'Shardburst', level: 1,
    traits: ['Uncommon', 'Cold', 'Focus', 'Manipulate', 'Ranger'],
    description: "**Range** 30 feet\n**Targets** 1 creature\n\nMake a spell attack roll against the target's AC.\n\n**Success** The target takes 1d10 piercing damage.\n\nHit or miss, the shard explodes. The target and each creature adjacent to it take 2 cold damage with a basic Reflex save.\n\n**Heightened (+1)** Increase the piercing damage by 1d10 and the cold damage from the explosion by 2.",
    data: { warden_spell_tier: 'Initiate', range: 30, range_text: '30 feet', target: '1 creature', sourceBook: 'Homebrew' },
  },
  {
    id: 'homebrew:echo-strike', name: 'Echo Strike', level: 2,
    traits: ['Uncommon', 'Focus', 'Manipulate', 'Sonic', 'Ranger'],
    description: "**Requirements** You're wielding a loaded ranged weapon or a ranged weapon with reload 0.\n**Range** your weapon's range\n**Targets** 1 creature\n\nYou infuse a projectile with resonating primal energy before firing it. Make a ranged Strike against the target.\n\nIf the Strike hits, it deals its normal damage, and the target takes 4d6 sonic damage with a basic Fortitude save against your spell DC.\n\nHit or miss, the projectile erupts in a deafening echo. Each creature other than the target within a 10-foot emanation centered on the target takes 4 sonic damage with a basic Fortitude save.\n\n**Heightened (+1)** Increase the additional sonic damage on the Strike by 1d6, and the sonic damage from the explosion by 2.",
    data: { warden_spell_tier: 'Advanced', range_text: "your weapon's range", target: '1 creature', sourceBook: 'Homebrew' },
  },
  {
    id: 'homebrew:shrink-companion', name: 'Shrink Companion', level: 2,
    traits: ['Uncommon', 'Focus', 'Manipulate', 'Polymorph', 'Ranger'],
    description: '**Range** 30 feet\n**Targets** your animal companion\n**Duration** 1 minute\n\nYour animal companion shrinks, becoming Small. Its equipment shrinks with it. This spell has no effect on a companion that is already Small or smaller.',
    data: { warden_spell_tier: 'Advanced', range: 30, range_text: '30 feet', target: 'your animal companion', duration: '1 minute', sourceBook: 'Homebrew' },
  },
  {
    id: 'homebrew:verdant-bulwark', name: 'Verdant Bulwark', level: 3,
    traits: ['Uncommon', 'Focus', 'Manipulate', 'Plant', 'Ranger'],
    description: '**Area** 10-foot emanation centered on you\n**Duration** sustained up to 1 minute\n\nYou and your allies within the emanation gain resistance 5 to all physical damage. A creature gains this resistance only while it remains within the emanation.\n\n**Heightened (5th)** The resistance increases to 10.\n\n**Heightened (7th)** The resistance increases to 15.',
    data: { warden_spell_tier: 'Master', area: '10-foot emanation centered on you', duration: 'sustained up to 1 minute', sourceBook: 'Homebrew' },
  },
  {
    id: 'homebrew:quarry-without-limit', name: 'Quarry without Limit', level: 5,
    traits: ['Uncommon', 'Focus', 'Ranger'],
    description: '**Area** 30-foot emanation\n**Duration** until the end of your next turn\n\nEach enemy in the emanation becomes your Hunted Prey for the duration. You gain the benefits of Hunt Prey against each creature simultaneously, ignoring the normal limit. When the duration ends, these creatures cease to be your Hunted Prey unless you designate them again normally.',
    data: { warden_spell_tier: 'Peerless', area: '30-foot emanation', duration: 'until the end of your next turn', sourceBook: 'Homebrew' },
  },
  {
    id: 'homebrew:apex-instinct', name: 'Apex Instinct', level: 5,
    traits: ['Uncommon', 'Focus', 'Manipulate', 'Ranger'],
    description: '**Range** 30 feet\n**Targets** your animal companion\n**Duration** until the start of your next turn\n\nUntil the start of your next turn, the next Strike your animal companion makes rolls the attack roll twice and uses the higher result. After benefiting from this spell, your animal companion is temporarily immune to Apex Instinct for 10 minutes.',
    data: { warden_spell_tier: 'Peerless', duration: 'until the start of your next turn', range: 30, range_text: '30 feet', target: 'your animal companion', sourceBook: 'Homebrew' },
  },
]

export const rangerHomebrewSpells: ContentEntry[] = spells.map(spell => ({
  ...spell, data: { ...spell.data, actions: actionCosts[spell.name] },
  systems: ['pf2e'], kind: 'spell', source: 'homebrew', effects: [], updatedAt: 1,
}))
