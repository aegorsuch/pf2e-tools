import { useState } from 'react'
import { ActionIcon } from './ActionIcon'
import { getSettings } from './settings'
import { hasDivineIntercession } from './divineIntercessions'
import type { Character, ContentEntry } from './types'

export type Damage = { label: string; dice: number; sides: number; type: string; bonus?: number; minimum?: number; multiplier?: number; unrolled?: string[]; targetComponents?: number; bloodRageBleed?: number; physicalAttack?: boolean; hideLabel?: boolean
  additional?: { dice: number; sides: number; type: string; label?: string; bonus?: number; minimum?: number }; outcomes?: { label: string; dice: number }[]
  components?: { dice: number; sides: number; type: string; displayType?: string; groupType?: string; bonus?: number; multiplier?: number; criticalBonus?: boolean }[]; combineComponents?: boolean; note?: string }
type DamageResult = number | number[] | { primary: number; additional: number }
type DamageRollState = DamageResult | { damage: Damage; result: DamageResult }
export const damageGroupingType = (type: string) => type.replace(/\s*\((?:[^()]*,\s*)?conditional\)$/i, '').toLowerCase()
const hasDamageSnapshot = (value: DamageRollState | undefined): value is { damage: Damage; result: DamageResult } =>
  typeof value === 'object' && value !== null && 'damage' in value
type DragonBreathEnergy = 'acid' | 'cold' | 'electricity' | 'fire'
const isDragonBreathEnergy = (energy: string | undefined): energy is DragonBreathEnergy =>
  energy === 'acid' || energy === 'cold' || energy === 'electricity' || energy === 'fire'

function cometChargeDamage(variant: string): Damage[] {
  switch (variant) {
    case 'Acid': return [{ label: 'Damage', dice: 6, sides: 6, type: 'acid',
      additional: { dice: 4, sides: 6, type: 'persistent acid' } }]
    case 'Fire': return [{ label: 'Damage', dice: 14, sides: 6, type: 'fire' }]
    case 'Ice': return [{ label: 'Damage', dice: 12, sides: 6, type: 'cold' }]
    case 'Lightning': return [{ label: 'Damage', dice: 6, sides: 12, type: 'electricity' }]
    case 'Rust': return [{ label: 'Damage', dice: 10, sides: 8, type: 'slashing' },
      { label: 'Damage (metal)', dice: 10, sides: 10, type: 'slashing' }]
    case 'Splinters': return [{ label: 'Damage', dice: 10, sides: 6, type: 'piercing' }]
    default: return []
  }
}

const DRAGON_TURRET_DAMAGE = new Map([['arcane', 'force'], ['divine', 'spirit'], ['occult', 'mental'], ['primal', 'fire']])
const COMBINED_CONDITIONAL_SPELLS = new Set(['Holy Cascade', 'Holy Light', 'Moonlight Ray', 'Silver Spear'])

