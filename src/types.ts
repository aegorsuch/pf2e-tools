export type GameSystem = 'pf2e' | 'sf2e'
export const WORN_EQUIPMENT_GROUPS = [
  'Arms', 'Backpacks', 'Belt', 'Body', 'Boots', 'Bracelets', 'Chest', 'Cloaks', 'Clothing', 'Eyes', 'Eyewear',
  'Face', 'Feet', 'Gloves', 'Hands', 'Handwraps', 'Head', 'Headband', 'Headwear', 'Mask', 'Neck', 'Necklaces', 'Rings', 'Shoulders',
  'Throat', 'Torso', 'Wrists', 'Other Worn Items',
] as const
export const EQUIPMENT_GROUPS = ['Arrows', 'Bolts', 'Bombs', 'Bullets', 'Elixirs', 'Gadgets', 'Grafts', 'Grenades', 'Mutagens', 'Other equipment', 'Poisons', 'Scrolls', 'Spell Gems', 'Tattoos', 'Toolkits', ...WORN_EQUIPMENT_GROUPS] as const
export type EquipmentGroupName = typeof EQUIPMENT_GROUPS[number]
export type EntryKind =
  | 'feat' | 'weapon' | 'armor' | 'spell' | 'ritual' | 'item' | 'ancestry' | 'class'
  | 'shield' | 'armorGroup' | 'weaponGroup' | 'background' | 'heritage' | 'deity' | 'classFeature' | 'language'
  | 'companion' | 'companionSpec' | 'companionAdv' | 'subclass' | 'familiar' | 'trait' | 'implement'
export type ThaumaturgeImplement = 'Amulet' | 'Bell' | 'Censer' | 'Chalice' | 'Lantern' | 'Mirror' | 'Regalia' | 'Shield' | 'Tome' | 'Wand' | 'Weapon'
export type Source = 'official' | 'homebrew'
export type WeaponMode = { id: string; damageType: string; traits: string[] }
export type HardlightGrade = 'Commercial' | 'Tactical' | 'Advanced' | 'Superior' | 'Elite' | 'Ultimate' | 'Paragon'
export type DroneCustomizationGrade = 'Commercial' | 'Tactical' | 'Advanced' | 'Superior'
export type DroneCustomization = { name: string; choice?: string; choice2?: string }
export type DroneChassis = 'Agile' | 'Imitator' | 'Powerful' | 'Surveillance' | 'Tank'
export type DroneProfile = {
  size?: Character['mechanicDroneSize']
  imitator?: Character['mechanicDroneImitator']
  racerSpeed?: Character['mechanicDroneRacerSpeed']
  customizations?: Character['mechanicDroneCustomizations']
}
export type MechanicEnergy = 'acid' | 'cold' | 'electricity' | 'fire' | 'sonic'
export type TechnomancerProgrammingLanguage = 'DPS++' | 'FORTRUN' | 'ServoShell' | 'Viper'
export type MedicMod = 'Numbing Analgesic' | 'Powerful Stimulant' | 'Protective Excretions' | 'Restorative Boost'
export type MechanicMine = {
  id?: string
  enduring?: boolean
  baseDamage?: 'fire' | 'piercing'
  damageType?: 'acid' | 'cold' | 'electricity' | 'fire' | 'sonic' | 'bludgeoning' | 'piercing' | 'slashing'
  bigBoom?: boolean
  bunkerBuster?: boolean
  incapacitant?: boolean
  smartMine?: boolean
  smartTargets?: string[]
  transmutativeCasing?: string
  exploitiveAssault?: string
  targeting?: boolean
  healing?: boolean
  bigBang?: boolean
  blackHole?: boolean
  medicMods?: MedicMod[]
  debilitation?: string[]
}

export type BonusType = 'circumstance' | 'status' | 'item' | 'untyped'
export type FeatSlotCategory = 'class' | 'ancestry' | 'skill' | 'general' | 'archetype' | 'bonus'

// Effects a feat/item/ancestry grants; applied by the character calculator
export type Effect =
  | { type: 'sense'; sense: string; range?: number }
  | { type: 'bonus'; target: string; bonusType: BonusType; value: number }
  | { type: 'proficiency'; target: string; rank: 'trained' | 'expert' | 'master' | 'legendary' }
  | { type: 'speed'; movement: string; feet: number }
  | { type: 'resistance'; damage: string; value: number }
  | { type: 'language'; name: string }
  | { type: 'featSlot'; category: FeatSlotCategory; level: number; count: number }
  | { type: 'grant'; entryId: string }

