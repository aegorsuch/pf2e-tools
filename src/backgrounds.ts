import { plain } from './plain.ts'
import type { Character, ContentEntry, GameSystem } from './types.ts'

type Link = { name: string; start: number; end: number }
type Grant = { name: string; choice?: string }

const names = (value: unknown) => typeof value === 'string'
  ? value.split(/,\s*(?![^()]*\))/).map(name => name.trim().replace(/\bLore(?:\s+Lore)+\b/gi, 'Lore')).filter(Boolean) : []
export const isOpenBackgroundLore = (name: string) => /\blore\b/i.test(name) && !/^[\w' -]+ Lore$/i.test(name)

export const PROFESSION_LORES = [
  'Academia', 'Accounting', 'Architecture', 'Art', 'Astronomy', 'Carpentry', 'Circus', 'Driving',
  'Engineering', 'Farming', 'First Ones', 'Fishing', 'Fortune-Telling', 'Games', 'Genealogy', 'Gladiatorial',
  'Guild', 'Heraldry', 'Herbalism', 'Hunting', 'Labor', 'Legal', 'Library', 'Military',
  'Alcohol', 'Baking', 'Butchering', 'Cooking', 'Tea', 'Mercantile', 'Midwifery', 'Milling',
  'Mining', 'Physical Science', 'Piloting', 'Sailing', 'Scouting', 'Scribing', 'Stabling', 'Tanning', 'Theater',
  'Underworld', 'Warfare', 'Brewing', 'Distilling', 'Traps', 'Locks', 'Runes',
  'Mortuary', 'Metallurgy', 'Water Filtration', 'Aquaculture', 'Lumber', 'Ranching', 'Corporate', 'Piracy',
].map(topic => `${topic} Lore`).sort((a, b) => a.localeCompare(b))

function namedLores(value: string) {
  const text = plain(value).replace(/\{\{[^{}]*?"([^"]+)"\}\}/g, '$1')
  const found = text.match(/\b[A-Z][\w'-]*(?:\s+(?:of|the|[A-Z][\w'-]*))* Lore\b/g) ?? []
  return [...new Set(found.map(name => name.replace(/^(?:This|The) /, '')))]
}

export function backgroundLoreOptions(background: ContentEntry) {
  return namedLores(names(background.data.skill).filter(isOpenBackgroundLore).join(', '))
}

export function characterDeityLores(characters: Character[], extraLores: string[] = []) {
  const lores = new Map<string, string>()
  const add = (value: string) => {
    const lore = value.trim().replace(/\s+/g, ' ')
    if (/^.+ Lore$/i.test(lore) && !lores.has(lore.toLowerCase())) lores.set(lore.toLowerCase(), lore)
  }
  for (const character of characters) {
    if (character.deleted) continue
    if (character.deity?.trim()) add(`${character.deity.trim()} Lore`)
    for (const name of [character.background, ...character.feats.filter(feat => feat.name === 'Free Heart').map(feat => feat.choice)]) {
      const saved = /^Acolyte \((.+ Lore)\)$/.exec(name ?? '')
      if (saved) add(saved[1])
    }
  }
  extraLores.forEach(add)
  return [...lores.values()].sort((a, b) => a.localeCompare(b))
}

export function catalogDeityLores(entries: ContentEntry[], systems: GameSystem[]) {
  return characterDeityLores([], entries.filter(entry => entry.kind === 'deity' && !entry.deleted
    && entry.name.trim() && entry.systems.some(system => systems.includes(system)))
    .map(entry => `${entry.name.trim()} Lore`))
}

export function normalizeAcolyte(character: Character): Character {
  const legacy = (value?: string) => /^Acolyte \(.+ Lore\)$/.test(value ?? '')
  const background = legacy(character.background) ? 'Acolyte' : character.background
  const feats = character.feats.map(feat => feat.name === 'Free Heart' && legacy(feat.choice)
    ? { ...feat, choice: 'Acolyte' } : feat)
  return background !== character.background || feats.some((feat, index) => feat !== character.feats[index])
    ? { ...character, background, feats } : character
}

export function deityBackgroundEntries(entries: ContentEntry[]) {
  const deities = entries.filter(entry => entry.kind === 'deity' && !entry.deleted
    && names(entry.data.skill).length && names(entry.data.attribute).length)
  return entries.flatMap(entry => {
    if (entry.kind !== 'background' || entry.name !== 'Disciple' || !entry.systems.includes('sf2e')) return [entry]
    return [
      { ...entry, data: { ...entry.data, background_choice_required: true } },
      ...deities.filter(deity => deity.systems.some(system => entry.systems.includes(system)))
        .map(deity => {
          const skills = names(deity.data.skill)
          return {
            ...entry, id: `${entry.id}:deity:${encodeURIComponent(deity.name)}`, name: `Disciple (${deity.name})`,
            data: { ...entry.data, background_base: entry.name, background_deity: deity.name,
              background_choice_required: false, attribute: deity.data.attribute,
              skill: [...(skills.length === 1 ? skills : []), `${deity.name} Lore`].join(', '),
              background_skill_options: skills.length > 1 ? skills.join(', ') : '' },
          }
        }),
    ]
  })
}

