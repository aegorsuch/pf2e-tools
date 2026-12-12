import type { Character } from './types'

export type Intercession = {
  id: string
  tier: 'Minor' | 'Moderate' | 'Major'
  kind: 'Boon' | 'Curse'
  description: string
}

type DeityIntercessions = {
  source: string
  items?: Intercession[]
  unavailable?: string
}

const intercession = (id: string, tier: Intercession['tier'], kind: Intercession['kind'], description: string): Intercession =>
  ({ id, tier, kind, description })

export const DIVINE_INTERCESSIONS: Record<string, DeityIntercessions> = {
  Andoletta: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=464',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Homebrew: Once, when you Aid or comfort a creature, or speak in defense of someone falsely accused, treat your roll as one degree of success better; the target also gains 2d8 temporary Hit Points for 1 hour.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Homebrew: Allies within 30 feet who are children, elderly, or unarmed noncombatants gain a +1 status bonus to AC and saving throws. You gain a +2 status bonus to Society checks and to Diplomacy checks to make a Request or to calm a hostile creature.'),
      intercession('major-boon', 'Major', 'Boon', 'Homebrew: Once per day, as a reaction when a creature within 60 feet would be reduced to 0 Hit Points or be targeted by a hostile effect, you can shield it: it gains resistance 15 to all damage and a +2 status bonus to saves against that effect until the end of the turn. You are also protected from a hasty or false judgment: effects that compel you to confess or reveal the truth cannot force you to lie. Andoletta revokes this boon if you refuse redemption to a repentant creature.'),
      intercession('minor-curse', 'Minor', 'Curse', 'Homebrew: Whenever you hold a grudge or mock the dead, you take a -1 status penalty to Will saves until the next time you rest.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'Homebrew: Children, elders, and the bereaved distrust you; you take a -2 status penalty to Diplomacy and Society checks involving them, and you cannot benefit from Aid from them.'),
      intercession('major-curse', 'Major', 'Curse', 'Homebrew: Your own judgment fails you: once per day, the GM may turn a success on a Perception or Society check to read a creature’s guilt or innocence into a failure. Allies who see you pass judgment hastily lose faith in you, and attitudes toward you shift one step worse.'),
    ],
  },
  Abadar: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=277',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, a creature’s successful Deception check to maliciously lie to you alone becomes a critical failure.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'On Earn Income, a critical failure becomes a failure and a success earns twice the usual income.'),
      intercession('major-boon', 'Major', 'Boon', 'Once per day, when a possible agreement exists, you can offer a divinely inspired deal and treat your Diplomacy result as 20 plus your modifier. This does not automatically improve the degree of success.'),
      intercession('minor-curse', 'Minor', 'Curse', 'When you commit a crime such as theft, illegal harm, or undermining a law-abiding court, a visible mark describing it appears on your skin and remains until you make legal restitution.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'Your Earn Income check result is always one degree of success worse.'),
      intercession('major-curse', 'Major', 'Curse', 'You are constantly affected by ring of truth and always suffer its failure effect when you lie.'),
    ],
  },
  Asmodeus: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=278',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, after failing a significant Request, you can cast suggestion on its target to suggest the same course of action.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'You gain darkvision and fire resistance 5. These benefits are automatically reflected in the character’s senses and resistance summaries while this boon is checked.'),
      intercession('major-boon', 'Major', 'Boon', 'A creature that freely enters a bargain with you cannot voluntarily break its side while you uphold yours, unless an outside force intervenes.'),
      intercession('minor-curse', 'Minor', 'Curse', 'You gain fire weakness 5. This is automatically reflected in the Defense summary while this curse is checked.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'You cannot voluntarily back out of an agreement, contract, or your word; you need follow only its letter, not its spirit.'),
      intercession('major-curse', 'Major', 'Curse', 'You become permanently drained 4, removable only by another intercession. While checked, the character’s maximum HP is reduced by 4 × level and Fortitude is reduced by 4. Disruptive acts also make you sickened 1; track that separately.'),
    ],
  },
  Calistria: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=279',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, a failed check to Lie becomes a critical success. This is typically for an extremely consequential lie.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'A foot-long wasp befriends you as a familiar; it always has the burrower and flier abilities while you retain Calistria’s grace.'),
      intercession('major-boon', 'Major', 'Boon', 'You always know the direction and distance to the nearest creature that has wronged you and remains unpunished.'),
      intercession('minor-curse', 'Minor', 'Curse', 'When someone new seeks vengeance against you, you suffer a painful sting and giant wasp venom at stage 1.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'Whenever you Make an Impression, the result is one degree of success worse. Even without trying, a long conversation can insult someone and impose the critical-failure effect.'),
      intercession('major-curse', 'Major', 'Curse', 'When someone unable to pursue vengeance against you imagines revenge, a creature roughly your level manifests to carry it out, then vanishes when the revenge is complete or it is destroyed.'),
    ],
  },
  'Cayden Cailean': {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=280',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'You are never hung over the morning after drinking. Alcohol otherwise affects you normally.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'A success on a saving throw against a fear effect becomes a critical success. If you have the fighter Bravery class feature, a critical failure against fear becomes a failure.'),
      intercession('major-boon', 'Major', 'Boon', 'At the end of each of your turns, you can end one effect making you immobilized as a free action, including effects that immobilize you by grabbing or restraining you.'),
    ],
  },
  Desna: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=281',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once after resting, recover all Hit Points, remove negative conditions, and end curses and diseases.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Once per day, reroll a check after seeing its result and use the new result.'),
      intercession('major-boon', 'Major', 'Boon', 'Butterfly wings grant a fly Speed of 40 feet and shed dim light in a 20-foot radius.'),
    ],
  },
  Erastil: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=282',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'A critical failure to Subsist in the wild becomes a failure.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'You ignore a longbow’s Volley penalties, retain Volley when beneficial, and double its normal range increment.'),
      intercession('major-boon', 'Major', 'Boon', 'You can cast speak with plants as a divine innate spell, need no food or drink in a healthy natural environment, and can perform commune with nature without secondary casters or checks.'),
      intercession('minor-curse', 'Minor', 'Curse', 'Food you did not grow, gather, or harvest tastes like ash and leaves you fatigued.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'Animals’ attitudes toward you are one category worse.'),
      intercession('major-curse', 'Major', 'Curse', 'You cannot acquire food on your own: your attempts always fail, forcing you to rely on others and make very hard checks to request or receive food.'),
    ],
  },
  Gorum: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=283',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'You can Interact to draw a temporary, non-magical iron weapon when you have none; it lasts only while you use it to attack and cannot be given away or sold.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Your bastard sword and greatsword Strikes gain the forceful trait.'),
      intercession('major-boon', 'Major', 'Boon', 'When reduced to 0 HP, you are instead restored to half your maximum HP and become doomed 1 (or increase doomed by 1).'),
      intercession('minor-curse', 'Minor', 'Curse', 'Armor and shields you wear or wield have their AC item bonus reduced by 2 (minimum 0), and their Hardness, HP, and Break Threshold are halved.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'Your weapon and unarmed attacks deal damage with one smaller die, and all your attacks are nonlethal.'),
      intercession('major-curse', 'Major', 'Curse', 'When combat begins, you become fatigued and slowed 1. At the end of each of your turns, slowed increases by 1. These conditions end only when combat ends.'),
    ],
  },
  Iomedae: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=285',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Your clothing and person stay clean and unrumpled, and your blade and armor remain clean and unblemished. This has no automated mechanical effect.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Once, Iomedae removes your current negative effects (except those from similarly powerful sources), restores all HP, and replenishes spells, Focus Points, and other daily resources.'),
      intercession('major-boon', 'Major', 'Boon', 'Longswords you wield gain axiomatic, holy, and major striking runes while held, subject to rune limits; you also gain a +2 status bonus to longsword attack rolls.'),
      intercession('minor-curse', 'Minor', 'Curse', 'Your weapons, armor, and shields have half their usual HP and Break Threshold.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'You cannot receive circumstance bonuses to your attack rolls, and enemies do not take circumstance penalties to AC against your attacks.'),
      intercession('major-curse', 'Major', 'Curse', 'Any weapon you wield becomes broken after you Strike with it; this cannot break artifacts or similarly powerful weapons.'),
    ],
  },
  Kazutal: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=350',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Meals taste delicious and have improved nutritional value. This does not protect you from dangerous ingredients or prevent you from tasting them.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Once per day, you can cast Liminal Doorway (formerly Rope Trick) as a divine innate spell.'),
      intercession('major-boon', 'Major', 'Boon', 'You and creatures attempting to Aid you can choose to automatically succeed. If you choose to roll, a success becomes a critical success and grants a +4 circumstance bonus, regardless of proficiency.'),
    ],
  },
  Lamashtu: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=287',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Lamashtu chooses a mutation granting an unarmed attack: 1d6 damage, or 1d4 with agile and finesse. The mutation determines its physical damage type; a replaced limb retains its normal functions.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Cast Confusion once per day as a divine innate spell.'),
      intercession('major-boon', 'Major', 'Boon', 'Once per day, spend 1 minute to birth a monster of up to your level, chosen by the GM. It acts according to Lamashtu’s will and normally does not attack you. You become drained 3.'),
    ],
  },
  Norgorber: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=289',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, when you roll a failure at a Deception check to Lie, you get a critical success instead. Norgorber typically grants this boon to protect an extremely consequential lie.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'If your Strike with a poisoned weapon critically fails, or succeeds but fails to deal slashing or piercing damage, the poison is not spent. The poison is still spent once successfully applied to a creature.'),
      intercession('major-boon', 'Major', 'Boon', 'You are immune to divination effects and attempts to magically alter your memory, unless you choose to be affected or those effects come from a deity, artifact, or similarly powerful source. You can never be tricked or forced by mundane means into uttering a secret you wish to keep.'),
      intercession('minor-curse', 'Minor', 'Curse', 'Whenever you Earn Income, you earn money as if the task were 2 levels lower due to theft, loss, or bad fortune.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'When you roll a failure at a Fortitude save against a poison, you get a critical failure instead.'),
      intercession('major-curse', 'Major', 'Curse', 'Once each day when you awake from rest, roll 1d4. On a 1, you forget the events of the previous day forever. On a 2, you temporarily experience complete retrograde amnesia for that day. On a 3, you temporarily forget a single important subject for that day. On a 4, you temporarily remember false memories on a single important subject for that day.'),
    ],
  },
  Pharasma: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=290',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, apply a +2 status bonus to a check after learning its result; this can change its degree of success.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Your Strikes deal 1 vitality damage to undead. Your spells gain a +1 status bonus per spell rank to vitality damage against undead and HP restored to living creatures.'),
      intercession('major-boon', 'Major', 'Boon', 'Until you fulfill a fate secretly chosen by the GM, death is replaced by a grave nonfatal misfortune requiring at least a day of recovery. If this prevented your death, you die peacefully after fulfilling that fate.'),
    ],
  },
  Sarenrae: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=292',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, when you heal another creature, restore it to full Hit Points instead of the normal amount. Sarenrae typically grants this boon in extremely consequential circumstances.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'Your attacks deal an additional 1d6 fire damage that ignores fire resistance.'),
      intercession('major-boon', 'Major', 'Boon', 'A success to Request becomes a critical success. Creatures other than fiends, undead, and mindless creatures give you one chance to speak and make requests before combat. Sarenrae revokes this boon if you or an ally exploit this chance for a combat advantage, and might curse the ally.'),
    ],
  },
  Urgathoa: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=295',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'You gain the benefits of the Irongut Goblin heritage, regardless of your ancestry. If you already have this heritage, the circumstance bonus increases to +4.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'You gain void healing.'),
      intercession('major-boon', 'Major', 'Boon', 'Once afflicted with a disease, you gain the effects of foresight with yourself as the target until no longer afflicted with any disease.'),
      intercession('minor-curse', 'Minor', 'Curse', 'You need to eat 20 times as much food as normal to avoid starvation, though you always feel hungry regardless of how much you eat. If you dine on the flesh and blood of sapient creatures, you need to eat only the normal amount of such meals and your hunger abates.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'You are harmed by vitality effects and don’t recover Hit Points from them, as if you were an undead or had void healing, but you are still harmed by void effects as normal.'),
      intercession('major-curse', 'Major', 'Curse', 'You develop an incurable wasting disease that leaves you clumsy 2, enfeebled 2, and unable to move except by Crawling. This disease never progresses further to kill you, but it passes to your friends and loved ones merely by sight, wasting them away unto death before your eyes and causing them to rise as undead to haunt you.'),
    ],
  },
  Torag: {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=294',
    items: [
      intercession('minor-boon', 'Minor', 'Boon', 'Once, an item you hold or wear regains all HP and has double Hardness for 1 minute; this can prevent its destruction.'),
      intercession('moderate-boon', 'Moderate', 'Boon', 'You gain an additional 1st-level dwarf ancestry feat chosen by Torag, even if you are not a dwarf, while this boon lasts.'),
      intercession('major-boon', 'Major', 'Boon', 'Standing watch for at least 6 hours counts as rest and lets you recover Focus Points; you gain +4 status to Perception to notice approaching dangers while on guard. With a shield, you can Defend during exploration without slowing down, combine it with another exploration activity, and gain +5 shield Hardness.'),
      intercession('minor-curse', 'Minor', 'Curse', 'Whenever an item you are using takes damage, it becomes broken.'),
      intercession('moderate-curse', 'Moderate', 'Curse', 'You gain item bonuses only from items you made yourself.'),
      intercession('major-curse', 'Major', 'Curse', 'Your community’s attitudes toward you shift two steps worse, often seeking to exile you permanently.'),
    ],
  },
  'Green Faith': {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=298',
    unavailable: 'No Green Faith-specific divine intercessions were found in the published rules; none have been invented here.',
  },
  'Lao Shu Po': {
    source: 'https://2e.aonprd.com/Deities.aspx?ID=312',
    unavailable: 'The current Archives of Nethys entry has no deity-specific divine intercessions for Lao Shu Po (Grandmother Rat). No effects have been invented here.',
  },
}