export function spellDamage(name: string, rank: number, spellcastingModifier?: number, energyType?: string, tradition?: string): Damage[] {
  if (name.startsWith('Comet Charge of ')) return rank >= 7 ? cometChargeDamage(name.slice('Comet Charge of '.length)) : []
  if (name === 'Comet Charge') return rank >= 7
    ? ['Acid', 'Fire', 'Ice', 'Lightning', 'Rust', 'Splinters'].flatMap(variant => cometChargeDamage(variant)
      .map(damage => ({ ...damage, label: `${variant}${damage.label === 'Damage' ? '' : ' (metal)'}` }))) : []
  switch (name) {
    case 'Withering Grasp':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 12, type: 'void',
        additional: { dice: 1, sides: 4, bonus: rank - 1, type: 'persistent void' } }] : []
    case 'Touch of Undeath':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'void' }] : []
    case 'Shardburst':
      return rank >= 1 ? [{
        label: 'Damage', dice: rank, sides: 10, type: 'piercing', targetComponents: 2,
        components: [
          { dice: 0, sides: 0, bonus: 2 * rank, type: 'cold' },
          { dice: 0, sides: 0, bonus: 2 * rank, type: 'cold', displayType: '(Splash)' },
        ],
      }] : []
    case 'Echo Strike':
      return rank >= 2 ? [{
        label: 'Damage', dice: rank + 2, sides: 6, type: 'sonic', targetComponents: 1,
        components: [{ dice: 0, sides: 0, bonus: 2 * rank, type: 'sonic', displayType: 'Sonic (Splash)' }],
      }] : []
    case 'Dragon Turret': {
      const type = DRAGON_TURRET_DAMAGE.get(tradition?.toLowerCase() ?? '')
      return rank >= 10 && type ? [{ label: 'Damage', dice: 13, sides: 8, type }] : []
    }
    case 'Soul Cutter':
      return rank >= 3 ? [rank, 2 * rank, 2 * rank].map((dice, index) =>
        ({ label: `${index + 1}-action damage`, dice, sides: 6, type: 'spirit' })) : []
    case 'Personal Blizzard':
      return rank >= 3 ? [{ label: 'Damage', dice: 1, sides: 6, bonus: rank - 3, type: 'cold' }] : []
    case 'Glacial Heart':
      return rank >= 5 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'cold' }] : []
    case 'Arctic Rift':
      return rank >= 8 ? [{ label: 'Damage', dice: 12 + rank - 8, sides: 8, type: 'cold' }] : []
    case 'Crystallized Vapors': {
      if (rank < 4) return []
      const dice = 1 + Math.floor((rank - 4) / 3)
      return [{ label: 'Damage', dice, sides: 12, type: 'bludgeoning',
        components: [{ dice, sides: 12, type: 'cold' }] }]
    }
    case 'Murder of Crows':
      return rank >= 2 ? [{ label: 'Damage', dice: 3 * rank, sides: 4, type: 'piercing' }] : []
    case 'Briny Bolt':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'bludgeoning' }] : []
    case 'Camel Spit':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'acid' }] : []
    case 'Boneshaker':
      return rank >= 2 ? [{ label: 'Damage', dice: 3 * (1 + Math.floor((rank - 2) / 2)), sides: 8, type: 'bludgeoning' }] : []
    case 'Spiked Carapace': {
      if (rank < 5) return []
      const heightened = Math.floor((rank - 5) / 2)
      return [{ label: 'Damage', dice: 5 + 2 * heightened, sides: 8, type: 'piercing',
        additional: { dice: 1 + heightened, sides: 8, type: 'persistent bleed' } }]
    }
    case "Rose's Thorns":
      return rank >= 6 ? [{ label: 'Damage', dice: rank >= 9 ? 12 : 8, sides: 8, type: 'piercing',
        note: `The area is hazardous terrain; moving into a square deals ${rank >= 9 ? 8 : 5} piercing damage` }] : []
    case 'Draw Blood':
    case 'Iron Rain':
      return rank >= (name === 'Draw Blood' ? 2 : 3) ? [{ label: 'Damage', dice: 2 * rank, sides: 4, type: 'piercing',
        additional: { dice: 0, sides: 0, bonus: rank, type: 'persistent bleed' },
        ...(name === 'Draw Blood' ? { note: `Regain ${rank} HP whenever the target takes bleed damage during the spell's duration` } : {}) }] : []
    case 'Boil Blood':
      return rank >= 8 ? [{ label: 'Damage', dice: 10 + rank - 8, sides: 10, type: 'fire',
        note: 'Fortitude save; creatures without blood are immune; drained 2 on failure, drained 3 on critical failure' }] : []
    case 'Lightning Storm':
      return rank >= 5 ? [{ label: 'Damage', dice: 4 + Math.floor((rank - 5) / 2), sides: 12, type: 'electricity',
        note: 'One bolt when cast and one on the first Sustain each subsequent round' }] : []
    case 'Slither':
      return rank >= 5 ? [{ label: 'Damage', dice: 3, sides: 6, type: 'piercing',
        components: [{ dice: 1 + Math.floor((rank - 5) / 2), sides: 6, type: 'persistent poison' }] }] : []
    case "Garden Of The Green Man's Growth":
    case "Garden of the Green Man's Growth":
      return rank >= 10 ? [
        { label: 'Verdant Bloom', dice: 10, sides: 8, type: 'bludgeoning' },
        { label: 'Forest of Grasping Vines', dice: 12, sides: 6, type: 'slashing' },
        { label: 'Grasping vines turn damage', dice: 4, sides: 6, type: 'bludgeoning' },
      ] : []
    case 'Animal Allies':
      return rank >= 1 ? [{ label: 'Damage', dice: 3 * rank, sides: 4, type: 'piercing' }] : []
    case 'Armor of Thorn and Claw': {
      if (rank < 1) return []
      const heightened = Math.floor((rank - 1) / 2)
      return [{ label: 'Persistent bleed', dice: 1 + heightened, sides: 4, type: 'persistent bleed',
        note: `When held in a creature's grasp; separately deals ${1 + 2 * heightened} piercing when touched or hit by a melee unarmed attack` }]
    }
    case 'Avenging Wildwood':
      return rank >= 2 ? [{ label: 'Branches Strike', dice: 2 + Math.floor((rank - 2) / 2), sides: 8,
        type: 'bludgeoning, piercing, or slashing', note: 'Choose damage type for each Strike; available on casting and each Sustain' }] : []
    case "Vindicator's Mark": {
      if (rank < 1) return []
      const heightened = Math.floor((rank - 1) / 2)
      return [
        { label: 'Initial damage', dice: 2 + 2 * heightened, sides: 4, type: 'spirit' },
        { label: 'Dismissal damage', dice: 2 + heightened, sides: 6, type: 'spirit' },
      ]
    }
    case "Scrounger's Glee":
      return rank >= 1 ? [{ label: 'Healing', dice: 1 + Math.floor((rank - 1) / 2), sides: 4, type: 'HP' }] : []
    case 'Soothe':
      return rank >= 1 && spellcastingModifier !== undefined
        ? [{ label: 'Healing', dice: rank, sides: 10, bonus: spellcastingModifier, type: 'HP' }] : []
    case 'Soothing Ballad':
      return rank >= 7 ? [{ label: 'Healing', dice: rank, sides: 8, type: 'HP' }] : []
    case 'Song of the Fallen':
      return rank >= 10 ? [{ label: 'Success damage', dice: 10, sides: 6, type: 'positive' }] : []
    case 'Admonishing Ray':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'bludgeoning' }] : []
    case 'Biting Words':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'sonic' }] : []
    case "Songbird's Call":
      return rank >= 4 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 4) / 2), sides: 6, type: 'piercing' }] : []
    case 'Theatrical Throwdown':
      return rank >= 5 ? [{ label: 'Damage', dice: rank - 1, sides: 6, type: 'mental' }] : []
    case 'Snowball':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 4, type: 'cold' }] : []
    case 'Chilling Darkness': {
      if (rank < 3) return []
      const dice = 5 + 2 * (rank - 3)
      return [{ label: 'Damage', dice, sides: 6, type: 'cold',
        additional: { label: 'Extra damage against holy creatures', dice, sides: 6, type: 'spirit' } }]
    }
    case 'Magnetic Acceleration':
      return rank >= 3 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'bludgeoning',
        components: [{ dice: rank, sides: 6, type: 'piercing' }] }] : []
    case 'Shadow Strike':
      return rank >= 4 ? [{ label: 'Damage', dice: rank + 1, sides: 10, type: 'void' }] : []
    case 'Disintegrate':
      return rank >= 6 ? [{ label: 'Damage', dice: rank * 2, sides: 10, type: 'untyped' }] : []
    case 'Silver Spear':
      return rank >= 6 ? [{ label: 'Damage', dice: rank * 2, sides: 6, type: 'piercing',
        additional: { label: 'Extra damage against fiends', dice: rank * 2, sides: 6, type: 'spirit' },
        note: 'Spear is silver' }] : []
    case 'Rend Magic': {
      if (rank < 3) return []
      const heightened = Math.floor((rank - 3) / 2)
      return [
        { label: 'Initial damage', dice: 3 + 2 * heightened, sides: 10, type: 'force' },
        { label: 'Damage when target casts a spell', dice: 1 + heightened, sides: 10, type: 'force' },
      ]
    }
    case 'Splinter Volley': {
      if (rank < 2) return []
      const step = Math.floor(rank / 2)
      return [{ label: 'Damage', dice: 4 * step, sides: 6, type: 'piercing',
        additional: { label: 'Critical persistent bleed', dice: 0, sides: 0, bonus: step, type: 'persistent bleed' } }]
    }
    case 'Flense':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'slashing',
        additional: { label: 'Persistent bleed (living creature, critical hit)', dice: rank, sides: 4, type: 'persistent bleed' } }] : []
    case 'Holy Cascade':
      return rank >= 4 ? [{ label: 'Damage', dice: rank - 1, sides: 6, type: 'bludgeoning',
        additional: { label: 'Extra damage against unholy', dice: 2 * (rank - 1), sides: 6, type: 'spirit' } }] : []
    case 'Sacred Nimbus':
      return rank >= 4 ? [{ label: 'Damage', dice: rank + 1, sides: 6, type: 'spirit',
        note: 'At the end of your turn; fiends, undead, and creatures with a weakness to spirit damage' }] : []
    case 'Holy Light': {
      if (rank < 3) return []
      const dice = 5 + 2 * (rank - 3)
      return [{ label: 'Damage', dice, sides: 6, type: 'fire',
        additional: { label: 'Extra damage against unholy', dice, sides: 6, type: 'spirit' } }]
    }
    case 'Blazing Blade': {
      if (rank < 2) return []
      const fire = 1 + Math.floor((rank - 2) / 2)
      return [
        { label: 'Damage', dice: fire, sides: 6, ...(spellcastingModifier !== undefined ? { bonus: spellcastingModifier } : {}), type: 'fire',
          additional: { label: 'Good damage', dice: 1, sides: 6, type: 'good' } },
        ...(fire > 1 ? [{ label: 'Critical persistent damage', dice: fire - 1, sides: 6, type: 'persistent good' }] : []),
      ]
    }
    case 'Verdant Code':
      return rank >= 2 ? [{ label: 'Damage', dice: 2, sides: 6, type: 'piercing' }] : []
    case "Deity's Strike": {
      const bonus = rank >= 9 ? 1 : 0
      return rank >= 7 ? [{ label: 'Damage', dice: 7 + bonus, sides: 12, type: 'force',
        components: [{ dice: 5 + bonus, sides: 6, type: 'spirit' }] }] : []
    }
    case 'Cry of Destruction':
      return [{ label: 'Damage', dice: rank, sides: 8, type: 'sonic' },
        { label: 'Damage (already damaged an enemy this turn)', dice: rank, sides: 12, type: 'sonic' }]
    case "Nature's Bounty":
      return rank >= 4 ? [{ label: 'Healing', dice: 3, sides: 10, bonus: 12 + 6 * (rank - 4), type: 'HP' }] : []
    case 'Savor the Sting':
      return rank >= 1 ? [
        { label: 'Damage', dice: rank, sides: 4, type: 'mental' },
        { label: 'Persistent mental', dice: rank, sides: 4, type: 'persistent mental' },
      ] : []
    case 'Doom Mark':
      return rank >= 6 ? [{ label: 'Damage', dice: rank, sides: 8, type: 'void' }] : []
    case 'Warshard Shot':
      return rank >= 5 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'piercing',
        components: [{ dice: rank, sides: 6, type: 'spirit' }] }] : []
    case 'Vital Seed':
      return rank >= 4 ? [{ label: 'Damage', dice: 2 + Math.floor((rank - 4) / 2), sides: 12, type: 'void' }] : []
    case 'Moonlight Ray': {
      if (rank < 3) return []
      const dice = 5 + 2 * (rank - 3)
      return [{ label: 'Damage', dice, sides: 6, type: 'cold',
        additional: { label: 'Extra damage against unholy', dice, sides: 6, type: 'spirit' } }]
    }
    case 'Soul Surge':
      return rank >= 2 ? [{ label: 'Damage', dice: 6 + 2 * (rank - 2), sides: 6, type: 'spirit' }] : []
    case 'Fire Ray':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'fire', additional: { label: 'Burning space damage', dice: rank, sides: 6, type: 'fire' } }] : []
    case 'Howling Blizzard':
      return rank >= 5 ? [{ label: 'Damage', dice: 10 + 2 * (rank - 5), sides: 6, type: 'cold' }] : []
    case 'Wall of Fire':
      return rank >= 4 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'fire' }] : []
    case 'Wall of Ice':
      return rank >= 5 ? [{ label: 'Terrain damage', dice: 2 + Math.floor((rank - 5) / 2), sides: 6, type: 'cold', hideLabel: true }] : []
    case 'Blazing Bolt':
      return rank >= 2 ? [1, 2, 3].map(actions => ({
        label: `${actions}-action damage per target`, dice: actions === 1 ? rank : 2 * rank, sides: 6, type: 'fire',
      })) : []
    case 'Burning Trail':
      return rank >= 4 ? [{ label: 'Damage', dice: 2 + Math.floor((rank - 4) / 2), sides: 10, type: 'fire' }] : []
    case 'Calcium Rain': {
      if (rank < 5) return []
      const heightened = rank - 5
      return [{ label: 'Damage', dice: 10 + 2 * heightened, sides: 4, type: 'piercing',
        additional: { label: 'Persistent bleed', dice: 0, sides: 0, bonus: 5 + heightened, type: 'persistent bleed' } }]
    }
    case 'Burstmoji':
      return rank >= 4 ? [{ label: 'Damage', dice: 6 + 2 * (rank - 4), sides: 6, type: 'fire',
        additional: { label: 'Hazardous terrain', dice: 0, sides: 0, bonus: 5 + 2 * (rank - 4), type: 'fire' } }] : []
    case 'Ancient Dust': {
      if (rank < 1 || spellcastingModifier === undefined) return []
      const heightened = Math.floor((rank - 1) / 2)
      return [{ label: 'Damage', dice: heightened, sides: 6, bonus: spellcastingModifier, type: 'void',
        additional: { label: 'Failure persistent', dice: 0, sides: 0, bonus: 1 + heightened, type: 'void' } }]
    }
    case 'Torturous Trauma':
      return rank >= 1 && spellcastingModifier !== undefined
        ? [{ label: 'Damage', dice: rank, sides: 4, bonus: spellcastingModifier, type: 'bludgeoning' }] : []
    case 'Glimpse Weakness': {
      if (rank < 1) return []
      const ampDice = 1 + Math.floor((rank - 1) / 2)
      return [
        { label: 'Precision damage', dice: 0, sides: 0, bonus: 1 + rank, type: 'precision' },
        { label: 'Amp precision damage', dice: ampDice, sides: 4, bonus: ampDice, type: 'precision' },
      ]
    }
    case 'Thrall Charge':
      return rank >= 1 ? [{ label: 'Strike bonus', dice: rank >= 10 ? 4 : rank >= 6 ? 3 : rank >= 2 ? 2 : 1,
        sides: 6, type: 'weapon damage',
        additional: { label: 'Destroyed thrall status bonus', dice: 0, sides: 0, bonus: rank, type: 'damage' } }] : []
    case 'Glass Shield':
      return rank >= 1 ? [{ label: 'Shield Block damage', dice: rank >= 3 ? 3 + Math.min(3, Math.floor((rank - 3) / 2)) : 1,
        sides: 4, type: 'piercing', note: 'When shield breaks, creature that broke it must be within 5 feet' }] : []
    case 'Bramble Bush': {
      if (rank < 1) return []
      const heightened = Math.floor((rank - 1) / 2)
      return [
        { label: 'Initial damage', dice: 1 + heightened, sides: 4, type: 'piercing', hideLabel: true },
        { label: 'Hazardous terrain', dice: 1, sides: 4, bonus: heightened, type: 'piercing', hideLabel: true },
      ]
    }
    case 'Sticky Fire': {
      const dice = 1 + Math.floor((rank - 2) / 2)
      return rank >= 2 ? [{ label: 'Damage', dice, sides: 8, type: 'fire',
        additional: { dice, sides: 8, type: 'persistent fire' } }] : []
    }
    case 'Ignition':
      return rank >= 1 ? [6, 4].map(sides => ({
        label: sides === 4 ? 'Ranged' : 'Melee', dice: rank + 1, sides, type: 'fire',
        additional: { label: 'Critical hit persistent', dice: rank, sides, type: 'fire' },
      })) : []
    case 'Live Wire': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [{ label: 'Damage', dice, sides: 4, type: 'slashing', components: [
        { dice, sides: 4, type: 'electricity' },
        { dice, sides: 4, type: 'persistent electricity (critical hit)' },
      ], note: 'On a failure, only electricity damage applies' }]
    }
    case 'Puff of Poison': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [{ label: 'Damage', dice, sides: 4, type: 'poison',
        additional: { label: 'Failure persistent', dice, sides: 4, type: 'poison' } }]
    }
    case 'Poison Dart':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 4, type: 'poison',
        physicalAttack: true,
        note: 'On a critical hit, the target is knocked prone' }] : []
    case 'Slashing Gust':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 4, type: 'slashing',
        additional: { label: 'Critical hit persistent', dice: rank, sides: 4, type: 'bleed' } }] : []
    case 'Telekinetic Rend': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [
        { label: 'Damage', dice, sides: 6, type: 'bludgeoning or slashing' },
        { label: 'Amp damage', dice, sides: 6, type: 'bludgeoning', additional: { dice, sides: 6, type: 'slashing' } },
      ]
    }
    case 'Dancing Blade': {
      if (rank < 1) return []
      const dice = 3 + Math.floor((rank - 1) / 2)
      return [6, 10].map(sides => ({ label: sides === 6 ? 'Damage' : 'Amp damage', dice, sides, type: 'weapon damage type' }))
    }
    case 'Redistribute Potential':
      return rank >= 1 ? [
        { label: 'Damage', dice: rank + 3, sides: 4, type: 'cold or fire' },
        { label: 'Amp damage', dice: 4 + 2 * rank, sides: 6, type: 'cold or fire' },
      ] : []
    case 'Shatter Mind':
      return rank >= 1 ? [4, 10].map(sides => ({
        label: sides === 4 ? 'Damage' : 'Amp damage', dice: rank + 2, sides, type: 'mental',
      })) : []
    case 'Imaginary Weapon':
      return rank >= 1 ? [
        { label: 'Damage', dice: rank + 1, sides: 6, type: 'force' },
        { label: 'Amp damage', dice: 2 * rank, sides: 6, type: 'force' },
      ] : []
    case 'Caustic Blast':
      return rank >= 1 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 1) / 2), sides: 8, type: 'acid',
        note: `Critical failure: ${1 + Math.floor((rank - 1) / 2)} persistent acid` }] : []
    case 'Dragon Breath':
      return rank >= 3 && isDragonBreathEnergy(energyType)
        ? [{ label: 'Damage', dice: 5 + 2 * (rank - 3), sides: 6, type: energyType }] : []
    case 'Electric Arc':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 4, type: 'electricity' }] : []
    case 'Frostbite':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 4, type: 'cold',
        note: `Critical failure: weakness ${rank} to bludgeoning until the start of your next turn` }] : []
    case 'Gouging Claw':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 6, type: 'piercing or slashing',
        additional: { dice: 0, sides: 0, bonus: rank + 1, type: 'persistent bleed' },
        note: 'Double damage and bleed on a critical success' }] : []
    case 'Impaling Spike':
      return rank >= 5 ? [{ label: 'Damage', dice: 8 + 2 * (rank - 5), sides: 6, type: 'piercing' }] : []
    case 'Bone Spray':
      return rank >= 2 ? [{ label: 'Damage', dice: rank, sides: 10, type: 'piercing',
        additional: { dice: 0, sides: 0, bonus: rank - 1, type: 'persistent bleed' } }] : []
    case 'Atomic Blast':
      return rank >= 9 ? [{ label: 'Damage', dice: 5, sides: 12, type: 'bludgeoning',
        components: [{ dice: 5, sides: 12, type: 'fire' }] }] : []
    case 'Cataclysm':
      return rank >= 10 ? [{ label: 'Damage', dice: 3, sides: 10, type: 'acid', components: [
        { dice: 3, sides: 10, type: 'bludgeoning' },
        { dice: 3, sides: 10, type: 'cold' },
        { dice: 3, sides: 10, type: 'electricity' },
        { dice: 3, sides: 10, type: 'bludgeoning' },
        { dice: 3, sides: 10, type: 'bludgeoning' },
        { dice: 3, sides: 10, type: 'fire' },
      ] }] : []
    case 'Divine Immolation':
      return rank >= 5 ? [{ label: 'Damage', dice: 6 + (rank - 5), sides: 6, type: 'fire',
        additional: { label: 'Persistent fire on failure', dice: 2 + (rank - 5), sides: 6, type: 'persistent fire' } }] : []
    case 'Feral Shades':
      return rank >= 2 ? [{ label: 'Damage', dice: rank, sides: 4, type: 'slashing',
        components: [{ dice: rank, sides: 4, type: 'void' }] }] : []
    case 'Overload Systems':
      return rank >= 5 ? [{ label: 'Damage', dice: 7 + (rank - 5), sides: 8, type: 'electricity' }] : []
    case 'Sunburst':
      return rank >= 7 ? [{ label: 'Damage', dice: 8 + (rank - 7), sides: 10, type: 'fire',
        additional: { label: 'Extra damage against undead', dice: 8 + (rank - 7), sides: 10, type: 'vitality' } }] : []
    case 'Fireball':
      return rank >= 3 ? [{ label: 'Damage', dice: 6 + 2 * (rank - 3), sides: 6, type: 'fire' }] : []
    case 'Junkify':
      return rank >= 1 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 1) / 2), sides: 8, type: 'acid' }] : []
    case 'Scrap Spray':
      return rank >= 1 ? [{ label: 'Damage', dice: 1 + 3 * Math.floor((rank - 1) / 2), sides: 6, type: 'bludgeoning, slashing, or piercing' }] : []
    case 'Lightning Bolt':
      return rank >= 3 ? [{ label: 'Damage', dice: rank + 1, sides: 12, type: 'electricity' }] : []
    case 'Chain Lightning':
      return rank >= 6 ? [{ label: 'Damage', dice: rank + 2, sides: 12, type: 'electricity' }] : []
    case 'Howling Blizzard':
      return rank >= 5 ? [{ label: 'Damage', dice: 10 + 2 * (rank - 5), sides: 6, type: 'cold' }] : []
    case 'Glacial Skewer':
      return rank >= 4 ? [{ label: 'Damage', dice: rank, sides: 10, type: 'cold', components: [
        { dice: rank, sides: 4, type: 'piercing' },
      ] }] : []
    case 'Force Barrage': {
      if (rank < 1) return []
      const perAction = 1 + Math.floor((rank - 1) / 2)
      return [1, 2, 3].map(actions => ({ label: `${actions} action${actions > 1 ? 's' : ''}`, dice: actions * perAction,
        sides: 4, bonus: actions * perAction, type: 'force' }))
    }
    case 'Force Bolt': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [{ label: 'Damage', dice, sides: 4, bonus: dice, type: 'force' }]
    }
    case 'Shatter':
      return rank >= 2 ? [{ label: 'Damage', dice: rank, sides: 10, type: 'sonic' }] : []
    case 'Breath of Life':
      return rank >= 5 ? [{ label: 'Healing', dice: 5 + Math.floor((rank - 5) / 2), sides: 8, type: 'HP' }] : []
    case 'Divine Decree':
      return rank >= 7 ? [{ label: 'Damage', dice: rank, sides: 10, type: 'spirit' }] : []
    case 'Vampiric Feast':
      return rank >= 3 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'void' }] : []
    case 'Vampiric Exsanguination':
      return rank >= 6 ? [{ label: 'Damage', dice: 12 + 2 * (rank - 6), sides: 6, type: 'void' }] : []
    case 'Incarnate Ancient Specter':
      return rank >= 7 ? [{ label: 'Departure damage', dice: 4, sides: 6, type: 'persistent bleed' }] : []
    case 'Blood Vendetta':
      return rank >= 2 ? [{ label: 'Persistent damage', dice: 2 + 2 * Math.floor((rank - 2) / 2),
        sides: 6, type: 'bleed' }] : []
    case 'Phantom Pain':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 4, type: 'mental',
        additional: { dice: rank, sides: 4, type: 'persistent mental' } }] : []
    case 'Eldritch Wrath':
      return rank >= 4 ? [{ label: 'Damage', dice: rank - 1, sides: 12, type: 'mental' }] : []
    case 'Slice Reality':
      return rank >= 6 ? [{ label: 'Damage', dice: rank + 1, sides: 8, type: 'void' }] : []
    case 'Curse of Death': {
      if (rank < 5) return []
      const heightened = rank - 5
      const outcomes = [4, 8, 12].map((dice, index) => ({
        label: `Stage ${index + 1}`, dice: dice + heightened,
      }))
      return [{ label: 'Damage', dice: outcomes[2].dice, sides: 6, type: 'void', outcomes }]
    }
    case 'Death Sentence':
      return rank >= 7 ? [{ label: 'Damage', dice: rank + 4, sides: 10, type: 'spirit' }] : []
    case 'Call Cosmos': {
      if (rank < 9) return []
      const dice = rank >= 10 ? 7 : 5
      return [{ label: 'Damage', dice, sides: 12, type: 'cold',
        additional: { dice, sides: 12, type: 'fire' } }]
    }
    case 'Quantum Negation':
      return rank >= 10 ? [
        { label: 'Target level 13 or lower', dice: 0, sides: 0, bonus: 9999, type: 'untyped damage',
          note: 'Reduce Will save success by one step; target reduced to 0 HP ceases to exist; immune for 1 minute' },
        { label: 'Target level 14-16', dice: 25, sides: 10, type: 'untyped damage',
          note: 'Target reduced to 0 HP ceases to exist; immune for 1 minute' },
        { label: 'Target level 17 or higher', dice: 20, sides: 10, type: 'untyped damage',
          note: 'Target reduced to 0 HP dies instantly; immune for 1 minute' },
      ] : []
    case 'Needle Darts':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 2, sides: 4, type: 'piercing',
        additional: { label: 'Critical hit persistent', dice: 0, sides: 0, bonus: rank, type: 'bleed' } }] : []
    case 'Telekinetic Projectile':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 6, type: 'B/P/S' }] : []
    case 'Injury Echo': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [{ label: 'Damage', dice, sides: 8, type: 'B/P/S',
        additional: { label: 'Conditional persistent bleed', dice, sides: 4, type: 'bleed' } }]
    }
    case 'Haunting Hymn':
      return rank >= 1 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 1) / 2), sides: 8, type: 'sonic' }] : []
    case 'Bonewall Bulwark':
      return rank >= 3 ? [{ label: 'Wall attack', dice: rank, sides: 10, type: 'bludgeoning' }] : []
    case "Moth's Supper":
      return rank >= 3 ? [{ label: '10-minute healing', dice: rank - 1, sides: 4, type: 'HP',
        additional: { label: 'Treat Wounds bonus', dice: 2 * (rank - 1), sides: 4, type: 'HP' } }] : []
    case 'Grim Tendrils':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 4, type: 'void',
        additional: { dice: 0, sides: 0, bonus: rank, type: 'persistent bleed' } }] : []
    case 'Shadow Army':
      return rank >= 10 ? [{ label: 'Damage', dice: 3, sides: 10, type: 'mental',
        additional: { dice: 3, sides: 10, type: 'bludgeoning' } }] : []
    case 'Blood Runs Cold':
      return rank >= 2 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 2) / 2), sides: 6, type: 'persistent cold' }] : []
    case 'Bloodspray Curse': {
      if (rank < 4) return []
      const dice = 2 + Math.floor((rank - 4) / 2)
      return [{ label: 'Strike bonus', dice, sides: 6, type: 'piercing or slashing',
        additional: { dice, sides: 6, type: 'persistent bleed (failure only)' } }]
    }
    case 'Blood-Feasting Breath':
      return rank >= 5 ? [{ label: 'Damage', dice: rank, sides: 6, type: 'void' }] : []
    case "Poltergeist's Fury":
      return rank >= 6 ? [{ label: 'Damage', dice: rank, sides: 4, type: 'piercing' }] : []
    case 'Devouring Void':
      return rank >= 7 ? [{ label: 'Damage', dice: rank, sides: 8, type: 'void' }] : []
    case 'Canticle of Everlasting Grief':
      return rank >= 8 ? [{ label: 'Damage', dice: 10, sides: 6, type: 'mental' }] : []
    case 'Vampiric Revelry':
      return rank >= 9 ? [{ label: 'Damage', dice: 12, sides: 6, type: 'void' }] : []
    case 'Necrotize':
      return rank >= 6 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'void' }] : []
    case 'Phantasmal Calamity':
      return rank >= 6 ? [{ label: 'Damage', dice: 11 + 2 * (rank - 6), sides: 6, type: 'mental' }] : []
    case 'Tear the Veil':
      return rank >= 10 ? [{ label: 'Damage', dice: 5, sides: 12, type: 'void' }] : []
    case 'Whispers of the Void': {
      if (rank < 4) return []
      const success = 2 + Math.floor((rank - 4) / 2)
      return [{ label: 'Damage', dice: success, sides: 8, type: 'persistent void' }]
    }
    case 'Grisly Growths':
      return rank >= 5 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'piercing' }] : []
    case 'Execute':
      return rank >= 7 ? [{ label: 'Damage', dice: 0, sides: 0, bonus: 10 * rank, type: 'vitality or void' }] : []
    case 'Desiccate':
      return rank >= 8 ? [{ label: 'Damage', dice: 10 + rank - 8, sides: 10, type: 'void' }] : []
    case 'Stop Heart':
      return rank >= 8 ? [{ label: 'Damage', dice: 10 + rank - 8, sides: 10, type: 'void' }] : []
    case 'Massacre':
      return rank >= 9 ? [{ label: 'Success', dice: rank >= 10 ? 10 : 9, sides: 6, type: 'void' }] : []
    case 'Entropy Strike':
      return rank >= 3 ? [{ label: 'Damage', dice: rank + 2, sides: 8, type: 'void',
        additional: { label: 'Tech creature persistent', dice: rank - 1, sides: 6, type: 'persistent acid' },
        note: 'Double damage on a critical hit' }] : []
    case 'Supercharge Weapon':
      return rank >= 1 ? [{ label: 'Extra damage', dice: 1 + Math.floor((rank - 1) / 2), sides: 6, type: 'weapon damage type',
        note: 'Added to the next Strike with the chosen weapon' }] : []
    case 'Supercharge Prism':
      return rank >= 5 ? [
        { label: 'Damage', dice: rank + 1, sides: 6, type: 'force',
          note: '20-foot line; Reflex save. Critical success: unaffected; success: half damage; failure: full damage; critical failure: double damage' },
        { label: 'Temporary HP', dice: rank + 1, sides: 6, type: 'temporary HP',
          note: '20-foot line; granted to allies in the area for 1 minute' },
      ] : []
    case 'Magnetic Tuning':
      return rank >= 3 ? [{ label: 'Magnetic Tuning', dice: 3 + Math.floor((rank - 3) / 2), sides: 8,
        type: 'bludgeoning', note: 'On casting and the first Sustain each subsequent round; spell attack roll against one creature in the emanation' }] : []
    case 'Repair Protocols':
      return rank >= 1 ? [
        { label: 'One construct', dice: rank, sides: 8, type: 'HP' },
        { label: 'Two constructs (each)', dice: rank, sides: 4, type: 'HP' },
      ] : []
    case 'Bonding Charge':
      return rank >= 3 ? [{ label: 'Damage', dice: 3 + Math.floor((rank - 3) / 2), sides: 12, type: 'electricity',
        note: '15-foot line between you and your tech minion; basic Reflex save' }] : []
    case 'Rocket Dash':
      return rank >= 6 ? [{ label: 'Damage', dice: 6 + 2 * Math.floor((rank - 6) / 2), sides: 12, type: 'fire',
        additional: { label: 'Critical failure persistent', dice: 2 + Math.floor((rank - 6) / 2), sides: 6, type: 'persistent fire' } }] : []
    case 'Void Warp':
      return rank >= 1 ? [{ label: 'Damage', dice: rank + 1, sides: 4, type: 'void' }] : []
    case 'Deathly Scream':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 4, type: 'mental' }] : []
    case 'Blood Infusion':
      return rank >= 1 ? [{ label: 'Failure damage', hideLabel: true, dice: rank, sides: 6, type: 'persistent bleed',
        note: `Success: ${rank} persistent bleed; critical failure: ${2 * rank}d6 persistent bleed` }] : []
    case 'Bloody Tendrils':
      return rank >= 3 ? [{ label: 'Damage', dice: 1 + Math.floor((rank - 3) / 3), sides: 12, type: 'bludgeoning' }] : []
    case 'Blossoming Gore':
      return rank >= 5 ? [{ label: 'Persistent bleed', hideLabel: true, dice: 0, sides: 0, bonus: 10 + 2 * (rank - 5), type: 'persistent bleed' }] : []
    case 'Bone Spear':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'piercing' }] : []
    case 'Bony Barrage':
      return rank >= 2 ? [{ label: 'Damage', dice: rank + 0, sides: 10, type: 'piercing' }] : []
    case 'Necrotic Bomb':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 12, type: 'void' }] : []
    case 'Song of the Soul':
      return rank >= 1 ? [{ label: 'Healing', hideLabel: true, dice: rank, sides: 8, type: 'HP' }] : []
    case 'Zombie Horde':
      return rank >= 3 ? [{ label: 'Damage', dice: rank, sides: 4, type: 'bludgeoning' }] : []
    case 'Eclipse Burst':
      return rank >= 7 ? [{ label: 'Damage', dice: rank + 1, sides: 10, type: 'cold',
        additional: { label: 'Void damage to living creatures', dice: rank + 1, sides: 4, type: 'void' } }] : []
    case 'Harm':
      return rank >= 1 ? [{ label: 'Damage', dice: rank, sides: 8, type: 'void' }] : []
    case 'Qi Blast':
      return rank >= 3 ? [2 + (rank - 3), 3 + 2 * (rank - 3), 4 + 2 * (rank - 3)]
        .map((dice, index) => ({ label: `${index + 1}-action damage`, dice, sides: 6, type: 'force' })) : []
    case "Wronged Monk's Wrath": {
      if (rank < 5) return []
      const steps = Math.floor((rank - 5) / 2)
      return [2 + steps, 3 + 2 * steps, 4 + 2 * steps].flatMap((dice, index) => [
        { label: `${index + 1}-action force damage`, dice, sides: 6, type: 'force' },
        { label: `${index + 1}-action electricity damage`, dice, sides: 12, type: 'electricity' },
      ])
    }
    case 'Garden of Healing':
      return rank >= 1 ? [{ label: 'Healing', dice: rank, sides: 4, type: 'HP' }] : []
    case 'Earth\'s Bile': {
      if (rank < 1) return []
      const dice = 1 + Math.floor((rank - 1) / 2)
      return [{ label: 'Fire damage', dice, sides: 4, type: 'fire' }, { label: 'Bludgeoning damage', dice, sides: 4, type: 'bludgeoning' },
        { label: 'Persistent fire damage', dice: 0, sides: 0, bonus: dice, type: 'persistent fire' }]
    }
    case 'Discomfiting Whisper':
      return rank >= 1 ? [{ label: 'Failure damage', dice: 1 + Math.floor((rank - 1) / 2), sides: 6, type: 'void' }] : []
    case 'Crown of Prophets':
      return rank >= 1 ? [{ label: 'Toxic Prophecy damage', dice: 1 + rank, sides: 4, type: 'poison' }] : []
    case 'Ki Cutting Sight':
      return rank >= 3 ? [{ label: 'Precision damage', dice: 4 + (rank - 3), sides: 10, type: 'slashing' }] : []
    case "Shadow's Web":
      return rank >= 7 ? [{ label: 'Damage', dice: 14 + 2 * (rank - 7), sides: 4, type: 'void' }] : []
    case 'Qi Form':
      return rank >= 9 ? [{ label: 'Corona damage', dice: 2, sides: 6, type: 'force, spirit, vitality, or void' }] : []
    case 'Eradicate Undeath':
      return rank >= 4 ? [{ label: 'Damage', dice: rank, sides: 12, type: 'vitality' }] : []
    case 'Rebuke Death':
      return rank >= 1 ? ['1-action healing', '2-action healing', '3-action healing']
        .map(label => ({ label, dice: rank + 2, sides: 6, type: 'HP' })) : []
    case 'Heal':
      return rank >= 1 ? [
        { label: '1-action healing', dice: rank, sides: 8, type: 'HP' },
        { label: '2-action healing', dice: rank, sides: 8, bonus: 8 * rank, type: 'HP' },
        { label: '3-action healing', dice: rank, sides: 8, type: 'HP' },
      ] : []
    case 'Lay on Hands':
      return rank >= 1 ? [{ label: 'Healing', dice: 0, sides: 0, bonus: 6 * rank, type: 'HP' }] : []
    case 'Harmonize Self':
      return rank >= 2 ? [{ label: 'Healing', dice: 0, sides: 0, bonus: 8 * (rank - 1), type: 'HP' }] : []
    case 'Sun Blade':
      return rank >= 2 ? [{ label: 'Damage', dice: rank - 1, sides: 4, type: 'fire' }] : []
    case 'Heal Animal':
    case 'Heal Companion':
      return rank >= 1 ? [
        { label: '1-action healing', dice: rank, sides: name === 'Heal Animal' ? 8 : 10, type: 'HP' },
        { label: '2-action healing', dice: rank, sides: name === 'Heal Animal' ? 8 : 10, bonus: 8 * rank, type: 'HP' },
      ] : []
    case 'Soothing Mist':
      return rank >= 2 ? [{ label: 'Healing or damage', dice: rank, sides: 8, type: '', hideLabel: true }] : []
    case 'Slime Spit':
      return rank >= 1 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'poison' }] : []
    case 'Inject Nanobots':
    case 'Inject Nanobot':
      return rank >= 2 ? [{ label: 'Damage', dice: 2 * rank, sides: 6, type: 'acid',
        note: 'Critical hit: double damage' }] : []
    case 'Caustic Conversion': {
      if (rank < 2) return []
      const heightened = Math.floor((rank - 2) / 2)
      return [{ label: 'Damage', dice: 3 + 2 * heightened, sides: 8, type: 'acid',
        additional: { dice: 1 + heightened, sides: 6, type: 'persistent acid' } }]
    }
    case 'Corrosive Haze':
      return rank >= 6 ? [{ label: 'Damage', dice: rank, sides: 8, type: 'acid',
        additional: { label: 'Persistent', dice: rank - 5, sides: 6, type: 'persistent acid' } },
      { label: 'Unattended objects', dice: rank - 3, sides: 8, type: 'acid' }] : []
    case 'Warning Stripes':
      return [{ label: 'Damage', dice: 2 + Math.floor((Math.max(rank, 3) - 3) / 2), sides: 8, type: 'poison' }]
    case "Ranger's Bramble":
      return rank >= 3 ? [{ label: 'Damage', dice: 2 + rank - 3, sides: 4, type: 'persistent bleed' }] : []
    case 'Gluttonous Growth':
      return rank >= 5 ? [{ label: 'Damage', dice: 4 + 2 * (rank - 5), sides: 6, type: 'piercing' }] : []
    case 'Pulverizing Wake':
      return rank >= 5 ? [
        { label: 'Strike bonus', dice: 3, sides: 8, type: 'sonic', hideLabel: true },
        { label: 'Cone', dice: 6 + rank - 5, sides: 8, type: 'sonic', hideLabel: true },
      ] : []
    default:
      return cantripDamage(name, rank)
  }
}

