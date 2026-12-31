import { useSyncExternalStore } from 'react'

export interface Settings {
  singleAdditionalArms: boolean
  // House rule: Deity's Domain and Advanced Deity's Domain can be taken repeatedly, each with a different domain
  repeatableDeityDomain: boolean
  repeatableAncestralCantrip: boolean
  repeatableTouchOfTheSea: boolean
  torchGoblinScaldingSpit: boolean
  singleAugmentedBody: boolean
  freeSecondBoneBlade: boolean
  singleDistantTelepath: boolean
  disableBeastmasterWardenSpells: boolean
  beastmasterMagicRequiresSpellcasting: boolean
  exclusiveCyborgHearts: boolean
  cyberbornTestSubjectFeat: boolean
  // House rule: skills a class (or druid order) grants also rank up for free as the level allows
  autoClassSkills: boolean
  // House rule: Order Explorer grants training in the explored order's skill
  orderExplorerSkills: boolean
  // House rule: the character's Lore skills also rank up for free as the level allows
  autoLores: boolean
  deityLore: boolean
  ysokiAncestralLorePlaces: boolean
  unconventionalWeaponCriticalSpecialization: boolean
  attachedWeaponCriticalSpecialization: boolean
  // Variant rule: Free Archetype grants an archetype feat at every even level
  freeArchetype: boolean
  ignoreArchetypeFeatMinimums: boolean
  // House rule: Rangers get Snarecrafter Dedication for free at level 2, locked in the Dedications section
  rangerSnarecrafter: boolean
  rangerTrainingAchievements: boolean
  clericTrainingAchievements: boolean
  rogueTrainingAchievements: boolean
  pathfinderAgent: boolean
  bloodragerClassFeat: boolean
  higherBloodRageBleed: boolean
  warriorLegendClearTheWay: boolean
  orcTattooedHistorian: boolean
  shoantiUnifyingEmblem: boolean
  historianEyeSlash: boolean
  dwarfStalwartDefender: boolean
  // House rules: Champions, Commanders, Druids, and Rangers get Cavalier Dedication for free at level 2
  championCavalier: boolean
  commanderCavalier: boolean
  commanderCaptain: boolean
  druidCavalier: boolean
  rangerCavalier: boolean
  // House rules: Champions, Commanders, Druids, and Rangers get Beastmaster Dedication for free at level 2
  championBeastmaster: boolean
  commanderBeastmaster: boolean
  druidBeastmaster: boolean
  rangerBeastmaster: boolean
  // House rules: Bards get Animal Trainer, Beastmaster and Cavalier Dedications for free at level 2
  bardAnimalTrainer: boolean
  bardBeastmaster: boolean
  bardCavalier: boolean
  envoyFieldAgent: boolean
  envoyAugmented: boolean
  mysticFieldAgent: boolean
  mysticXenoDruid: boolean
  mechanicFieldAgent: boolean
  mechanicAugmented: boolean
  mechanicGrafted: boolean
  alchemistAugmented: boolean
  alchemistGrafted: boolean
  barbarianGrafted: boolean
  druidGrafted: boolean
  rangerGrafted: boolean
  rangerTattooed: boolean
  barbarianTattooed: boolean
  androidAugmented: boolean
  mechanicGrenadier: boolean
  technomancerGrenadier: boolean
  technomancerJunkomancer: boolean
  operativeFieldAgent: boolean
  solarianFieldAgent: boolean
  solarianShieldAce: boolean
  solarianParagonsGuard: boolean
  soldierFieldAgent: boolean
  soldierAugmented: boolean
  // House rule: Soldiers get Grenadier Dedication in a locked level-2 slot
  soldierGrenadier: boolean
  technomancerFieldAgent: boolean
  technomancerAugmented: boolean
  wizardVersatileThesis: boolean
  witchwarperFieldAgent: boolean
  witchwarperAugmented: boolean
  // House rule: suppress flight grants from Animal Feature, Auspice, Celestial/Fiendish Form and Mount, and Untamed Shift
  championFormNoFlight: boolean
  // House rule: General feat pickers hide skill feats
  generalFeatsOnly: boolean
  planSkillPrerequisites: boolean
  featPickerEligibleOnly: boolean
  skillTokenConversion: boolean
  scrapperExpertTokens: boolean
  fighterPhysicalSkills: boolean
  innateHighestMental: boolean
  tangleVineMentalAttack: boolean
  avengerEldritchHighestMental: boolean
  innateAutoHeighten: boolean
  dailySpellStatuses: boolean
  explorationSpellStatuses: boolean
  adaptiveAdeptBonusSlot: boolean
  remasteredArcaneTattoos: boolean
  consolidateInnateTraditions: boolean
  uniqueInnateSpellChoices: boolean
  automaticSfWeaponUpgrades: boolean
  autorecognitionLens: boolean
  plasmaTurret: boolean
  rocketFistHandWeapons: boolean
  plasmaCasterOneHanded: boolean
  presenceIntensifierDaily: boolean
  timedAugmentationsFinelyTuned: boolean
  testSubjectDatajackScaling: boolean
  studentOfApotheosisStrengthWisdom: boolean // Kept for compatibility with saved settings.
  iconFreeBoosts: boolean
  cultistFreeBoosts: boolean
  // House rule: General Training and Advanced General Training can each be selected once
  singleTrainingFeats: boolean
  // House rule: Inventors have Access to uncommon firearms, firearm ammunition, and the Bladed Gauntlet
  inventorFirearmAccess: boolean
  inventorArmorGauntlets: boolean
  inventorArmorScaling: boolean
  studdedLeatherOrichalcum: boolean
  chainShirtOrichalcum: boolean
  gauntletHandwrapRunes: boolean
  sparkFistGauntlets: boolean
  energyMutagenUnarmed: boolean
  earthbreakerScaling: boolean
  wristLauncherScaling: boolean
  scimitarScaling: boolean
  sarenraeScimitar: boolean
  combinationWeaponScaling: boolean
  aldoriDuelingSwordScaling: boolean
  mammothBowRunes: boolean
  trickyPickEnhancements: boolean
  kukriEnhancements: boolean
  cinderclawEnhancements: boolean
  skeletalClawEnhancements: boolean
  spiderLegLivingWeapon: boolean
  animalFeatureFinesseJaws: boolean
  animalFeatureTekkoKagi: boolean
  lethalFistTekkoKagi: boolean
  spiralAthameRunes: boolean
  pharasmaSpiralAthame: boolean
  necksplitterScaling: boolean
  shieldSpikesWounding: boolean
  sanguineKlarReinforcing: boolean
  sanguineKlarAutoGrade: boolean
  sanguineKlarKeen: boolean
  unifiedLegionEnhancements: boolean
  stoneraiserOrichalcum: boolean
  faultlineHammerEnhancements: boolean
  scaleIgroonBoss: boolean
  scaleIgroonSpikes: boolean
  butcheringAxeScaling: boolean
  orcKnuckleDagger: boolean
  stabbingShotStance: boolean
  bucklerMeleeFinesse: boolean
  freeHandFinesse: boolean
  staffAcrobatSpear: boolean
  staffAcrobatNoPrerequisites: boolean
  whirlwindStanceNoPrerequisites: boolean
  unarmedCountsAsWeapons: boolean
  barbarianIgnoreAgile: boolean
  barbarianWarJavelinAccess: boolean
  giantRageAllWeapons: boolean
  heavyHideArmor: boolean
  briarGreatsword: boolean
  briarKeen: boolean
  briarMaxSharpness: boolean
  warmaskScaling: boolean
  automaticGear: boolean
  cyborgTestSubject: boolean
  // House rule: a character has at most one animal companion; extra companion grants strengthen it instead
  singleAnimalCompanion: boolean
  packFeatsAdditionalCompanion: boolean
  protectCompanionAll: boolean
  familiarFastMovementAllSpeeds: boolean
  minionHighestSpeeds: boolean
  aquaticPetFamiliar: boolean
  combineFamiliarAndPet: boolean
  calistriaScorpionWhip: boolean
  treeClimberLandSpeed: boolean
  superiorFinsLandSpeed: boolean
}