// Gear the player owns and configures; names resolve to ContentEntry weapons/armor/shields
export interface OwnedWeapon {
  id: string
  name: string
  // Weapon potency (0-4) and striking (0 none, 1 striking, 2 greater, 3 major, 4 mythic)
  potency: number
  striking: number
  runes: string[]
  quantity?: number
  creativeCombat?: boolean
  thrownSpent?: number[]
  upgrades?: string[]
  material?: string
  size?: 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan'
  livingWeapon?: boolean
  verdantWeapon?: boolean
  osteoArmament?: boolean
  inventorInnovation?: boolean
  inventorModifications?: Partial<Record<'initial' | 'breakthrough' | 'revolutionary' | 'manifold' | 'basic', string>> & {
    complexSimplicityTraits?: string[]
  }
  combinationForm?: 'Melee' | 'Ranged'
  weaponMode?: string
  raptorialImproved?: boolean
  stowed?: boolean
  cheekStored?: boolean
  cheekHolstered?: boolean
  handsHeld?: 1 | 2
  handPair?: number
  attachedWeapon?: 'Bayonet' | 'Reinforced Stock'
  attachedTo?: string
  capacityLoaded?: number
  briarSharpness?: number
  briarOakenResilienceActive?: boolean
  stoneraiserUsed?: boolean
  stoneraiserSpent?: number[]
  songOfTheBowSpent?: number[]
  mowDownSpent?: number[]
  sweepingSlashSpent?: number[]
  shadowDuplicateSpent?: number[]
  uglyCuteFavorSpent?: number[]
  uglyCuteFavorActive?: boolean
  skeletalClawSpent?: number[]
  warmingZephyrActive?: boolean
  faultlineActive?: boolean
  faultlineUsed?: boolean
  thunderDanceActive?: boolean
  skyriderFlightActive?: boolean
  sarenraeScimitar?: boolean
  pharasmaDagger?: boolean
  coldstarForm?: 'Paired' | 'Flame' | 'Frost' | 'Merged'
  azlantiBond?: 0 | 1 | 2
}
export const ENERGY_SHIELDING_TYPES = ['acid', 'cold', 'electricity', 'fire'] as const
export type EnergyShieldingType = typeof ENERGY_SHIELDING_TYPES[number]
export const ENERGIZED_SPIKES_ENERGIES = ['acid', 'cold', 'electricity', 'fire', 'force', 'sonic', 'vitality', 'void'] as const
export type EnergizedSpikesEnergy = typeof ENERGIZED_SPIKES_ENERGIES[number]

export interface OwnedArmor {
  id: string
  name: string
  potency: number
  // Resilient (0-3)
  resilient: number
  runes: string[]
  upgrades?: string[]
  energyShieldingTypes?: Record<string, EnergyShieldingType>
  energizedSpikesEnergy?: EnergizedSpikesEnergy
  activeJetpack?: string
  activeForceField?: boolean
  strongholdWallActive?: boolean
  strongholdWallUsed?: boolean
  inheritorCloakRed?: boolean
  entrenchMeleeActive?: boolean
  immortalSurvivalUsed?: boolean
  immortalSurvivalActive?: boolean
  immortalConditionUsed?: boolean
  mountainPoisonImmunityActive?: boolean
  mountainPoisonImmunityUsed?: boolean
  livingFlameActive?: boolean
  livingFlameUsed?: boolean
  ancestralFeatUsed?: boolean
  namedArmorActive?: string[]
  namedArmorUsed?: string[]
  namedArmorFuel?: { name: string; bonus: number; item?: Character['equipment'][number] }
  namedArmorFuelBonus?: number
  namedArmorVictories?: string[]
  namedArmorResistance?: string
  namedArmorStored?: ({ kind: 'equipment'; item: Character['equipment'][number] }
    | { kind: 'weapon'; item: OwnedWeapon })[]
  namedArmorRetrieveAfter?: number
  namedArmorRamDistance?: number
  namedArmorVioletScales?: number
  namedArmorProjectiles?: number
  namedArmorDuration?: number
  shieldBraceShieldId?: string
  worn: boolean
  material?: 'Duskwood' | 'Duskwood (Standard-Grade)' | 'Duskwood (High-Grade)' | 'Orichalcum' | 'Keep Stone' | 'Dragonhide' | 'Grisantian Hide' | 'Grisantian Hide (Standard-Grade)' | 'Grisantian Hide (High-Grade)'
  gauntlet?: 'Gauntlet' | 'Spiked Gauntlet' | 'Bladed Gauntlet'
}