export function hasDivineIntercession(c: Character, deity: string, id: string) {
  return id.endsWith('-boon') && c.deity === deity && (c.divineIntercessions?.[deity] ?? []).includes(id)
}

export function divineBoonSpells(c: Character) {
  return [
    { deity: 'Erastil', id: 'major-boon', name: 'Speak with Plants', source: 'Erastil (Major Boon)', frequency: undefined, rank: 4 },
    { deity: 'Kazutal', id: 'moderate-boon', name: 'Liminal Doorway', source: 'Kazutal (Moderate Boon)', frequency: 'once per day' },
    { deity: 'Lamashtu', id: 'moderate-boon', name: 'Confusion', source: 'Lamashtu (Moderate Boon)', frequency: 'once per day' },
  ].filter(grant => hasDivineIntercession(c, grant.deity, grant.id))
}

export function divineAttackDamage(c: Character) {
  return hasDivineIntercession(c, 'Sarenrae', 'moderate-boon')
    ? [{ source: 'Sarenrae (Moderate Boon)', value: '1d6 fire', note: 'This additional fire damage ignores fire resistance.' }] : []
}

export const TORAG_BOON_FEAT_SLOT = 'ancestry:1:torag-moderate-boon'

export function syncDivineBoonFeats(c: Character): Partial<Character> {
  const selected = c.feats.filter(feat => feat.slot === TORAG_BOON_FEAT_SLOT)
  const cached = c.inactiveDivineBoonFeats ?? []
  const saved = cached.filter(feat => feat.slot === TORAG_BOON_FEAT_SLOT)
  const other = cached.filter(feat => feat.slot !== TORAG_BOON_FEAT_SLOT)
  if (hasDivineIntercession(c, 'Torag', 'moderate-boon')) {
    return saved.length ? {
      feats: selected.length ? c.feats : [...c.feats, ...saved],
      inactiveDivineBoonFeats: other,
    } : {}
  }
  return selected.length ? {
    feats: c.feats.filter(feat => feat.slot !== TORAG_BOON_FEAT_SLOT),
    inactiveDivineBoonFeats: [...other, ...selected],
  } : {}
}

export function activeDivineIntercessions(c: Character, deity: string) {
  return (c.divineIntercessions?.[deity] ?? [])
}

export function divineIntercessionWeaknesses(c: Character) {
  return hasDivineIntercession(c, 'Asmodeus', 'minor-curse')
    ? [{ damage: 'Fire', value: 5, source: 'Asmodeus (Minor Curse)' }]
    : []
}