// Cantrip damage by heightened rank: [base dice, dice added per step, rank step, sides, type]
const CANTRIP_DAMAGE: Record<string, [number, number, number, number, string]> = {
  'Astral Rain': [4, 1, 1, 4, 'bludgeoning or piercing'],
  'Buzzing Bites': [1, 1, 1, 4, 'piercing'],
  'Clinging Ice': [1, 1, 1, 4, 'cold'],
  'Cosmic Cannon': [2, 1, 1, 4, 'force'],
  'Daze': [1, 1, 2, 6, 'mental'],
  'Divine Lance': [2, 1, 1, 4, 'spirit'],
  'Eldritch Lance': [2, 1, 1, 6, 'mental'],
  'Emoticon': [2, 1, 1, 4, 'bludgeoning or force'],
  'Forbidden Thought': [2, 1, 1, 6, 'mental'],
  'Gale Blast': [1, 1, 1, 6, 'bludgeoning'],
  'Ghostly Shift': [2, 1, 2, 6, 'force (amp only)'],
  'Murmuration': [1, 1, 1, 4, 'piercing or sonic'],
  'Pact Broker': [2, 1, 1, 4, 'mental'],
  'Phase Bolt': [3, 1, 1, 4, 'piercing'],
  'Ricochet': [2, 1, 1, 4, 'bludgeoning or slashing'],
  'Scatter Scree': [2, 1, 1, 4, 'bludgeoning'],
  'Spirit Object': [2, 2, 1, 4, 'weapon damage type'],
  'Spout': [2, 1, 1, 4, 'bludgeoning'],
  'Timber': [2, 1, 1, 4, 'bludgeoning'],
  'Trade Death for Life': [1, 1, 1, 4, 'void'],
  'Vitality Lash': [2, 1, 1, 6, 'vitality'],
}