const KEY = 'app-settings'
const DEFAULTS: Settings = {
  remasteredArcaneTattoos: true,
  repeatableDeityDomain: true, repeatableAncestralCantrip: true, repeatableTouchOfTheSea: true, torchGoblinScaldingSpit: true, singleAdditionalArms: true, singleAugmentedBody: true, freeSecondBoneBlade: true, singleDistantTelepath: true,
  disableBeastmasterWardenSpells: true, beastmasterMagicRequiresSpellcasting: true,
  exclusiveCyborgHearts: true, cyberbornTestSubjectFeat: true, autoClassSkills: false, orderExplorerSkills: true,
  autoLores: false, deityLore: true, ysokiAncestralLorePlaces: true, unconventionalWeaponCriticalSpecialization: true, attachedWeaponCriticalSpecialization: true, freeArchetype: true, ignoreArchetypeFeatMinimums: true, rangerSnarecrafter: false, rangerTrainingAchievements: true, clericTrainingAchievements: true, rogueTrainingAchievements: true, pathfinderAgent: true,
  bloodragerClassFeat: true, higherBloodRageBleed: true, warriorLegendClearTheWay: true, orcTattooedHistorian: true, shoantiUnifyingEmblem: true, historianEyeSlash: true, dwarfStalwartDefender: true,
  bardAnimalTrainer: true, bardBeastmaster: true, bardCavalier: true, envoyFieldAgent: true, envoyAugmented: true, mysticFieldAgent: true,
  mysticXenoDruid: true, mechanicFieldAgent: true, mechanicAugmented: true, mechanicGrafted: true, alchemistAugmented: true, alchemistGrafted: true, barbarianGrafted: true, druidGrafted: true, rangerGrafted: true, rangerTattooed: true, barbarianTattooed: true, mechanicGrenadier: true,
  androidAugmented: true,
  technomancerGrenadier: true, technomancerJunkomancer: true, operativeFieldAgent: true,
  solarianFieldAgent: true, solarianShieldAce: true, solarianParagonsGuard: true, soldierFieldAgent: true, soldierAugmented: true, soldierGrenadier: true, technomancerFieldAgent: true,
  technomancerAugmented: true, wizardVersatileThesis: true, witchwarperFieldAgent: true, witchwarperAugmented: true, championCavalier: false, commanderCavalier: true,
  commanderCaptain: true, druidCavalier: false, rangerCavalier: true, championBeastmaster: true,
  commanderBeastmaster: true, druidBeastmaster: true, rangerBeastmaster: true, championFormNoFlight: true,
  generalFeatsOnly: false, planSkillPrerequisites: true, skillTokenConversion: true, scrapperExpertTokens: true, fighterPhysicalSkills: true,
  innateHighestMental: true, tangleVineMentalAttack: true, avengerEldritchHighestMental: true, innateAutoHeighten: true, dailySpellStatuses: true, explorationSpellStatuses: true, adaptiveAdeptBonusSlot: true,
  consolidateInnateTraditions: true,   uniqueInnateSpellChoices: true, featPickerEligibleOnly: false, automaticSfWeaponUpgrades: true, autorecognitionLens: true, plasmaTurret: true, rocketFistHandWeapons: true, plasmaCasterOneHanded: true,
  presenceIntensifierDaily: true,
  timedAugmentationsFinelyTuned: true,
  animalFeatureTekkoKagi: true, lethalFistTekkoKagi: true, spiralAthameRunes: true, pharasmaSpiralAthame: true, cinderclawEnhancements: true,
  skeletalClawEnhancements: true,
  unifiedLegionEnhancements: true,
  testSubjectDatajackScaling: true,
  studentOfApotheosisStrengthWisdom: true, iconFreeBoosts: true, cultistFreeBoosts: true, singleTrainingFeats: true, inventorFirearmAccess: true,
  inventorArmorGauntlets: true, inventorArmorScaling: true, studdedLeatherOrichalcum: true, chainShirtOrichalcum: true, gauntletHandwrapRunes: true, sparkFistGauntlets: true, energyMutagenUnarmed: true, earthbreakerScaling: true, wristLauncherScaling: true, faultlineHammerEnhancements: true, scimitarScaling: true, sarenraeScimitar: true, combinationWeaponScaling: true, aldoriDuelingSwordScaling: true, mammothBowRunes: true, trickyPickEnhancements: true, kukriEnhancements: true, giantRageAllWeapons: true, spiderLegLivingWeapon: true, animalFeatureFinesseJaws: true, necksplitterScaling: true, shieldSpikesWounding: true, sanguineKlarReinforcing: true, sanguineKlarAutoGrade: true, sanguineKlarKeen: true, stoneraiserOrichalcum: true, butcheringAxeScaling: true, orcKnuckleDagger: true, stabbingShotStance: true, bucklerMeleeFinesse: true, freeHandFinesse: true, staffAcrobatSpear: true,
  heavyHideArmor: true, briarGreatsword: true, briarKeen: true, briarMaxSharpness: true, scaleIgroonBoss: true, scaleIgroonSpikes: true,
  staffAcrobatNoPrerequisites: true, whirlwindStanceNoPrerequisites: true, unarmedCountsAsWeapons: true,
  barbarianIgnoreAgile: true, barbarianWarJavelinAccess: true, warmaskScaling: true, automaticGear: true, cyborgTestSubject: true,
  singleAnimalCompanion: true, packFeatsAdditionalCompanion: true, protectCompanionAll: true, familiarFastMovementAllSpeeds: true, minionHighestSpeeds: true, aquaticPetFamiliar: true,
  combineFamiliarAndPet: true,
  calistriaScorpionWhip: true,
  treeClimberLandSpeed: true,
  superiorFinsLandSpeed: true,
}