export function backgroundLoreCount(entry?: ContentEntry) {
  const open = names(entry?.data.skill).filter(isOpenBackgroundLore).length
  if (!open || !entry) return 0
  const count = /\btrained in (one|two|three|four|[1-4]) Lore skills?\b/i.exec(entry.description)?.[1]?.toLowerCase()
  const quantities: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 }
  return Math.max(open, count ? quantities[count] ?? Number(count) : 0)
}
const grant = (name: string): Grant => {
  const choice = /^(Assurance|Terrain Expertise|Specialty Crafting|Additional Lore) \(([^)]+)\)$/.exec(name)
  return choice ? { name: choice[1], choice: choice[2] } : { name }
}

function choiceNames(label: string) {
  label = label.replace(/\bLore(?:\s+Lore)+\b/gi, 'Lore')
  if (!/\bor\b/.test(label)) return [label]
  return label.split(/,\s*(?:or\s+)?|\s+or\s+/).filter(Boolean)
    .map(name => / Lore$/.test(label) && !/ Lore$/.test(name) ? `${name} Lore` : name)
}

function links(markdown: string, kind: 'skills' | 'feats'): Link[] {
  const found = [...markdown.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].filter(match =>
    new RegExp(`^/(?:${kind}\\.aspx|${kind}/)`, 'i').test(match[2]))
    .flatMap(match => choiceNames(match[1])
      .map(name => ({ name, start: match.index, end: match.index + match[0].length })))
  if (kind === 'skills') for (const match of markdown.matchAll(/\b(?:the|and|or)\s+(?:the\s+)?([A-Z][\w'-]*(?: [A-Z][\w'-]*)* Lore)\b/g)) {
    const start = match.index + match[0].length - match[1].length
    if (!found.some(link => start >= link.start && start < link.end))
      found.push({ name: match[1], start, end: start + match[1].length })
  }
  return found.sort((a, b) => a.start - b.start)
}

function alternatives(markdown: string, items: Link[]) {
  const groups: string[][] = []
  let run: Link[] = []
  const finish = () => {
    if (run.length > 1) {
      const body = markdown.slice(run[0].start, run.at(-1)!.end)
      const prefix = markdown.slice(0, run[0].start)
      const example = prefix.lastIndexOf('(') > prefix.lastIndexOf(')')
        && /\b(?:such as|for example)\b/i.test(prefix.slice(prefix.lastIndexOf('(')))
      if (/\bor\b/i.test(plain(body)) && !example) groups.push([...new Set(run.map(item => item.name))])
    }
    run = []
  }
  for (const item of items) {
    const previous = run.at(-1)
    if (previous && !/^(?:\s|,|\bor\b|\bthe\b|\bskills?\b|\bfeats?\b)*$/i.test(plain(markdown.slice(previous.end, item.start)))) finish()
    run.push(item)
  }
  finish()
  return groups
}