function cantripDamage(name: string, rank: number): Damage[] {
  const formula = CANTRIP_DAMAGE[name]
  if (!formula || rank < 1) return []
  const [base, added, step, sides, type] = formula
  return [{ label: 'Damage', dice: base + added * Math.floor((rank - 1) / step), sides, type }]
}

export function rollSpellDamage({ dice, sides, bonus = 0, minimum }: Damage) {
  const result = Array.from({ length: dice }, () => Math.floor(Math.random() * sides) + 1)
    .reduce((sum, roll) => sum + roll, bonus)
  return minimum === undefined ? result : Math.max(minimum, result)
}

export function rollTreehealerHealing() {
  const target = rollSpellDamage({ label: 'Healing', dice: 7, sides: 8, bonus: 56, type: 'HP' })
  return { target, self: Math.floor(target / 2) }
}

const WARP_WORLD_EFFECTS = [
  { name: 'Supernova', type: 'fire', persistent: 'electricity', note: 'Critical failure: double damage and dazzled for 1 round.' },
  { name: 'Earthquake', type: 'bludgeoning', note: 'Critical failure: double damage and knocked prone.' },
  { name: 'Inferno', type: 'fire', note: 'Everything in the aura is concealed by smoke for 1 round. Critical failure: double damage and sickened 1.' },
  { name: 'Eldritch Storm', type: 'sonic', persistent: 'mental', note: 'Critical failure: double damage and confused for 1 round.' },
  { name: 'Flash Freeze', type: 'cold', note: 'Critical failure: double damage and slowed 1 for 1 round.' },
  { name: 'Radioactive Blast', type: 'bludgeoning', persistent: 'fire',
    note: 'Critical failure: double damage and persistent poison damage; fatigued while persistent poison damage lasts.' },
] as const

