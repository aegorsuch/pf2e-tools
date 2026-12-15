import type { ContentEntry } from './types'

const source = 'Range Revamped, Designed by /u/Teridax68.'

const way = (id: string, name: string, skill: string, description: string): ContentEntry => ({
  id: `homebrew:gunslinger-way-${id}`, name: `Way of the ${name}`, kind: 'subclass', systems: ['pf2e'],
  source: 'homebrew', level: 1, traits: ['Gunslinger'], description: `${source}\n\n${description}`,
  data: { class: 'Gunslinger', skill, sourceBook: source },
  effects: [], updatedAt: 1,
})

export const gunslingerHomebrewWays: ContentEntry[] = [
  way('ace', 'Ace', 'Performance',
    "You turn paired guns into an art form, firing them in harmony and putting on an impressive performance.\n\nLevel 1 Way Specialty\n\nYou can Interact to reload two held guns at once without a free hand. When you Strike with a one-handed gun after attacking with another one-handed gun on your turn, calculate your multiple attack penalty as if you had made one fewer attack, to a minimum of zero.\n\nLevel 1 Way Trigger\n\nYou can draw two one-handed guns instead of one."),
  way('balestriere', 'Balestriere', 'Medicine',
    "You wield gun and shield together, protecting allies and providing shelter in battle.\n\nLevel 1 Way Specialty\n\nYou are trained in heavy armor, becoming expert when you gain medium armor expertise and master when you gain medium armor mastery. You gain Shield Block and can use it for an adjacent ally while your shield is raised. While your shield is raised, you are covered with a value equal to its circumstance bonus to AC, and you can use Quick Cover to Raise a Shield instead of Taking Cover. Covered grants a circumstance bonus equal to its value to AC and Reflex saves against effects passing through the cover, and to Stealth against senses obstructed by the cover. While holding a shield and no free-hand weapons in that hand, you can use its straps to free that hand for actions and effects requiring a free hand. You cannot use the shield while the hand is used for something else.\n\nLevel 1 Way Trigger\n\nYou can draw a shield in addition to your gun."),
]

type HomebrewFeat = {
  name: string
  level: number
  description: string
  traits?: string[]
  prerequisite?: string
  requirements?: string
  trigger?: string
  actions?: string
  archetype?: boolean
}

const actionCosts: Record<string, string> = Object.fromEntries([
  ...['Paired Shots', 'Pavise Shot', "Bandit's Diversion", 'Catch!', 'Critical Aim', 'Plant Shield', 'Spring the Trap',
    'Finish The Job', 'Split Focus', 'Grim Swagger', 'Neverending Fusillade'].map(name => [name, 'Single Action']),
  ...['Locate Weak Spot', 'Point Blank Execution', 'Coin Trick', 'Rebounding Toss', 'Vital Shot', 'Firing Squad',
    'Phase Bullet', 'Break Them Down', 'Dispelling Bullet', 'Siegebreaker', 'Black Powder Embodiment'].map(name => [name, 'Two Actions']),
  ...['Crowd Control', 'Bullet Storm', 'Deadly Wake'].map(name => [name, 'Three Actions']),
  ['Rain Lead', 'Two Actions or Three Actions'], ['Bullet Time', 'Free Action'], ['Recall Ammunition', 'Reaction'],
])

const spellshotFeats = new Set(['Recall Ammunition', 'Phase Bullet'])