const settingKeys = Object.keys(DEFAULTS) as (keyof Settings)[]

function normalize(value: unknown): Settings | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const settings = { ...DEFAULTS }
  for (const key of settingKeys) {
    if (key in record) {
      if (typeof record[key] !== 'boolean') return null
      settings[key] = record[key]
    }
  }
  if (!('automaticGear' in record)) {
    const oldKeys = ['automaticBackpack', 'automaticCompanionEquipment', 'automaticSkillItems']
    if (oldKeys.some(key => record[key] === false)) settings.automaticGear = false
  }
  return settings
}

function load(): { settings: Settings; updatedAt: number } {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as unknown
    if (!stored || typeof stored !== 'object') return { settings: DEFAULTS, updatedAt: 0 }
    const record = stored as Record<string, unknown>
    if ('settings' in record) {
      const settings = normalize(record.settings)
      const updatedAt = record.updatedAt
      return settings && typeof updatedAt === 'number' && Number.isSafeInteger(updatedAt)
        ? { settings, updatedAt }
        : { settings: DEFAULTS, updatedAt: 0 }
    }
    // Migrate settings saved by earlier versions, which stored values without a timestamp.
    const settings = normalize(record)
    return settings ? { settings, updatedAt: 1 } : { settings: DEFAULTS, updatedAt: 0 }
  } catch {
    return { settings: DEFAULTS, updatedAt: 0 }
  }
}

const initial = load()
let current = initial.settings
let currentUpdatedAt = initial.updatedAt
const listeners = new Set<() => void>()

export const getSettings = () => current
export const getSettingsUpdatedAt = () => currentUpdatedAt
export const subscribeSettings = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ settings: current, updatedAt: currentUpdatedAt })) } catch { /* settings stay in memory */ }
}

function notify() {
  listeners.forEach((listener) => listener())
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  currentUpdatedAt = Math.max(Date.now(), currentUpdatedAt + 1)
  save()
  notify()
}

export function applySyncedSettings(value: unknown, updatedAt: number) {
  const settings = normalize(value)
  if (!settings || !Number.isSafeInteger(updatedAt) || updatedAt < 0) {
    throw new Error('Invalid synced settings')
  }
  if (updatedAt < currentUpdatedAt) return
  if (updatedAt === currentUpdatedAt && settingKeys.every((key) => settings[key] === current[key])) return
  current = settings
  currentUpdatedAt = updatedAt
  save()
  notify()
}

export const useSettings = () => useSyncExternalStore((cb) => {
  return subscribeSettings(cb)
}, getSettings, getSettings)