export function rollWarpWorld(rank: number) {
  const index = Math.floor(Math.random() * WARP_WORLD_EFFECTS.length)
  const effect = WARP_WORLD_EFFECTS[index]
  const persistentDice = rank - 3
  const damage = rollSpellDamage({ label: 'Damage', dice: rank, sides: 12, type: effect.type })
  const persistent = 'persistent' in effect
    ? rollSpellDamage({ label: 'Persistent', dice: persistentDice, sides: 6, type: effect.persistent }) : undefined
  const poison = index === 5
    ? rollSpellDamage({ label: 'Critical failure persistent', dice: persistentDice, sides: 6, type: 'poison' }) : undefined
  return { index, damage, persistent, poison }
}

export function WarpWorldRoll({ rank }: { rank: number }) {
  const [result, setResult] = useState<ReturnType<typeof rollWarpWorld>>()
  const effect = result && WARP_WORLD_EFFECTS[result.index]
  return <span>
    <button type="button" className="spell-action-button" aria-label={result ? 'Hide Warp World result' : 'Roll Warp World'}
      title={`Two Actions; roll a Warp World effect and ${rank}d12 damage`}
      onClick={() => setResult(result ? undefined : rollWarpWorld(rank))}>
      {result && effect ? <span aria-live="polite">{effect.name}: {result.damage} {effect.type}
        {'persistent' in effect && result.persistent !== undefined && <>; {result.persistent} persistent {effect.persistent}</>}
        {result.poison !== undefined && <>; critical failure: {result.poison} persistent poison</>}
        {' '}{effect.note}</span> : <><ActionIcon actions="Two Actions" /><small>{rank}d12 damage</small></>}
    </button>
  </span>
}

export function rollChromaticRay(rank: number) {
  const first = Math.floor(Math.random() * (rank >= 6 ? 8 : 4))
  const intense = first === 7
  const color = intense ? Math.floor(Math.random() * 7) : first
  const bonus = rank >= 6 ? 10 : 0
  const effects = [
    `Red: ${30 + bonus} fire damage`,
    `Orange: ${40 + bonus} acid damage`,
    `Yellow: ${50 + bonus} electricity damage`,
    `Green: ${25 + bonus} poison damage; Fortitude save or enfeebled 1 for 1 minute (enfeebled 2 on critical failure)`,
    'Blue: flesh to stone; critical hit also causes clumsy 1 while slowed',
    'Indigo: confusion; warp mind on a critical hit',
    'Violet: slowed for 1 minute; Will save or teleported 120 feet away',
  ]
  return { color, intense, effect: effects[color] }
}