const flavor: Record<string, string> = {
  "Bandit's Diversion": 'A quick distraction leaves your opponent vulnerable to your next move.',
  'Guns At Dawn': 'Your sense of time and readiness make you a formidable duelist.',
  'Locate Weak Spot': "You look for a gap in your opponent's defenses before firing.",
  'Cover Buster': 'Your powerful shots tear through obstacles.',
  'Critical Aim': 'You carefully line up a devastating shot.',
  'Dive For Cover': 'You throw yourself behind cover as danger approaches.',
  'Pistol Whip': 'You turn your gun into a close-quarters weapon.',
  'Point Blank Execution': 'You take advantage of a nearby enemy left exposed.',
  'Gun Boots': 'You adapt your footwear to carry extra guns.',
  'Plant Shield': 'You set your shield in place to shelter yourself and your allies.',
  'Spring the Trap': 'You prepare your combination weapon for a sudden follow-up.',
  'Coin Trick': 'You bewilder an enemy by shooting a coin out of the air.',
  'Extradimensional Arsenal': 'You keep your guns within reach across extradimensional space.',
  'Rain Lead': 'You attack from above while launching yourself through the air.',
  'Bullet Time': 'You react with astonishing speed when your turn begins.',
  'Crowd Control': 'You use your gun to force back nearby enemies.',
  'Finish The Job': 'A missed attack creates an opening for another weapon.',
  'Rebounding Toss': 'You combine a thrown weapon with a carefully timed shot.',
  'Vital Shot': "You aim for a vulnerable point in your target's defenses.",
  'Firing Squad': 'Your shield gives an ally an opening to fire alongside you.',
  'Split Focus': 'You aim your guns at separate targets at once.',
  'Break Them Down': 'A coordinated pair of attacks leaves your enemy reeling.',
  'Bullet Storm': 'You unleash a storm of shots against nearby enemies.',
  'Deadly Wake': 'You move across the battlefield while striking multiple foes.',
  'Dispelling Bullet': 'Your shot disrupts magic affecting its target.',
  'Grim Swagger': 'Your imposing presence strikes fear into everyone around you.',
  'Siegebreaker': 'You drive forward with a powerful close-range shot.',
  'Black Powder Embodiment': 'You use your shot as a path through space.',
  'Master of Flourishes': 'You weave multiple practiced maneuvers into a single turn.',
  'Neverending Fusillade': 'You maintain a relentless stream of fire.',
}

const feat = ({ name, level, description, traits = [], prerequisite, requirements, trigger, actions, archetype }: HomebrewFeat): ContentEntry => ({
  id: `homebrew:gunslinger-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}${archetype ? '-archetype' : ''}`,
  name, level, description: [prerequisite && `Prerequisites ${prerequisite}`, requirements && `Requirements ${requirements}`,
    trigger && `Trigger ${trigger}`, [flavor[name], description].filter(Boolean).join(' '), source].filter(Boolean).join('\n\n'),
  kind: 'feat', systems: ['pf2e'], source: 'homebrew',
  traits: spellshotFeats.has(name) ? ['Archetype', 'Gunslinger', ...traits] : [archetype ? 'Archetype' : 'Gunslinger', ...traits],
  data: { sourceBook: source, ...(spellshotFeats.has(name) ? { archetype: 'Spellshot' } : archetype ? { archetype: 'Gunslinger' } : { class: 'Gunslinger' }),
    ...(prerequisite ? { prerequisite } : {}), ...(requirements ? { requirements } : {}),
    ...(trigger ? { trigger } : {}), ...(actions || actionCosts[name] ? { actions: actions ?? actionCosts[name] } : {}) },
  effects: [], updatedAt: 1,
})