export type CompanionEquipmentSlot = 'Barding' | 'Collar' | 'Saddle' | 'Shoes' | 'Other'
export interface CompanionEquipment {
  entryId: string
  name: string
  qty: number
}
export type CompanionEquipmentSet = Partial<Record<Exclude<CompanionEquipmentSlot, 'Other'>, CompanionEquipment>> & {
  Other?: CompanionEquipment[] | CompanionEquipment
}
export interface OwnedShield {
  id: string
  name: string
  equipped?: boolean
  hardness: number
  hp: number
  damage: number
  raised: boolean
  takingCover?: boolean
  unifiedLegionUsed?: boolean
  unifiedLegionArea?: 'Line' | 'Cone'
  attachedWeapon?: OwnedWeapon
  material?: { name: string; hardness?: number; hp?: number }
  reinforcingRune?: 'Minor' | 'Lesser' | 'Moderate' | 'Greater' | 'Major' | 'Supreme'
}

export interface FeatSlot {
  category: FeatSlotCategory
  level: number
  count: number
}

export interface SpellGrant {
  kind: 'class' | 'innate' | 'focus' | 'feat'
  spells: string[]
  choice?: 'cantrip' | 'listed'
  tradition?: string
  rank?: number
  heightened?: boolean
  fixedRank?: boolean
  frequency?: string
  condition?: string
  shared?: boolean
  ability?: keyof Character['abilities']
  dc?: 'higher-class-or-spell' | 'class'
}

export interface ContentEntry {
  id: string
  // PF2e and SF2e are compatible: an entry can belong to one or both
  systems: GameSystem[]
  kind: EntryKind
  source: Source
  name: string
  level: number
  traits: string[]
  description: string
  choiceDescriptions?: { text: string; options: Record<string, string> }[]
  comparisonRules?: string
  // Kind-specific fields (e.g. damage, bulk, prerequisites, armor/weapon group id)
  data: Record<string, string | number | boolean>
  effects: Effect[]
  spellGrants?: SpellGrant[]
  ritualGrants?: string[]
  weaponModes?: WeaponMode[]
  featLinks?: { name: string; url: string }[]
  updatedAt: number
  deleted?: boolean
}

export interface CharacterPicture {
  id: string
  name: string
  dataUrl: string
}