export function ChromaticRayRoll({ rank, damageBonus = 0 }: { rank: number; damageBonus?: number }) {
  const [result, setResult] = useState<ReturnType<typeof rollChromaticRay>>()
  return <span>
    <button type="button" className="spell-action-button" aria-label={result ? 'Hide Chromatic Ray result' : 'Roll Chromatic Ray'}
      title={`Two Actions; roll 1d${rank >= 6 ? 8 : 4} for Chromatic Ray`}
      onClick={() => setResult(result ? undefined : rollChromaticRay(rank))}>
      {result ? <span aria-live="polite">{result.intense && <>Intense Color: dazzled until the end of your next turn (blinded on a critical hit); </>}
        {result.effect.replace(/^(Red|Orange|Yellow|Green): (\d+)/,
          (_, color: string, value: string) => `${color}: ${Number(value) + damageBonus}`)}</span>
        : <ActionIcon actions="Two Actions" />}
    </button>
  </span>
}

function withPharasmaBoon(damage: Damage, name: string, rank: number, c?: Character): Damage {
  if (!c || rank < 1 || !hasDivineIntercession(c, 'Pharasma', 'moderate-boon')
    || !/^(?:HP|vitality)$/i.test(damage.type) || name === 'Repair Protocols') return damage
  return { ...damage, bonus: (damage.bonus ?? 0) + rank }
}