function choices(entry: ContentEntry, markdown: string) {
  const paragraphs = markdown.split(/\n\s*\n/).filter(paragraph => /\b(?:trained in|you gain)\b/i.test(plain(paragraph)))
  const rules = paragraphs.join('\n\n')
  const skillLinks = links(rules, 'skills')
  const featLinks = links(rules, 'feats')
  const skillGroups = alternatives(rules, skillLinks)
  const featGroups = alternatives(rules, featLinks)
  const paired = new Map<string, Grant[]>()
  for (const feat of featLinks) {
    const before = plain(rules.slice(0, feat.start))
    const after = plain(rules.slice(feat.end))
    const skill = skillGroups.flat().find(name =>
      after.startsWith(`if you chose ${name}`) || after.startsWith(`if you selected ${name}`)
      || before.endsWith(`If you selected ${name}, you gain the`) || before.endsWith(`If you chose ${name}, you gain the`))
    if (skill) paired.set(skill, [...(paired.get(skill) ?? []), grant(feat.name)])
  }
  const conditional = new Set([...paired.values()].flat().map(feat => feat.name))
  const loreGroups = skillGroups.filter(group => group.every(name => / Lore$/i.test(name)))
  let rawSkills = names(entry.data.skill)
  const openIndex = rawSkills.findIndex(isOpenBackgroundLore)
  const examples = [...plain(rules).matchAll(/\b(?:such as|for example)\s+([^.;)\n]*?)(?=\s+You gain\b|[.;)\n]|$)/gi)]
    .flatMap(match => namedLores(match[1]))
  if (openIndex >= 0 && examples.length) {
    rawSkills = rawSkills.flatMap((name, index) => index === openIndex
      ? [`${name} (such as ${[...new Set(examples)].join(' or ')})`]
      : index > openIndex && (/^(?:such as|for example)\b/i.test(name)
        || examples.includes(name.replace(/^or\s+/i, '').replace(/\s+skill[.]?$/i, ''))) ? [] : [name])
  }
  const indexedSkills = rawSkills.flatMap(raw => {
    const name = plain(raw).replace(/\s+skill[.]?$/i, '').trim()
    const fixedLore = /^([\w' -]+ Lore)\s*\.\s*Add\b/i.exec(name)
      ?? /\bThis ([\w' -]+ Lore) skill can be used\b/i.exec(name)
    if (fixedLore) return [fixedLore[1]]
    const schoolLore = /^(.+? Lore) or a Lore skill associated with your school[.]?$/i.exec(name)
    if (schoolLore && entry.systems.includes('pf2e')) return [schoolLore[1]]
    if (loreGroups.some(group => group.every(lore => name.includes(lore)))) return []
    const combined = name.split(/\s+and (?:the )?/i)
    if (combined.length > 1 && combined.every(skill => /^[\w' -]+ Lore$/i.test(skill))) return combined
    return / Lore$/i.test(name) ? choiceNames(name.replace(/^or\s+/, '')) : [name]
  })
  const unlinkedLores = [...plain(rules).matchAll(/\b(?:the|and|or)\s+(?:the\s+)?([A-Z][\w'-]*(?: [A-Z][\w'-]*)* Lore)\b/g)]
    .map(match => match[1])
  const fixedSkills = [...new Set(indexedSkills.length ? indexedSkills : [...skillLinks.map(link => link.name), ...unlinkedLores])]
    .filter(name => /^[A-Z][\w'-]*(?: [A-Z][\w'-]*)*$/.test(name) || isOpenBackgroundLore(name))
    .filter(name => !skillGroups.some(group => group.includes(name) || group.includes(`${name} Lore`)))
    .filter(name => name !== 'Lore' || !loreGroups.length || !/\bcorresponding\s+Lore\s+skill\s*:/i.test(plain(rules)))
  const fixedFeats = [...new Set([...names(entry.data.feat), ...featLinks.filter(feat =>
    /\byou (?:also )?gain(?: the)?$/i.test(plain(rules.slice(0, feat.start)))).map(feat => feat.name)])]
    .map(grant).filter(feat => !conditional.has(feat.name) && !featGroups.some(group => group.map(name => grant(name).name).includes(feat.name)))
  let variants = [{ labels: [] as string[], skills: fixedSkills, feats: fixedFeats, selectedSkill: '' }]
  for (const group of skillGroups) variants = variants.flatMap(variant => group.map(skill => ({
    labels: [...variant.labels, skill], skills: [...variant.skills, skill],
    feats: [...variant.feats, ...(paired.get(skill) ?? [])],
    selectedSkill: / lore$/i.test(skill) ? variant.selectedSkill : skill,
  })))
  for (const group of featGroups) variants = variants.flatMap(variant => group.map(name => ({
    ...variant, labels: [...variant.labels, name], feats: [...variant.feats, grant(name)],
  })))
  return { variants, fixedSkills, fixedFeats, hasChoices: skillGroups.length > 0 || featGroups.length > 0 }
}

export function backgroundEntries(entry: ContentEntry, markdown: string): ContentEntry[] {
  const result = baseBackgroundEntries(entry, markdown)
  if (entry.name !== 'Refugee' || !entry.systems.includes('pf2e') || !result.length) return result
  const base = result[0]
  const skills = names(base.data.skill).filter(skill => !isOpenBackgroundLore(skill))
  return [...result, { ...base, id: `${entry.id}:variant:Kyonin`, name: `${entry.name} (Kyonin)`,
    data: { ...base.data, background_base: entry.name, skill: [...skills, 'Kyonin Lore'].join(', '), background_choice_required: false } }]
}

function baseBackgroundEntries(entry: ContentEntry, markdown: string): ContentEntry[] {
  if (!markdown.trim()) return [entry]
  const listed = /\b(?:one of the following Lore skills of your choice:|your choice of the|Lore skills associated with a profession, as befits your history:)\s+(.+)$/i
    .exec(plain(String(entry.data.skill ?? '')))
  if (listed) {
    const loreNames = [...new Set(listed[1].match(/\b[A-Z][\w'-]*(?:\s+(?:of|the|[A-Z][\w'-]*))* Lore\b/g) ?? [])]
    if (loreNames.length > 1) {
      const skills = names(entry.data.skill).filter(name => !/\blore\b/i.test(name))
      return [{ ...entry, data: { ...entry.data, skill: skills.join(', '), background_choice_required: true } },
        ...loreNames.map(lore => ({
          ...entry, id: `${entry.id}:variant:${encodeURIComponent(lore)}`, name: `${entry.name} (${lore})`,
          data: { ...entry.data, background_base: entry.name, background_choice_required: false,
            skill: [...skills, lore].join(', ') },
        }))]
    }
  }
  const packages = markdown.split(/\n\s*\n/).flatMap(paragraph => {
    const heading = /^\s*\*\*([^*:]+)\*\*:/.exec(paragraph)
    return heading && /\btrained in\b/i.test(paragraph) ? [{ label: heading[1], rules: paragraph }] : []
  })
  const former = /Choose whether[\s\S]*?through (\w+) or (\w+)[\s\S]*?For the former,([\s\S]*?)For the latter,([\s\S]*?)(?:<br|$)/i.exec(markdown)
  if (former) packages.push(...[former[1], former[2]].map((label, index) => ({
    label: label[0].toUpperCase() + label.slice(1), rules: former[index + 3],
  })))
  if (packages.length > 1) {
    const variants = packages.flatMap(pkg => backgroundEntries({
      ...entry, id: `${entry.id}:package:${encodeURIComponent(pkg.label)}`, name: `${entry.name} (${pkg.label})`,
      data: { ...entry.data, skill: '', feat: '', background_base: entry.name },
    }, pkg.rules).filter(variant => !variant.data.background_choice_required))
    const common = (field: 'skill' | 'feat') => names(variants[0]?.data[field])
      .filter(name => variants.every(variant => names(variant.data[field]).includes(name))).join(', ')
    return [{ ...entry, data: { ...entry.data, skill: common('skill'), feat: common('feat'), background_choice_required: true } }, ...variants]
  }
  const { variants, fixedSkills, fixedFeats, hasChoices } = choices(entry, markdown)
  if (entry.name === 'Street Urchin' && entry.systems.includes('pf2e')) {
    const skills = fixedSkills.filter(skill => !isOpenBackgroundLore(skill))
    return [{ ...entry, data: { ...entry.data, background_choice_required: true } },
      ...['Absalom', 'Kenabres', 'Katapesh', 'Magnimar'].map(city => ({
        ...entry, id: `${entry.id}:variant:${city}`, name: `${entry.name} (${city})`,
        data: { ...entry.data, background_base: entry.name,
          skill: [...skills, `${city} Lore`].join(', '), feat: fixedFeats.map(feat => feat.name).join(', '),
          background_choice_required: city !== 'Kenabres' && !plain(markdown).includes(`${city} Lore`) },
      }))]
  }
  if (!hasChoices && (markdown.match(/\btrained in\b/gi)?.length ?? 0) > 1) return [entry]
  if (!hasChoices) return [{ ...entry, data: { ...entry.data,
    skill: fixedSkills.join(', '), feat: fixedFeats.map(feat => feat.name).join(', '),
    ...Object.fromEntries(fixedFeats.filter(feat => feat.choice).map(feat => [`background_choice_${feat.name}`, feat.choice ?? ''])),
  } }]
  const commonSkills = variants[0].skills.filter(name => variants.every(variant => variant.skills.includes(name)))
  const commonFeats = variants[0].feats.filter(feat => variants.every(variant => variant.feats.some(other => other.name === feat.name)))
  return [{ ...entry, data: { ...entry.data, skill: commonSkills.join(', '), feat: commonFeats.map(feat => feat.name).join(', '),
    background_choice_required: true } }, ...variants.map(variant => {
    const label = variant.labels.join(', ')
    const terrain = [...plain(markdown).matchAll(/\b([a-z]+) if you have ([A-Z][\w' -]*? Lore)\b/g)]
      .find(match => variant.skills.includes(match[2]))?.[1]
    return { ...entry, id: `${entry.id}:variant:${encodeURIComponent(label)}`, name: `${entry.name} (${label})`,
      data: { ...entry.data, background_base: entry.name, background_skill: variant.selectedSkill,
        ...Object.fromEntries(variant.feats.filter(feat => feat.choice).map(feat => [`background_choice_${feat.name}`, feat.choice ?? ''])),
        ...(terrain && variant.feats.some(feat => feat.name === 'Terrain Expertise')
          ? { 'background_choice_Terrain Expertise': terrain[0].toUpperCase() + terrain.slice(1) } : {}),
        ...(/\bwith the chosen lore\b/i.test(plain(markdown)) && variant.feats.some(feat => feat.name === 'Assurance')
          ? { background_choice_Assurance: variant.skills.find(skill => / Lore$/i.test(skill)) ?? '' } : {}),
        skill: [...new Set(variant.skills)].join(', '), feat: [...new Set(variant.feats.map(feat => feat.name))].join(', ') } }
  })]
}