export interface Character {
  id: string
  // Enabled rulesets; one or both
  systems: GameSystem[]
  name: string
  picture?: CharacterPicture
  level: number
  ancestry?: string
  ethnicity?: string
  shoantiEmblem?: string
  achievements?: string[]
  featAccessOverrides?: string[]
  gearAccessOverrides?: string[]
  className?: string
  subclass?: string
  technomancerProgrammingLanguage?: TechnomancerProgrammingLanguage
  servoShellMinibot?: { name?: string; type?: string; summoned?: boolean; currentHp?: number; transplantedFeatures?: string[] }
  forceFieldPgaResistance?: string
  alterationArray?: {
    active?: boolean
    damageType?: 'Bludgeoning' | 'Piercing' | 'Slashing'
    traits?: string[]
  }
  naknightElement?: 'Metal' | 'Water'
  resistEnergyType?: string
  qiFormType?: 'force' | 'spirit' | 'vitality' | 'void'
  innerUpheavalType?: 'force' | 'spirit' | 'vitality' | 'void' | 'air' | 'earth' | 'fire' | 'metal' | 'water' | 'wood'
  rangerPrecisionHitsThisRound?: number
  huntPreyActive?: boolean
  aimActive?: boolean
  fatalMethod?: 'Puppeteer' | 'Reaper'
  arcaneThesis?: 'Improved Familiar Attunement' | 'Metamagical Experimentation' | 'Spell Blending' | 'Spell Substitution' | 'Staff Nexus'
  heritage?: string
  testSubjectAdaptation?: 'Cybernetic Augmentation' | 'Extra Limbs' | 'Psychic Augmentation' | 'Radioactive'
  stellarNomadLore?: 'Vesk Lore' | 'Damoritosh Lore' | 'Pact Worlds Lore'
  activeHandPair?: number
  ysokiDailyUses?: { contaminate?: boolean; retinalHud?: boolean }
  dailyFeatUses?: Record<string, boolean>
  automaticFeatChoices?: Record<string, string>
  migratedAutomaticFeatChoices?: string[]
  hourlyFeatUses?: Record<string, boolean>
  monthlyFeatUses?: Record<string, boolean>
  pioneerEnvironment?: 'Cold' | 'Heat'
  pioneerTerrain?: string
  skilledHumanSkill?: string
  solarianAttunement?: 'Graviton' | 'Photon' | 'Unattuned'
  solarianOrbitalCrystals?: string[]
  solarianWeapon?: {
    damageType: 'Bludgeoning' | 'Piercing' | 'Slashing'
    traits?: string[]
    weaponGroup?: string
  }
  solarianTwinWeapon?: {
    damageType: 'Bludgeoning' | 'Piercing' | 'Slashing'
    traits?: string[]
    weaponGroup?: string
  }
  solarianShield?: { equipped?: boolean; raised?: boolean; damage?: number }
  thaumaturge?: {
    implements?: (ThaumaturgeImplement | '')[]
    adept?: ThaumaturgeImplement
    paragon?: ThaumaturgeImplement
    held?: ThaumaturgeImplement[]
    weaponId?: string
    shieldId?: string
    tomeSkills?: (string | undefined)[]
    wandTypes?: ('cold' | 'electricity' | 'fire')[]
    wandType?: 'cold' | 'electricity' | 'fire'
    wandBoost?: boolean
    wandRecharge?: number
    otherHeldItem?: boolean
    esotericaUnavailable?: boolean
    target?: string
    targetLevel?: number
    exploitDie?: number
    exploitResult?: 'Critical Success' | 'Success' | 'Failure' | 'Critical Failure'
    exploitation?: 'Personal Antithesis' | 'Mortal Weakness'
    mortalWeakness?: number
    mortalDamage?: string
    intensified?: ThaumaturgeImplement
    exploitUsed?: boolean
    exploitOffGuard?: boolean
    intensifyUsed?: boolean
    chaliceDrained?: boolean
    chaliceUsed?: boolean
    chaliceEmpowered?: boolean
    mirrorActive?: boolean
    lanternLit?: boolean
    censerLit?: boolean
    censerUsed?: boolean
  }
  chitinousShield?: { equipped?: boolean; raised?: boolean; damage?: number; grade?: HardlightGrade }
  // Druidic order, which grants a skill
  order?: string
  // The skill picked when the class grants a choice (e.g. Acrobatics or Athletics)
  classSkill?: string
  warriorLegendDamageType?: 'Bludgeoning' | 'Piercing' | 'Slashing'
  subclassSkillChoices?: Record<string, string>
  witchwarper?: {
    anchor?: 'Core Memories' | 'Focal Point' | 'Tangible Object'
    coreMemorySkill?: string
    movingInQuantumField?: boolean
  }
  rogueRacketSkills?: Record<string, string>
  background?: string
  backgroundTerrainLore?: Record<string, string>
  backgroundLores?: Record<string, string[]>
  backgroundSkillChoices?: Record<string, string>
  deity?: string
  divineFont?: 'Heal' | 'Harm'
  divineIntercessions?: Record<string, string[]>
  lamashtuMutation?: string
  inactiveDivineBoonFeats?: Character['feats']
  blessing?: '' | 'Blessed Armament' | 'Blessed Shield' | 'Blessed Swiftness'
  sanctification?: 'Holy' | 'Unholy'
  legacyTenetsOfGood?: boolean
  devotionSpell?: 'Lay on Hands' | 'Touch of the Void' | 'Shields of the Spirit'
  blessedArmament?: { weaponId: string; rune: string }
  inventiveOffensive?: { weaponId: string; traits: string[] }
  haftStrikerWeaponId?: string
  deviseAStratagemActive?: boolean
  raging?: boolean
  barbarianDragon?: import('./barbarian.js').DragonInstinct
  dragonTransformation?: string
  draconicRage?: boolean
  spiritRage?: boolean
  superstitionTraditions?: 'Arcane and Occult' | 'Arcane and Primal' | 'Divine and Occult' | 'Divine and Primal'
  barbarianAnimal?: string
  animalRageForm?: boolean
  animalisticBrutality?: { attack: string; trait: typeof import('./barbarian.js').ANIMAL_BRUTALITY_TRAITS[number] }
  barbarianElement?: import('./barbarian.js').ElementalInstinct
  elementalDamage?: string
  elementalUseEvolution?: boolean
  elementalExplosionUsed?: boolean
  scouringRageUsed?: boolean
  inscribedBlastUsed?: boolean
  libraryScroll?: { rank: number; spell?: string; spent?: boolean }
  coreCannonActive?: boolean
  runicTattooFaded?: boolean
  runicRepertoire?: string[]
  etchedRunes?: string[]
  runeTraditions?: Record<string, string>
  innateTradition?: string
  coreCannonUsed?: boolean
  scouringRageDamage?: string
  giantStature?: 'Large' | 'Huge'
  giantWeaponId?: string
  giantRagingResistance?: 'Cold' | 'Electricity' | 'Fire'
  parrying?: boolean
  activeStance?: string
  intensifiedElement?: { element: 'Earth' | 'Fire' | 'Metal' | 'Water' | 'Wood'; legendary?: boolean; used?: boolean }
  activeFeatEffects?: string[]
  activeMutagen?: string
  additionalActiveMutagen?: string
  energyMutagenBenefitsEnded?: boolean
  energyMutagenMinutes?: number
  mutateWeapon?: Record<string, 'reach' | 'attack'>
  boostedWeaponIds?: string[]
  fulminatingShotActive?: boolean
  fulminatingShotElement?: import('./fulminatingShot.js').FulminatingShotElement
  conditions?: { frightened?: number; sickened?: number; enfeebled?: number; doomed?: number; drained?: number }
  currentSpell?: 'air' | 'water' | 'air and water'
  hardenFleshActive?: boolean
  focusPointsSpentSinceRefocus?: number
  desperateWardenFocusPoint?: number
  abilities: Record<'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha', number>
  classKeyAbility?: keyof Character['abilities']
  // Imported/picked feats by name; entryIds links to ContentEntry once matched
  // slot is set when the feat fills a slot from the slot planner (e.g. 'class:2:0')
  feats: { name: string; type: string; level: number; choice?: string; spellChoice?: string; sourceId?: string; replacements?: string[]; culturalWeapon?: boolean; rareWeaponOverride?: boolean; slot?: string; takenLevel?: number }[]
  classArchetypeDedication?: { name: string; className: string; previous?: Character['feats'][number]; addedEntryId?: string }
  classArchetypeDisplacedFeats?: { className: string; feat: Character['feats'][number] }[]
  skippedFeatSlots?: string[]
  dismissedFeatSlots?: string[]
  equipment: { name: string; qty: number; group?: EquipmentGroupName | 'Belts' | 'Waist'; scrollSpell?: string; spellGemSpell?: string; spellChipSpell?: string; cheekQty?: number; cheekPreparedQty?: number; mechanicRigQty?: number; mechanicMedicMods?: MedicMod[]; mechanicItemId?: string; equipped?: boolean }[]
  scrollAdeptPreparations?: ({ spellId: string; name: string; rank: number; used?: boolean } | null)[]
  viperSpellGems?: Record<number, { spellId: string; name: string; used?: boolean }>
  simplePoisonsSpent?: number
  poisonWeaponActive?: boolean
  apexAugmentationId?: string
  augmentations?: { id: string; entryId: string; name: string; slot: string; speed?: string; deployed?: boolean; mentalDefenseActive?: boolean }[]
  augmentationDailyUses?: Record<string, boolean>
  augmentationExtraDailyUses?: Record<string, boolean>
  augmentationAdditionalDailyUses?: Record<string, number[]>
  datajackConnected?: boolean
  hardpointWeaponId?: string
  dermalPlating?: { grade?: HardlightGrade; raised?: boolean; damaged?: boolean }
  secondaryPowerSourceIds?: string[]
  secondaryPowerUses?: Record<string, number>
  formulas?: string[]
  alchemistFormulas?: string[]
  alchemistFieldFormulas?: string[]
  alchemicalCraftingFormulas?: string[]
  investigatorAlchemicalFormulas?: string[]
  investigatorVialsSpent?: number
  investigatorTinctureFormula?: string
  investigatorQuickTincture?: string
  investigatorEsotericaSpells?: { Divine?: string; Occult?: string }
  snareFormulaChoices?: string[]
  snareAdvancementFormulaChoices?: string[]
  gadgetFormulaChoices?: string[]
  gadgetFormulaChoiceCount?: number
  gadgetPreparations?: string[]
  gadgetUsed?: boolean[]
  grenadeFormulaChoices?: string[]
  cauldronFormulaChoices?: string[]
  alchemistDedicationFormulas?: string[]
  serumFormulas?: string[]
  herbalistWilderness?: boolean
  dailyItemPreparations?: Record<string, ({ entryId: string; name: string; rank?: number; quantity: number; remaining: number } | null)[]>
  grenadePreparations?: string[]
  grenadeUsed?: boolean[]
  mechanicGrenadeMods?: Record<string, {
    bigBoom?: boolean
    bunkerBuster?: boolean
    incapacitant?: boolean
    longRange?: boolean
    damageType?: 'acid' | 'cold' | 'electricity' | 'fire' | 'sonic' | 'bludgeoning' | 'piercing' | 'slashing'
    transmutativeCasing?: string
    exploitiveAssault?: string
  }>
  mechanicTurretArray?: 'Chaingun' | 'Disintegrator' | 'Laser Beam' | 'Plasma' | 'Thunderclap' | 'Volt Thrower' | 'Zero Emitter'
    | 'Mental Array' | 'Poison Array' | 'Vitality Array' | 'Void Array'
  mechanicTurretExtraArrays?: ('Mental Array' | 'Poison Array' | 'Vitality Array' | 'Void Array' | null)[]
  mechanicTurretGrade?: HardlightGrade
  mechanicTurretUpgrades?: string[]
  mechanicMines?: { carried: number; deployed: number }
  mechanicGlitching?: Record<string, number>
  mechanicEnduringMod?: { item: string; mod: string; kind?: 'weapon' | 'grenade' | 'armor' | 'drone' | 'mine' | 'medic' | 'exo'; label?: string; value?: string | Array<string | null> }
  mechanicEnduringMine?: MechanicMine
  mechanicCarriedMines?: MechanicMine[]
  mechanicDeployedMines?: MechanicMine[]
  mechanicExocortexDebilitation?: string[]
  mechanicDroneChassis?: DroneChassis
  mechanicDroneBaseChassis?: DroneChassis
  mechanicDroneProfiles?: Partial<Record<DroneChassis, DroneProfile>>
  mechanicDroneSize?: 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan'
  mechanicDroneImitator?: {
    species?: string
    attack?: string
    damageType?: string
    speed?: Partial<Record<'Land' | 'Climb' | 'Swim' | 'Fly' | 'Burrow', number>>
  }
  mechanicDroneRacerSpeed?: 'Land' | 'Swim' | 'Fly'
  mechanicDroneCustomizations?: Partial<Record<DroneCustomizationGrade, DroneCustomization[]>>
  mechanicDroneAssistantActive?: boolean
  mechanicDroneWeapons?: OwnedWeapon[]
  mechanicDroneHeldWeaponIds?: string[]
  mechanicDroneArmorUpgrades?: string[]
  mechanicDroneForceFields?: Record<string, { hp: number; active: boolean; coolingDown: boolean }>
  mechanicDroneHp?: number
  mechanicDroneTemporaryHp?: number
  mechanicDroneEmergencyRepairUsed?: boolean
  mechanicDroneEnergyShielding?: Record<string, Exclude<MechanicEnergy, 'sonic'>>
  mechanicDroneKillbotActive?: boolean
  mechanicDroneDesperateRepairActive?: boolean
  mechanicArmorMods?: Record<string, { magneticLevitators?: boolean; energyNeutralizer?: Array<MechanicEnergy | null> }>
  mechanicWeaponMods?: Record<string, {
    bigBoom?: boolean
    incapacitant?: boolean
    longRange?: boolean
    bunkerBuster?: boolean
    pinpointShot?: boolean
    explosiveShot?: boolean
    transmutativeCasing?: string
    exploitiveAssault?: string
    glitchPulse?: boolean
    damageType?: 'acid' | 'cold' | 'electricity' | 'fire' | 'sonic' | 'bludgeoning' | 'piercing' | 'slashing'
  }>
  munitionsFormulaChoices?: string[]
  munitionsPreparations?: string[]
  munitionsUsed?: boolean[]
  machinistVialsSpent?: number
  dailyCrafting?: Record<string, number>
  alchemyItemCounts?: boolean
  elixirItemCounts?: boolean
  munitionsItemCounts?: boolean
  ritualUses?: Record<string, boolean>
  brastlewarkFormulaMode?: 'standard' | 'other'
  brastlewarkFormulaChoices?: string[]
  // Configured weapons, armor and shield; armor/shield fall back to equipment when unset
  weapons?: OwnedWeapon[]
  collapsedWeaponIds?: string[]
  livingWeaponEnhancements?: Pick<OwnedWeapon, 'potency' | 'striking' | 'runes'>
  playingCardEnhancements?: Pick<OwnedWeapon, 'potency' | 'striking' | 'runes'>
  handwraps?: Pick<OwnedWeapon, 'potency' | 'striking' | 'runes' | 'upgrades' | 'material'> & { kind?: 'hardlight'; grade?: HardlightGrade }
  armors?: OwnedArmor[]
  // Mod Fanatic Android body slot: separate from any armor's upgrade slots
  personalUpgrades?: string[]
  inventorArmorSuit?: 'Power Suit' | 'Subterfuge Suit'
  inventorArmorModifications?: Partial<Record<'initial' | 'breakthrough' | 'revolutionary' | 'manifold' | 'basic', string>> & {
    enhanced?: string; incredible?: string; overdrive?: boolean; voidHealing?: boolean
  }
  warmask?: { worn?: boolean; attuned?: boolean; alternateSkill?: string }
  shield?: OwnedShield
  ablativeShieldPlating?: { shieldId: string; remaining: number }
  hardwoodShield?: { equipped?: boolean; raised?: boolean; damage?: number; reinforcingRune?: OwnedShield['reinforcingRune']; attachedWeapon?: OwnedWeapon }
  inventorBuckler?: Character['hardwoodShield']
  lores: { name: string; rank: number }[]
  languages: string[]
  // Original Pathbuilder data kept so nothing is lost on import
  imported?: { source: 'pathbuilder'; raw: unknown; unmapped: string[] }
  // IDs of ContentEntry picked (feats, gear, etc.)
  entryIds: string[]
  // Ability boost choices keyed by boost slot (e.g. 'ancestry:2', 'lvl5:0'); when set, abilities are derived from them
  boosts?: Record<string, keyof Character['abilities']>
  alternateAncestryBoosts?: boolean
  // Trained skill picks and skill increases keyed by level
  skillPicks?: string[]
  skillIncreases?: Record<string, string>
  skillTokenUpgrades?: { skill: string; rank: 1 | 2 | 3 | 4; level: number; payment: string[] }[]
  // Legacy skill-rank overrides; saves and Perception are always derived from class/features
  rankOverrides?: Record<string, number>
  spellcasting?: {
    ability: keyof Character['abilities']; tradition: string; rank: number; slots: Record<string, number>
    prepared?: Record<string, string>
    spentSlots?: string[]
    repertoire?: Record<string, string>
    signatureSpells?: Record<string, string>
    dailyPolymathSpell?: string
    apparitionRepertoire?: string[]
    apparitionSlots?: Record<string, string>
    apparitionSpentSlots?: string[]
  }
  beckoningDirge?: { spell?: string; rank?: number; used?: boolean }
  minorMagic?: { tradition?: 'Arcane' | 'Divine' | 'Occult' | 'Primal'; cantrips?: Partial<Record<'Arcane' | 'Divine' | 'Occult' | 'Primal', string[]>> }
  mageAutomatonCantrip?: string
  gnomeHeritageMagic?: { tradition?: 'Arcane' | 'Divine' | 'Occult'; cantrips?: Partial<Record<'Arcane' | 'Divine' | 'Occult' | 'Primal', string>> }
  spells?: { name: string; rank: number; cantrip: boolean; entryId?: string; bookSlot?: string }[]
  rituals?: string[]
  activeSpells?: string[]
  pyreResistEnergy?: { damage: 'acid' | 'cold' | 'electricity' | 'fire' | 'sonic'; value?: number }
  boneShieldRaised?: boolean
  dinosaurForm?: { form: string; rank: number }
  pestForm?: { rank: number; source: 'Pest Form' | 'Ancestral Pest' | 'Form of the Bat'; flying?: boolean; swimming?: boolean }
  creatureShape?: { form: string; rank: number }
  creatureAllyActive?: boolean
  shirrenCreatureAllyActive?: boolean
  lashuntaCreatureAlly?: 'Shotalashu' | 'Squox'
  lashuntaCreatureAllyChoice?: 'Shotalashu' | 'Squox'
  holoRogerActive?: boolean
  summonedFiend?: import('./summonedFiends.ts').SummonedFiend
  attunedApparitions?: import('./apparitions.ts').Apparition[]
  primaryApparition?: string
  summonedPlant?: import('./summonedFiends.ts').SummonedFiend
  summonedUndead?: import('./summonedFiends.ts').SummonedFiend
  zealousConvictionRank?: number
  protectCompanionId?: string
  protectCompanionFamiliar?: 'primary' | 'wasp' | 'aquatic'
  untamedForm?: {
    form?: string
    shape?: string
    pestFlying?: boolean
    rank?: number
    originalDuration?: '1 minute' | '10 minutes' | '24 hours' | '1 hour' | 'unlimited'
  }
  dragonShapeResistance?: 'bludgeoning' | 'poison'
  oakenResilienceRank?: number
  falseVitalityRank?: number
  spentFocusPoints?: number[]
  innateSpellUses?: Record<string, number | number[]>
  spellReservoirs?: Record<string, { rank?: number; spell?: string; spent?: boolean }>
  itemSpellUses?: Record<string, number[]>
  itemSpellChoices?: Record<string, string>
  dailyAbilityUses?: Record<string, boolean>
  animalFeature?: 'Cat Eyes' | 'Claws' | 'Fish Tail' | 'Jaws' | 'Owl Eyes' | 'Wings'
  animalFeatures?: NonNullable<Character['animalFeature']>[]
  untamedShiftEffects?: ('Claws' | 'Jaws' | 'Elemental' | 'Plant' | 'Wings')[]
  animalStrengthWeapons?: Record<string, string>
  favoredTerrain?: string
  magicHideCompanionId?: string
  canopyCrawlerTarget?: 'Self' | 'Companion' | 'Both'
  canopyCrawlerCompanionId?: string
  enlargeCompanionSize?: 'Large' | 'Huge'
  enlargeCompanionId?: string
  apexCompanionId?: string
  shrinkCompanionId?: string
  mountedCompanionId?: string
  mountedSummon?: string
  summonInnateRanks?: { fiend?: number; plant?: number; undead?: number }
  // Companions and their equipped gear
  companions?: { id: string; name: string; type: string; equipment?: CompanionEquipmentSet; supportActive?: boolean;
    badgerRageActive?: boolean; ferocityActive?: boolean; primalHowlUsed?: boolean;
    beastmasterAdvancement?: 'Nimble' | 'Savage'; beastmasterSpecializations?: Record<string, string>;
    auspiceServitor?: 'Celestial' | 'Fiend' | 'Monitor'; auspiceSubtype?: 'Angel' | 'Devil' | 'Psychopomp' | 'Other'; auspiceLanguage?: string;
    mascotLanguage?: string; mascotBannerAffixed?: boolean; paleHorse?: 'Fire' | 'Poison' | 'Void'; spiritAspect?: 'Might' | 'Swiftness' | 'Insight' | 'Alpha' }[]
  followers?: { name?: string; type?: string; ancestry?: string; adeptSkill?: string; energyTypes?: string[] }[]
  familiar?: { name?: string; specificFamiliar?: string; spiritManifested?: boolean; spiritDestroyed?: boolean; leshyAbility?: 'Plant' | 'Fungus'; leshySecret?: 'Grasping Tendrils' | 'Purify Air' | 'Verdant Burst'; purifyAirActive?: boolean; abilities?: string[]; dailyUses?: Partial<Record<'Medic' | 'Restorative Familiar', boolean>>; abilityOptions?: { resistance?: string[]; skilled?: string[]; fastMovement?: string; porter?: 'Item Delivery' | 'Valet' }; oakenResilienceActive?: boolean; oakenResilienceRank?: number }
  waspFamiliar?: Character['familiar']
  pet?: NonNullable<Character['familiar']> & { aquatic?: boolean; fastMovement?: string }
  faithfulSteedGranted?: boolean
  // Manually added slots on top of those from class/ancestry and granted effects
  extraSlots: FeatSlot[]
  updatedAt: number
  deleted?: boolean
}