export function spellActionRolls(name: string, rank: number, entry?: ContentEntry, spellcastingModifier?: number, tradition?: string, c?: Character) {
  const rolls = spellDamage(name, rank, spellcastingModifier,
    typeof entry?.data.dragon_breath_energy === 'string' ? entry.data.dragon_breath_energy : undefined, tradition)
    .map(damage => withPharasmaBoon(damage, name, rank, c))
  if (name === 'Dragon Turret') return rolls.map(damage => ({ damage, actions: 'Three Actions' }))
  if (/^Garden of the Green Man's Growth$/i.test(name))
    return rolls.map(damage => ({ damage, actions: 'Three Actions' }))
  if (name === 'Supercharge Prism') return rolls.map(damage => ({ damage, actions: 'Two Actions' }))
  if (name === 'Boneshaker') return rolls.map(damage => ({ damage, actions: 'Two Actions or Three Actions' }))
  if (name === 'Sun Blade') return rolls.map(damage => ({ damage, actions: 'Two Actions' }))
  if (name === 'Lay on Hands') return rolls.map(damage => ({ damage, actions: 'Single Action' }))
  if (name === 'Harmonize Self') return rolls.map(damage => ({ damage, actions: 'Single Action' }))
  if (name === "Vindicator's Mark") return rolls.map((damage, index) => ({ damage, actions: index === 0 ? 'Two Actions' : 'One Action' }))
  if (name === 'Vampiric Revelry') return rolls.map(damage => ({ damage, actions: 'Two Actions' }))
  if (name === 'Splinter Volley') return rolls.flatMap(damage => [
    { damage: { ...damage, label: '2-action damage' }, actions: 'Two Actions' },
    { damage: { ...damage, label: '3-action damage per target' }, actions: 'Three Actions' },
  ])
  if (name === "Wronged Monk's Wrath") return rolls.map((damage, index) => ({ damage, actions: ['One Action', 'Two Actions', 'Three Actions'][Math.floor(index / 2)] }))
  if (name === 'Qi Blast' || name === 'Soul Cutter') return rolls.map((damage, index) => ({ damage, actions: ['One Action', 'Two Actions', 'Three Actions'][index] }))
  if (name === 'Harm') return rolls.flatMap(damage =>
    ['One Action', 'Two Actions', 'Three Actions'].map((actions, index) =>
      ({ damage: { ...damage, label: `${index + 1}-action damage` }, actions })))
  if (name === 'Heal' || name === 'Heal Animal' || name === 'Heal Companion' || name === 'Rebuke Death' || name === 'Blazing Bolt') return rolls.map((damage, index) => ({
    damage, actions: ['One Action', 'Two Actions', 'Three Actions'][index],
  }))
  const actions = entry?.data.actions
  return typeof actions === 'string' && /^(?:(?:single|one|two|three|free) actions?|reaction)$/i.test(actions)
    ? rolls.map(damage => ({ damage, actions })) : []
}

function rollDamage(damage: Damage): DamageResult {
  if (damage.outcomes) {
    const dice = Array.from({ length: damage.dice }, () => Math.floor(Math.random() * damage.sides) + 1)
    return damage.outcomes.map(outcome => dice.slice(0, outcome.dice).reduce((sum, roll) => sum + roll, 0))
  }
  const primary = rollSpellDamage(damage.combineComponents ? { ...damage, minimum: undefined } : damage) * (damage.multiplier ?? 1)
  if (damage.components) return [primary, ...damage.components.map(component =>
    rollSpellDamage({ label: damage.label, ...component }) * (component.multiplier ?? 1))]
  return damage.additional ? { primary, additional: rollSpellDamage({ label: damage.label, ...damage.additional }) } : primary
}

function DamageResultText({ damage, result, showPrimaryLabel = true, separator = '; ' }: {
  damage: Damage; result: DamageResult; showPrimaryLabel?: boolean; separator?: string
}) {
  return Array.isArray(result) ? damage.components
    ? <> {(() => {
      const components = [{ type: damage.type, displayType: damage.type, groupType: damage.type, criticalBonus: false }, ...damage.components]
      const totals = damage.combineComponents ? components.reduce<{ type: string; displayType: string; value: number; criticalBonus: number }[]>((groups, component, index) => {
        const groupType = component.groupType ?? component.type
        const group = groups.find(item => damageGroupingType(item.type) === damageGroupingType(groupType))
        if (group) {
          group.value += result[index]
          if (component.criticalBonus) group.criticalBonus += result[index]
        } else groups.push({ type: groupType, displayType: component.displayType ?? component.type,
          value: result[index], criticalBonus: component.criticalBonus ? result[index] : 0 })
        return groups
      }, []) : components.map((component, index) => ({ type: component.type, displayType: component.displayType ?? component.type, value: result[index], criticalBonus: 0 }))
      if (damage.combineComponents && damage.minimum !== undefined)
        totals[0].value = Math.max(damage.minimum, totals[0].value - totals[0].criticalBonus) + totals[0].criticalBonus
      return totals.map((component, index) =>
        <span key={index}>{index > 0 && separator}{component.value} {component.displayType.replace(/\s+splash$/i, ' (Splash)')}
          {damage.targetComponents !== undefined && index < damage.targetComponents && ' (Target)'}</span>)
    })()}</>
    : <> {damage.outcomes?.map((outcome, index) =>
      <span key={outcome.label}>{index > 0 && '; '}{outcome.label}: {result[index]} {damage.type}</span>)}</>
    : <> {showPrimaryLabel && damage.additional?.label && `${damage.label}: `}{typeof result === 'number' ? result : result.primary} {damage.type}
      {typeof result !== 'number' && damage.additional && <>{damage.additional.label ? `; ${damage.additional.label}: ` : ' + '}{result.additional} {damage.additional.type}</>}</>
}

function damageFormula(damage: Damage) {
  const formula = (damage.outcomes ? `${damage.outcomes.map(outcome => `${outcome.dice}d${damage.sides}`).join(' / ')} ${damage.type}`
    : damage.dice > 0
    ? `${damage.dice}d${damage.sides}${damage.bonus ? `${damage.bonus > 0 ? '+' : ''}${damage.bonus}` : ''} ${damage.type}`
    : `${damage.bonus ?? 0} ${damage.type}`).trimEnd()
  return damage.multiplier && damage.multiplier !== 1 ? `${damage.multiplier} × (${formula})` : formula
}

function damageTitle(damage: Damage) {
  const target = (index: number) => damage.targetComponents !== undefined && index < damage.targetComponents ? ' (Target)' : ''
  return `${damage.label}: ${damageFormula(damage)}${target(0)}${damage.additional ? `${damage.additional.label ? `; ${damage.additional.label}: ` : ' + '}${damage.additional.dice ? `${damage.additional.dice}d${damage.additional.sides}${damage.additional.bonus ? `+${damage.additional.bonus}` : ''}` : damage.additional.bonus ?? 0} ${damage.additional.type}` : ''}${damage.components?.map((component, index) => ` + ${damageFormula({ label: '', ...component, type: component.displayType ?? component.type })}${target(index + 1)}`).join('') ?? ''}${damage.bloodRageBleed ? `; Rage: ${damage.bloodRageBleed} persistent bleed` : ''}${damage.note ? `; ${damage.note}` : ''}`
}

function spellDamageDisplay(damage: Damage): Damage {
  const capitalize = (value: string) => /^persistent [a-z]+$/i.test(value)
    ? value.replace(/\b[a-z]/gi, letter => letter.toUpperCase()) : /^piercing or slashing$/i.test(value)
      ? 'Piercing/Slashing' : /^bludgeoning, slashing, or piercing$/i.test(value)
        ? 'Bludgeoning/Slashing/Piercing' : value.replace(/^./, letter => letter.toUpperCase())
  return { ...damage, type: capitalize(damage.type),
    additional: damage.additional && { ...damage.additional, type: capitalize(damage.additional.type) },
    components: damage.components?.map(component => ({ ...component, type: capitalize(component.type),
      displayType: component.displayType && capitalize(component.displayType) })) }
}

function mergeBloodRageBleed(damage: Damage, higherRolledBleed = false): Damage {
  const extra = damage.additional
  if (!damage.bloodRageBleed || !extra || extra.label || extra.dice !== 0 && !higherRolledBleed
    || extra.type.toLowerCase() !== 'persistent bleed') return damage
  return { ...damage, bloodRageBleed: undefined,
    additional: extra.dice > 0 ? { ...extra, minimum: Math.max(extra.minimum ?? 0, damage.bloodRageBleed) }
      : { ...extra, bonus: Math.max(extra.bonus ?? 0, damage.bloodRageBleed) } }
}

function spellRollFormula(damage: Damage, higherRolledBleed = false) {
  const display = spellDamageDisplay(mergeBloodRageBleed(damage, higherRolledBleed))
  const extra = display.additional
  if (display.bloodRageBleed && extra && !extra.label && extra.dice > 0 && extra.type === 'Persistent Bleed') {
    const primary = damageTitle({ ...display, note: undefined, bloodRageBleed: undefined, additional: undefined })
    const formula = damage.label === 'Damage' || damage.hideLabel ? primary.slice(damage.label.length + 2) : primary
    const bleed = `${extra.dice}d${extra.sides}${extra.bonus ? `+${extra.bonus}` : ''}`
    return `${formula} + ${bleed} or ${display.bloodRageBleed} Persistent Bleed`
  }
  const title = damageTitle({ ...display, note: undefined, bloodRageBleed: undefined,
    additional: display.additional?.label ? undefined : display.additional })
  const formula = damage.label === 'Damage' || damage.hideLabel ? title.slice(damage.label.length + 2) : title
  return display.bloodRageBleed ? `${formula} + ${display.bloodRageBleed} Persistent Bleed`
    : formula
}

function baseSpellDamage(damage: Damage, name: string): Damage {
  const additional = damage.additional?.label && /\bcritical\b/i.test(damage.additional.label)
    ? undefined : damage.additional
  const components = damage.components?.filter(component => !/\bcritical\b/i.test(component.type))
  const combined = COMBINED_CONDITIONAL_SPELLS.has(name)
  return { ...damage, additional: combined && additional ? { ...additional, label: undefined } : additional,
    ...(combined && additional?.label ? { note: [damage.note, additional.label].filter(Boolean).join('; ') } : {}),
    components: components?.length ? components : undefined }
}

function withBloodRage(damage: Damage, bonus: number, name: string): Damage {
  if (!bonus || /persistent|trigger|terrain|dismiss|turn damage|healing/i.test(damage.label)) return damage
  const physical = damage.physicalAttack || /\b(?:bludgeoning|piercing|slashing|b\/p\/s)\b/i.test(damage.type)
  const split = name === 'Magnetic Acceleration' && damage.components?.length === 1 ? Math.trunc(bonus / 2) : 0
  return { ...damage, bonus: (damage.bonus ?? 0) + bonus - split,
    ...(split ? { components: damage.components?.map(component => ({ ...component, bonus: (component.bonus ?? 0) + split })) } : {}),
    ...(physical ? { bloodRageBleed: Math.floor(bonus / 2) } : {}) }
}

export function DamageRoll({ name, damage, actions, showLabel, showFormula, disabled, onRoll, toggleResult = false, preserveDamage = false, showNote = false, buttonText, buttonLabel, resultOnButton = false, omitDamageLabel = false, hideTitle = false, formulaNote }: {
  name: string; damage: Damage; actions?: string; showLabel?: boolean; disabled?: boolean; onRoll?: () => void
  showFormula?: boolean; toggleResult?: boolean; preserveDamage?: boolean; showNote?: boolean; buttonText?: string; buttonLabel?: string; resultOnButton?: boolean; omitDamageLabel?: boolean; hideTitle?: boolean; formulaNote?: string
}) {
  const [result, setResult] = useState<DamageRollState>()
  const { higherBloodRageBleed } = getSettings()
  const snapshot = hasDamageSnapshot(result)
  const displayedDamage = snapshot ? result.damage : damage
  const rawResult = snapshot ? result.result : result
  const rolledBleed = omitDamageLabel && displayedDamage.bloodRageBleed && displayedDamage.additional
    && !displayedDamage.additional.label && displayedDamage.additional.dice > 0
    && displayedDamage.additional.type.toLowerCase() === 'persistent bleed'
    && rawResult && !Array.isArray(rawResult) && typeof rawResult === 'object'
  const mergedDamage = omitDamageLabel ? mergeBloodRageBleed(displayedDamage, higherBloodRageBleed) : displayedDamage
  const displayedResult = rawResult && !Array.isArray(rawResult) && typeof rawResult === 'object'
    && displayedDamage.bloodRageBleed && !mergedDamage.bloodRageBleed
    ? { ...rawResult, additional: mergedDamage.additional?.minimum !== undefined
      ? Math.max(rawResult.additional, mergedDamage.additional.minimum)
      : mergedDamage.additional?.bonus ?? rawResult.additional } : rawResult
  const title = damageTitle(damage)
  const omitLabel = omitDamageLabel && (damage.label === 'Damage' || damage.hideLabel)
  const formulaDamage = omitDamageLabel ? spellDamageDisplay(damage) : damage
  const resultDamage = omitDamageLabel ? spellDamageDisplay(mergedDamage) : displayedDamage
  const formulaTitle = damageTitle({ ...damage, note: undefined })
  const formula = omitDamageLabel ? spellRollFormula(damage, higherBloodRageBleed)
    : `${formulaTitle}${/\b(?:damage|HP)\b/i.test(damage.type) ? '' : ' damage'}`
  const visibleFormula = formulaNote ? `${formulaNote}; ${formula}` : formula
  return <span onClickCapture={event => { if (event.currentTarget.closest('summary')) event.preventDefault() }}
    onClick={event => { if (event.currentTarget.closest('summary')) event.stopPropagation() }}>
    <button type="button" disabled={disabled && !(toggleResult && result !== undefined)} className={actions ? 'spell-action-button' : undefined}
      aria-label={toggleResult && result !== undefined ? `Hide ${name}: ${damage.label} result`
        : `Roll ${name}: ${damage.label}${damage.additional?.label ? ` and ${damage.additional.label}` : ''}`} title={hideTitle ? undefined : `${actions ? `${actions}; ` : ''}${title}`}
      onClick={() => {
        if (toggleResult && result !== undefined) {
          setResult(undefined)
          return
        }
        if (disabled) return
        onRoll?.()
        const rolled = rollDamage(damage)
        setResult(preserveDamage ? { damage, result: rolled } : rolled)
      }}>
      {resultOnButton && result !== undefined
        ? <span aria-live="polite">{actions && <ActionIcon actions={actions} />}{buttonLabel ?? (omitLabel ? '' : displayedDamage.label)}<DamageResultText damage={resultDamage} separator=" + " showPrimaryLabel={false}
          result={displayedResult!} />
          {!!displayedDamage.unrolled?.length && ` + ${displayedDamage.unrolled.join(' + ')}`}
          {mergedDamage.bloodRageBleed && (omitDamageLabel
            ? `${rolledBleed ? ' or ' : ' + '}${mergedDamage.bloodRageBleed} Persistent Bleed` : `; Rage: ${mergedDamage.bloodRageBleed} persistent bleed`)}
          {showNote && displayedDamage.note && ` (${displayedDamage.note})`}</span>
        : actions ? <><ActionIcon actions={actions} />{showFormula ? <small>{visibleFormula}</small> : showLabel && <small>{damage.label}</small>}</>
          : showFormula ? visibleFormula : buttonText ?? `${omitLabel ? '' : `${damage.label}: `}${damageFormula(formulaDamage)}`}
    </button>
    {result !== undefined && !resultOnButton && <output aria-live="polite" aria-label={`${name}: ${displayedDamage.label} result`}>
      <DamageResultText damage={displayedDamage}
        result={hasDamageSnapshot(result) ? result.result : result} />
      {displayedDamage.bloodRageBleed && `; Rage: ${displayedDamage.bloodRageBleed} persistent bleed`}
      {showNote && displayedDamage.note && ` (${displayedDamage.note})`}
    </output>}
  </span>
}

export function MultipleDamageRoll({ name, damages, actions, disabled, showFormula, resultOnButton = false, omitDamageLabel = false }: { name: string; damages: Damage[]; actions?: string; disabled?: boolean; showFormula?: boolean; resultOnButton?: boolean; omitDamageLabel?: boolean }) {
  const [rolled, setRolled] = useState<{ damages: Damage[]; results: DamageResult[] }>()
  const result = rolled && <span aria-live="polite">
    {rolled.damages.map((damage, index) => <span key={`${damage.label}:${index}`}>
      {index > 0 && '; '}{!(omitDamageLabel && (damage.label === 'Damage' || damage.hideLabel)) && `${damage.label}:`}<DamageResultText damage={omitDamageLabel ? spellDamageDisplay(damage) : damage} result={rolled.results[index]} showPrimaryLabel={false} />
      {damage.bloodRageBleed && (omitDamageLabel
        ? ` + ${damage.bloodRageBleed} Persistent Bleed` : `; Rage: ${damage.bloodRageBleed} persistent bleed`)}
      {damage.note && ` (${damage.note})`}
    </span>)}
  </span>
  return <span onClickCapture={event => { if (event.currentTarget.closest('summary')) event.preventDefault() }}
    onClick={event => { if (event.currentTarget.closest('summary')) event.stopPropagation() }}>
    <button type="button" className={actions ? 'spell-action-button' : undefined} disabled={disabled && !rolled}
      aria-label={`${rolled ? 'Hide' : 'Roll'} ${name}${rolled ? ' results' : ': Damage'}`}
      title={`${actions ? `${actions}; ` : ''}${damages.map(damageTitle).join('; ')}`}
      onClick={() => { if (rolled) setRolled(undefined); else if (!disabled) setRolled({ damages, results: damages.map(rollDamage) }) }}>
      {resultOnButton && rolled ? result : <>{actions && <ActionIcon actions={actions} />}{showFormula && <small>{damages.map(damage => {
        return omitDamageLabel ? spellRollFormula(damage) : damageTitle({ ...damage, note: undefined })
      }).join('; ')}</small>}</>}
    </button>
    {rolled && !resultOnButton && <output aria-label={`${name}: Damage results`}>{result}</output>}
  </span>
}

export function sunBladeDamage(rank: number, sunlight: boolean, evil: boolean, undead: boolean): Damage {
  const dice = rank - 1
  const sides = sunlight ? 6 : 4
  const components = [
    ...(evil ? [{ dice, sides, type: 'good' }] : []),
    ...(undead ? [{ dice, sides, type: 'positive' }] : []),
  ]
  return { label: 'Damage', dice, sides, type: 'fire', ...(components.length ? { components } : {}) }
}

function SunBladeActions({ rank }: { rank: number }) {
  const [sunlight, setSunlight] = useState(false)
  const [evil, setEvil] = useState(false)
  const [undead, setUndead] = useState(false)
  return <span>
    <DamageRoll key={`${rank}:${sunlight}:${evil}:${undead}`} name="Sun Blade" actions="Two Actions" toggleResult showFormula preserveDamage resultOnButton omitDamageLabel
      damage={sunBladeDamage(rank, sunlight, evil, undead)} />
    <label><input type="checkbox" checked={sunlight} onChange={event => setSunlight(event.target.checked)} /> Bright sunlight</label>
    <label><input type="checkbox" checked={evil} onChange={event => setEvil(event.target.checked)} /> Evil</label>
    <label><input type="checkbox" checked={undead} onChange={event => setUndead(event.target.checked)} /> Undead</label>
  </span>
}

function DreadMosquitoStormActions() {
  const [stage, setStage] = useState<1 | 2 | 3>(1)
  return <span>
    <DamageRoll name="Dread Mosquito Storm" damage={{ label: 'Area damage', dice: 0, sides: 0, bonus: 1, type: 'void' }}
      actions="Three Actions" showFormula toggleResult preserveDamage resultOnButton />
    <label>Necrotic Blood stage <select aria-label="Necrotic Blood stage" value={stage}
      onChange={event => setStage(Number(event.target.value) as 1 | 2 | 3)}>
      <option value={1}>Stage 1</option>
      <option value={2}>Stage 2</option>
      <option value={3}>Stage 3</option>
    </select></label>
    <DamageRoll key={stage} name="Dread Mosquito Storm"
      damage={{ label: `Stage ${stage} disease damage`, dice: stage + 2, sides: 10, type: 'void' }} toggleResult preserveDamage resultOnButton />
  </span>
}

function CurseOfDeathActions({ rank, actions }: { rank: number; actions?: string }) {
  const damage = spellDamage('Curse of Death', rank)[0]
  return damage ? <DamageRoll name="Curse of Death" damage={damage} actions={actions} toggleResult showFormula preserveDamage resultOnButton omitDamageLabel /> : null
}

function DragonTurretActions({ tradition, actions, damageBonus }: { tradition?: string; actions?: string; damageBonus: number }) {
  const [selected, setSelected] = useState('')
  const known = DRAGON_TURRET_DAMAGE.has(tradition?.toLowerCase() ?? '')
  const castingTradition = known ? tradition : selected
  const type = DRAGON_TURRET_DAMAGE.get(castingTradition?.toLowerCase() ?? '')
  const damage: Damage = { label: 'Damage', dice: 13, sides: 8, type: type ?? '',
    note: '60-foot cone; basic Reflex save; on casting and once per round when sustained' }
  return <>
    {!known && <select aria-label="Dragon Turret casting tradition" value={selected}
      onChange={event => setSelected(event.target.value)}>
      <option value="">Casting tradition</option>
      {[...DRAGON_TURRET_DAMAGE.keys()].map(value => <option key={value} value={value}>{value[0].toUpperCase()}{value.slice(1)}</option>)}
    </select>}
    <DamageRoll key={type ?? ''} name="Dragon Turret" damage={withBloodRage(damage, damageBonus, 'Dragon Turret')}
      actions={actions} disabled={!type} toggleResult showFormula preserveDamage resultOnButton omitDamageLabel />
  </>
}

export function SpellActions({ c, name, rank, entry, spellcastingModifier, actionOverride, damageBonus = 0, tradition }: { c?: Character; name: string; rank: number; entry?: ContentEntry; spellcastingModifier?: number; actionOverride?: string; damageBonus?: number; tradition?: string }) {
  if (['Warning Stripes', 'Soothing Mist', "Ranger's Bramble", 'Gluttonous Growth', 'Pulverizing Wake', 'Wall of Ice'].includes(name))
    return <><ActionIcon entry={entry} actions={actionOverride ?? (name === 'Warning Stripes' ? 'Single Action' : name === 'Wall of Ice' ? 'Three Actions' : 'Two Actions')} />
      <SpellDamageRolls c={c} name={name} rank={rank} damageBonus={damageBonus} /></>
  if (name === 'Dragon Turret' && rank >= 10)
    return <DragonTurretActions tradition={tradition} actions={actionOverride ?? 'Three Actions'} damageBonus={damageBonus} />
  if (name === 'Ignition' && rank >= 1)
    return <span className="weapon-form-summaries">{spellDamage(name, rank).map(damage =>
      <span key={damage.label}><DamageRoll name={name} damage={baseSpellDamage(withBloodRage(damage, damageBonus, name), name)}
        actions={actionOverride ?? (typeof entry?.data.actions === 'string' ? entry.data.actions : 'Two Actions')}
        toggleResult showFormula preserveDamage resultOnButton omitDamageLabel /></span>)}</span>
  if ((name === 'Comet Charge' || name === 'Comet Charge of Rust') && rank >= 7)
    return <>{spellDamage(name, rank).map(damage => <DamageRoll key={damage.label} name={name}
      damage={withBloodRage(damage, damageBonus, name)} actions={actionOverride ?? 'Two Actions'}
      toggleResult showFormula preserveDamage resultOnButton omitDamageLabel />)}</>
  if (/^Garden of the Green Man's Growth$/i.test(name) && rank >= 10)
    return <>{spellDamage(name, rank).map((damage, index) => <DamageRoll key={damage.label} name={name}
      damage={damage} actions={index === 0 ? actionOverride ?? 'Three Actions' : undefined} toggleResult showFormula preserveDamage resultOnButton />)}</>
  if (name === 'Warp World' && rank >= 4) return <WarpWorldRoll rank={rank} />
  if (name === 'Chromatic Ray' && rank >= 4) return <ChromaticRayRoll rank={rank} damageBonus={damageBonus} />
  if (name === 'Sun Blade' && rank >= 2) return <SunBladeActions rank={rank} />
  if (name === 'Dread Mosquito Storm') return <DreadMosquitoStormActions />
  if (name === 'Curse of Death' && rank >= 5)
    return <CurseOfDeathActions rank={rank}
      actions={actionOverride ?? (typeof entry?.data.actions === 'string' ? entry.data.actions : undefined)} />
  if (name === 'Rend Magic' && rank >= 3) {
    const [initial, triggered] = spellDamage(name, rank)
    return <><DamageRoll name={name} damage={withBloodRage(initial, damageBonus, name)} actions={actionOverride ?? 'Two Actions'} toggleResult showFormula preserveDamage resultOnButton />
      <DamageRoll name={name} damage={triggered} toggleResult preserveDamage resultOnButton /></>
  }
  const rawRolls = spellActionRolls(name, rank, entry, spellcastingModifier, tradition, c)
  const allRolls = rawRolls.filter(roll => !/^critical\b/i.test(roll.damage.label)
    || !rawRolls.some(other => !/^critical\b/i.test(other.damage.label))).map(roll => ({
    ...roll, damage: baseSpellDamage(withBloodRage(roll.damage, damageBonus, name), name),
  }))
  const action = actionOverride?.replace(/^Single Action$/i, 'One Action')
  const rolls = ['Heal', 'Rebuke Death'].includes(name) && action && /^(?:One|Two|Three) Actions?$/i.test(action)
    ? allRolls.filter(roll => roll.actions.toLowerCase() === action.toLowerCase()) : allRolls
  const groups = new Map<string, Damage[]>()
  for (const { damage, actions } of rolls) groups.set(actions, [...groups.get(actions) ?? [], damage])
  return rolls.length ? <>{[...groups].map(([actions, damages]) => damages.length > 1
    ? <MultipleDamageRoll key={actions} name={name} damages={damages} actions={actions} showFormula resultOnButton omitDamageLabel />
    : <DamageRoll key={actions} name={name}
      damage={/^[123]-action healing$/.test(damages[0].label) ? { ...damages[0], hideLabel: true } : damages[0]}
      actions={actions} toggleResult showFormula preserveDamage resultOnButton omitDamageLabel />)}</>
    : <><ActionIcon entry={entry} />{rank >= 1 && spellcastingModifier === undefined && ['Ancient Dust', 'Soothe', 'Torturous Trauma'].includes(name)
      && <small role="status">Spellcasting modifier unavailable.</small>}</>
}

export function SpellDamageRolls({ c, name, rank, spellcastingModifier, energyType, damageBonus = 0, tradition }: {
  c?: Character; name: string; rank: number; spellcastingModifier?: number; energyType?: string; damageBonus?: number; tradition?: string
}) {
  if (name === 'Dragon Turret' && rank >= 10)
    return <DragonTurretActions tradition={tradition} damageBonus={damageBonus} />
  if (name === 'Curse of Death' && rank >= 5) return <CurseOfDeathActions rank={rank} />
  const rolls = spellDamage(name, rank, spellcastingModifier, energyType, tradition)
    .map(damage => withPharasmaBoon(damage, name, rank, c))
  if (name === 'Pulverizing Wake' && rolls.length)
    return <MultipleDamageRoll name={name} damages={rolls.map(damage => baseSpellDamage(withBloodRage(damage, damageBonus, name), name))}
      showFormula resultOnButton omitDamageLabel />
  return <>{rolls.filter(damage => !/^critical\b/i.test(damage.label)
    || !rolls.some(other => !/^critical\b/i.test(other.label))).map((damage) =>
    <DamageRoll key={`${damage.label}:${damage.dice}`} name={name}
      damage={baseSpellDamage(withBloodRage(damage, damageBonus, name), name)} showFormula={COMBINED_CONDITIONAL_SPELLS.has(name) || ['Shardburst', 'Echo Strike'].includes(name)}
      toggleResult preserveDamage resultOnButton omitDamageLabel />)}</>
}