const feats: HomebrewFeat[] = [
  { name: 'Paired Shots', level: 1, traits: ['Flourish', 'Salvo'],
    description: 'Make two gun Strikes against the same target, applying your multiple attack penalty to each Strike normally.' },
  { name: 'Defiant Dive', level: 6, actions: 'Reaction',
    trigger: "An enemy flanks you while you're already flanked.",
    description: "You Leap out of the way and dare your opponents to make a move. If an enemy flanking you uses a reaction triggered by your Leap, you can make a gun Strike against that enemy. On a critical success, the enemy's reaction is disrupted. You can Strike in this way more than once, but can Strike each enemy only once with this reaction." },
  { name: 'Pavise Shot', level: 1, traits: ['Flourish'],
    description: 'You make your own cover as you shoot from behind your shield. You Raise a Shield, then Strike with a gun.' },
  { name: "Shootist's Interception", level: 6, actions: 'Reaction',
    trigger: "You're wielding a loaded gun, and an enemy targets you or an ally with a melee Strike.",
    description: "You fire your gun and attempt to disrupt the triggering enemy's attack. Make an attack roll with your weapon against the triggering enemy's Reflex DC.\n\nCritical Success: The triggering Strike is disrupted.\nSuccess: The enemy takes a -2 circumstance penalty to the triggering Strike's attack roll." },
  { name: "Bandit's Diversion", level: 1, prerequisite: 'Pickpocket', requirements: 'You have a hand free.',
    description: "Attempt a Thievery check against the Perception DC of a creature in your reach. If you're a master in Thievery, you can use this as a two-action activity and Steal one of its items on a success, without the normal penalty for Stealing in combat or from a creature on guard.\n\nCritical Success: Until the start of your next turn, your move actions and Strikes are evasive to the target, and the target is off-guard.\nSuccess: As critical success, but the target isn't off-guard." },
  { name: 'Catch!', level: 1, traits: ['Manipulate'],
    description: "You toss a helpful item that could be of use to an ally. You can Interact to draw an item, then attempt a DC 15 Athletics check to throw the item. The DC increases by 5 for every 1 Bulk the item has greater than 1 Bulk.\n\nSuccess: Throw the item up to your check result rounded down to the nearest 5 feet. An ally whose space it enters can use a manipulate reaction to catch it in a free hand.\nFailure: As success, but the distance is 10 feet.\nCritical Failure: Release the item instead." },
  { name: 'Guns At Dawn', level: 1,
    description: 'You know exactly what time it is, down to the second, and gain Incredible Initiative. You gain a +4 circumstance bonus to initiative rolls made as part of a duel.' },
  { name: 'Locate Weak Spot', level: 1,
    description: "Attempt to Recall Knowledge about the target's damage immunities, resistances, weaknesses, or other vulnerabilities, then make a ranged gun Strike. In addition to the normal Recall Knowledge results:\n\nCritical Success: Your Strike ignores an amount of one resistance equal to your level.\nSuccess: Your Strike ignores an amount of one resistance equal to half your level (minimum 1)." },
  { name: 'Cover Buster', level: 2,
    description: 'Any overwhelming guns you wield gain the razing trait. If one already has razing, increase its additional damage against objects to your level, or double your level on a critical hit.' },
  { name: 'Critical Aim', level: 2, traits: ['Flourish'],
    description: 'Make a ranged Strike with an overwhelming or precise gun, granting it the benefits of both Aimed Shot and Critical Opening.' },
  { name: 'Dive For Cover', level: 2, prerequisite: 'Hit the Dirt!; Quick Cover',
    description: 'When you use Hit the Dirt!, you can Take Cover immediately after landing as part of the reaction. If the cover provides more than a +2 circumstance bonus to AC against the triggering attack, use that bonus instead.' },
  { name: 'Pistol Whip', level: 4,
    description: "You can make a stock attack with your guns: a simple melee weapon in the brawling group with shove, dealing 1d4 bludgeoning damage (1d6 for a two-handed gun). It benefits from the gun's fundamental runes and applicable property runes. When you gain gun critical specialization effects, you also gain your stock attack's critical specialization effect." },
  { name: 'Point Blank Execution', level: 4, traits: ['Fortune'],
    description: "Make a ranged gun Strike against an adjacent enemy that's off-guard to you, rolling twice and using the better result." },
  { name: 'Gun Boots', level: 6, prerequisite: 'Way of the Ace',
    description: "Attach up to two one-handed guns to worn shoes as if they had the attached trait, provided the shoes have no other attached weapons. They gain the free-hand trait while attached. If you have blazons of shared power invested, they benefit as secondary weapons in addition to the item's existing benefits." },
  { name: 'Plant Shield', level: 6, prerequisite: 'Way of the Balestriere', requirements: "You're holding a shield.",
    description: "Interact to place your shield in your space and Take Cover. You and allies can Take Cover using it, including in its space. A creature using it as cover is covered with a value equal to its circumstance bonus to AC and isn't flanked by the shield. It provides no cover if broken or picked up." },
  { name: 'Recall Ammunition', level: 6, traits: ['Magical', 'Teleportation'], prerequisite: 'Way of the Spellshot',
    trigger: 'You miss with a gun Strike.',
    description: 'You conserve your ammunition, feeding it back into your gun when you miss. The ammunition teleports back into your gun and is ready to be fired again. The ammunition retains any of its properties, such as being infused with a cantrip.' },
  { name: 'Spring the Trap', level: 6, prerequisite: 'Way of the Triggerbrand', requirements: "You're wielding a combination weapon.",
    description: "Gain your way specialty's benefit as if you had hit with your combination weapon, then Interact to change its form." },
  { name: 'Coin Trick', level: 8, traits: ['Mental'], requirements: 'You have a hand free and possess a coin.',
    description: "Interact to draw and toss a coin or other hard currency, then make a gun Strike. On a hit that deals damage, the target is stupefied 1, or stupefied 2 on a critical hit, until the beginning of your next turn. Unless you critically fail, the coin returns to its container; otherwise it falls in an adjacent space." },
  { name: 'Extradimensional Arsenal', level: 8, traits: ['Extradimensional'], prerequisite: 'ability to cast spells',
    description: "During daily preparations, bond with up to your highest spellcasting attribute modifier in guns (minimum 1), placing them in an extradimensional space. Bonding with a new set drops the old guns at your feet. You gain Call Gun, which summons or dismisses a bonded gun. Call Gun (single action; magical, manipulate, teleportation): teleport a bonded gun to your free hand, or to your feet if no hand is free. Release a bonded gun to return it to the space. Whenever an effect lets you Interact to draw a gun or weapon, you can Call Gun instead." },
  { name: 'Rain Lead', level: 8, traits: ['Flourish'], prerequisite: 'Black Powder Boost',
    description: 'Use a single-action Black Powder Boost, or its two-action version if you used three actions for Rain Lead. During movement, you can Interact to reload the firearm used, then Strike with it.' },
  { name: 'Bullet Time', level: 10, trigger: "Your turn begins and you're not slowed.",
    description: 'Step or make a gun Strike, then become slowed 1 until the end of your next turn.' },
  { name: 'Crowd Control', level: 10, traits: ['Taxing'], prerequisite: 'master in Athletics', requirements: "You're wielding a loaded gun.",
    description: "Attempt Athletics checks to Shove each adjacent creature without needing a free hand, adding the gun's item bonus to attack rolls as an item bonus. Strike one creature you successfully Shoved with the gun." },
  { name: 'Finish The Job', level: 10, requirements: "On your last action, you failed (but didn't critically fail) a Strike.",
    description: "Make a Strike with a gun you didn't use for the required Strike. If that failed Strike used a gun, you can use any other weapon or unarmed attack. Use the same multiple attack penalty as the failed Strike, then increase it normally." },
  { name: 'Rebounding Toss', level: 10, traits: ['Salvo', 'Taxing'], requirements: "You're wielding a loaded gun in one hand and a melee weapon in another.",
    description: "Make a thrown ranged Strike with the melee weapon, giving it thrown 10 feet for this Strike if needed, then a ranged gun Strike. If both hit, use the thrown weapon's damage type for combined damage and add 1d6 precision damage.\n\nA bludgeoning or slashing weapon bounces back to your hand. A piercing weapon remains lodged in the target, which can use a free hand to Strike with it and hold it on a hit, or Interact to remove it safely. On a critical failure with the thrown attack, it falls in the target's space." },
  { name: 'Vital Shot', level: 10,
    description: "Make a gun Strike against an enemy exposed to you. On a hit, deal additional persistent bleed damage equal to half your circumstance bonus against the target from its exposed condition." },
  { name: 'Firing Squad', level: 14, traits: ['Salvo'], prerequisite: 'Way of the Balestriere', requirements: "You're wielding a loaded gun and have a shield raised.",
    description: "Strike with the gun. An adjacent ally is covered with a value equal to your shield's circumstance bonus to AC while your shield is raised and can use their reaction to Strike the same target." },
  { name: 'Phase Bullet', level: 14, prerequisite: 'Way of the Spellshot', requirements: "You're wielding a loaded gun and have infused its next shot with a cantrip.",
    description: "You can aim your magical shots not just in three normal dimensions, but in additional dimensions as well, phasing your attack through everything but your target. Make a gun Strike, ignoring any flat check required due to the target being concealed or hidden and any circumstance bonuses to AC the target may have." },
  { name: 'Split Focus', level: 14, traits: ['Flourish', 'Taxing'], prerequisite: 'Way of the Ace', requirements: "You're wielding two loaded guns.",
    description: 'Strike twice, once with each required gun and each against a different target.' },
  { name: 'Break Them Down', level: 16, traits: ['Salvo', 'Taxing'],
    description: 'Make two Strikes against the same enemy, at least one with a gun. If both hit, deal an additional 2d6 persistent bleed damage and the target is dazzled until that damage ends.' },
  { name: 'Bullet Storm', level: 16, traits: ['Flourish', 'Taxing'],
    description: "Make a gun Strike against each enemy within the gun's first range increment. You can use multiple guns but Strike each enemy only once. If ammunition runs out, choose which enemies to Strike." },
  { name: 'Deadly Wake', level: 16, traits: ['Evasive', 'Taxing'],
    description: 'Stride and Strike up to three times at any points during movement, each Strike against a different enemy.' },
  { name: 'Dispelling Bullet', level: 16,
    description: 'Make a gun Strike. On a hit, attempt to counteract a spell effect on the target, using your attack roll as the counteract modifier and half your level rounded up as the counteract rank.' },
  { name: 'Grim Swagger', level: 16, traits: ['Auditory', 'Emotion', 'Fear', 'Incapacitation', 'Linguistic', 'Mental'], prerequisite: 'legendary in Deception or legendary in Intimidation',
    description: 'Attempt Deception or Intimidation against the Will DCs of each non-ally within 30 feet. Each target is temporarily immune for 10 minutes.\n\nCritical Success: Frightened 3 and fleeing while frightened.\nSuccess: Frightened 2.\nFailure: Frightened 1.' },
  { name: 'Hair Trigger', level: 16,
    description: 'No one can react faster than you can pull your trigger. When you use Trigger Finger, you can also Strike with the weapon you draw, or one of the weapons you drew if you drew multiple weapons. Creatures are off-guard to this Strike.' },
  { name: 'Siegebreaker', level: 16, traits: ['Evasive'], requirements: "You're wielding a loaded gun.",
    description: "Leap or Stride, then Strike an adjacent target with the gun, gaining a circumstance damage bonus equal to your level. Afterward you can Leap or Stride back to your original position. If the gun has parry, you can instead become immobilized and gain its parry benefits until the start of your next turn. A force moving you while entrenched must succeed at an appropriate check against your class DC." },
  { name: 'Black Powder Embodiment', level: 18, traits: ['Magical', 'Teleportation'], prerequisite: 'ability to cast spells',
    description: 'Make a gun Strike. On a success against a target within 120 feet, you and your gear teleport to an open space of your choice within 10 feet of the target.' },
  { name: 'Magnificent Stranger', level: 20,
    prerequisite: "the chosen way's flourish and reaction; trained in the chosen way's skill",
    description: "Choose a gunslinger way other than your own for which you have its flourish and reaction and are trained in its way skill. You gain that way's specialty and trigger in addition to your own." },
  { name: 'Master of Flourishes', level: 20,
    description: 'When you use a gunslinger action with flourish, you can use other gunslinger flourish actions in the same round, ignoring normal flourish restrictions.' },
  { name: 'Neverending Fusillade', level: 20, traits: ['Flourish', 'Salvo'], requirements: "You're wielding a loaded gun with reload 0 or 1 in one hand and have a hand free.",
    description: 'Keep making ranged Strikes against a creature with the gun until you miss or stop, Interacting to reload each time you run out of ammunition.' },
  { name: "Slinger's Readiness", level: 4, archetype: true, prerequisite: 'Gunslinger Dedication',
    description: "You gain the gunslinger's Trigger Finger free action. Trigger: You roll initiative. Interact to draw a one-handed gun." },
  { name: 'Quick Cover', level: 6, archetype: true, prerequisite: 'Gunslinger Dedication',
    description: "You gain the gunslinger's Quick Cover reaction. Trigger: You're targeted by an attack or about to make a Reflex save, and Taking Cover would grant a circumstance bonus against the effect. Take Cover, choosing cover that protects you from the triggering effect, and gain its benefits against the attack or save." },
]

export const gunslingerHomebrewFeats = feats.map(feat)
