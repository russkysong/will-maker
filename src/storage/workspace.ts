import { createDefaultLicense, createDefaultSaas, type LicenseOptions, type SaasOptions } from '../contracts/commercial'
import { createDefaultNda, type NdaOptions } from '../contracts/nda'
import { createDefaultOneWay, type OneWayOptions } from '../contracts/oneway'
import { createDefaultPrenup, type PrenupOptions } from '../contracts/prenup'
import { createDefaultServices, type ServicesOptions } from '../contracts/schema'
import { createDefaultOptions } from '../engine/defaults'
import type { LibraryClause, ReviewState, WillOptions } from '../packs/schema'

export type DocumentKind = 'will' | 'services' | 'nda' | 'saas' | 'license' | 'oneway' | 'prenup'

export interface WorkspaceData {
  documentKind: DocumentKind
  options: WillOptions
  services: ServicesOptions
  nda: NdaOptions
  saas: SaasOptions
  license: LicenseOptions
  oneway: OneWayOptions
  prenup: PrenupOptions
  review: ReviewState
  library: LibraryClause[]
}

export interface StoredMatter {
  id: string
  name: string
  updatedAt: string
  workspace: WorkspaceData
}

const recoveryKey = 'will-maker:recovery:v1'
const mattersKey = 'will-maker:matters:v1'
const maxProjectBytes = 5 * 1024 * 1024
const optionalDefaults = {
  consentToDigitalContentDisclosure: false,
  debtsPolicy: 'omit',
  mortgagePolicy: 'omit',
  personalPropertyPlan: 'omit',
  personalPropertyRecipient: '',
  funeralWishes: '',
  includeAdministrationPowers: false,
  customClauses: [],
  nonProbateAssets: [],
} as const

function invalid(path: string, expected: string): never {
  throw new Error(`Invalid ${path}: expected ${expected}.`)
}

function object(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(path, 'an object')
  return value as Record<string, unknown>
}

function string(value: unknown, path: string, limit = 1024 * 1024): string {
  if (typeof value !== 'string' || value.length > limit) invalid(path, `text up to ${limit} characters`)
  return value
}

function nonempty(value: unknown, path: string): string {
  const result = string(value, path, 1000)
  if (!result.trim()) invalid(path, 'nonempty text')
  return result
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') invalid(path, 'true or false')
  return value
}

function number(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) invalid(path, 'a finite number')
  return value
}

function choice<T extends string | number>(value: unknown, path: string, choices: readonly T[]): T {
  if (!choices.includes(value as T)) invalid(path, choices.join(' or '))
  return value as T
}

function array<T>(value: unknown, path: string, read: (value: unknown, path: string) => T): T[] {
  if (!Array.isArray(value) || value.length > 500) invalid(path, 'an array of at most 500 entries')
  return value.map((item, index) => read(item, `${path}[${index}]`))
}

function uniqueIds<T extends { id: string }>(items: T[], path: string): T[] {
  if (new Set(items.map((item) => item.id)).size !== items.length) invalid(path, 'unique IDs (duplicate found)')
  return items
}

function textFields(value: unknown, path: string, fields: string[]): Record<string, string> {
  const data = object(value, path)
  return Object.fromEntries(fields.map((key) => [key, key === 'id' ? nonempty(data[key], `${path}.${key}`) : string(data[key], `${path}.${key}`)]))
}

function options(value: unknown): WillOptions {
  const data = object(value, 'options')
  const defaults = { ...createDefaultOptions(), ...optionalDefaults }
  const result: Record<string, unknown> = {}
  const enums: Record<string, readonly (string | number)[]> = {
    packId: ['us-va', 'us-dc', 'us-upc-core'], uiMode: ['lawyer', 'consumer'],
    propertyPath: ['trust', 'utma', 'conservator', 'none'],
    residueMode: ['spouse_then_children', 'children_equal', 'named_percent', 'charity'],
    witnessCount: [2, 3], debtsPolicy: ['omit', 'residue'],
    mortgagePolicy: ['omit', 'subject_to', 'discharge'], personalPropertyPlan: ['omit', 'residue', 'named'],
  }
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = `options.${key}`
    if (!Object.hasOwn(data, key) && Object.hasOwn(optionalDefaults, key)) {
      result[key] = Array.isArray(fallback) ? [] : fallback
    } else if (enums[key]) {
      result[key] = choice(data[key], path, enums[key])
    } else if (typeof fallback === 'string') {
      result[key] = string(data[key], path)
    } else if (typeof fallback === 'boolean') {
      result[key] = boolean(data[key], path)
    } else if (typeof fallback === 'number') {
      result[key] = number(data[key], path)
    } else if (key === 'children') {
      result[key] = array(data[key], path, (item, childPath) => {
        const child = object(item, childPath)
        return { name: string(child.name, `${childPath}.name`), ...(Object.hasOwn(child, 'relationship') ? { relationship: string(child.relationship, `${childPath}.relationship`) } : {}) }
      })
    } else if (key === 'residueNamed') {
      result[key] = array(data[key], path, (item, residuePath) => {
        const residue = object(item, residuePath)
        return { name: string(residue.name, `${residuePath}.name`), percent: number(residue.percent, `${residuePath}.percent`) }
      })
    } else {
      const fields = key === 'customClauses' ? ['id', 'title', 'text'] : key === 'nonProbateAssets' ? ['id', 'description', 'beneficiary', 'notes'] : ['id', 'description', 'beneficiary']
      result[key] = uniqueIds(array(data[key], path, (item, itemPath) => textFields(item, itemPath, fields) as { id: string }), path)
    }
  }
  return result as unknown as WillOptions
}

function servicesOptions(value: unknown): ServicesOptions {
  const data = object(value, 'services')
  const defaults = createDefaultServices()
  const result: Record<string, unknown> = {}
  const enums: Record<string, readonly string[]> = {
    feeMode: ['unset', 'fixed', 'hourly'],
    termMode: ['unset', 'dated', 'until_terminated'],
    ipMode: ['unset', 'client_owns', 'provider_licenses'],
    liabilityMode: ['unset', 'fees_paid', 'stated_amount'],
  }
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = `services.${key}`
    if (!Object.hasOwn(data, key) && key === 'chosenCourts') {
      result[key] = ''
      continue
    }
    if (enums[key]) result[key] = choice(data[key], path, enums[key])
    else if (typeof fallback === 'string') result[key] = string(data[key], path)
    else if (typeof fallback === 'number') result[key] = number(data[key], path)
    else result[key] = uniqueIds(array(data[key], path, (item, itemPath) => textFields(item, itemPath, ['id', 'title', 'text']) as { id: string }), path)
  }
  return result as unknown as ServicesOptions
}

function ndaOptions(value: unknown): NdaOptions {
  const data = object(value, 'nda')
  const defaults = createDefaultNda()
  const result: Record<string, unknown> = {}
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = `nda.${key}`
    if (!Object.hasOwn(data, key) && key === 'chosenCourts') {
      result[key] = ''
      continue
    }
    if (typeof fallback === 'string') result[key] = string(data[key], path)
    else result[key] = number(data[key], path)
  }
  return result as unknown as NdaOptions
}

const commercialPacks = ['us-va', 'us-dc', 'us-upc-core', 'general', 'services', 'nda', 'saas', 'license', 'oneway', 'prenup'] as const

function commercialOptions<T extends object>(value: unknown, pathName: string, defaults: T, enums: Record<string, readonly string[]>): T {
  const data = object(value, pathName)
  const result: Record<string, unknown> = {}
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = `${pathName}.${key}`
    if (!Object.hasOwn(data, key) && key === 'chosenCourts') {
      result[key] = ''
      continue
    }
    if (enums[key]) result[key] = choice(data[key], path, enums[key])
    else if (typeof fallback === 'string') result[key] = string(data[key], path)
    else if (typeof fallback === 'number') result[key] = number(data[key], path)
    else result[key] = uniqueIds(array(data[key], path, (item, itemPath) => textFields(item, itemPath, ['id', 'title', 'text']) as { id: string }), path)
  }
  return result as unknown as T
}

const commercialEnums = {
  feeMode: ['unset', 'fixed', 'recurring'],
  termMode: ['unset', 'months', 'dated'],
  liabilityMode: ['unset', 'fees_paid', 'stated_amount'],
} as const

function ndaLike(value: unknown): OneWayOptions {
  const data = object(value, 'oneway')
  const defaults = createDefaultOneWay()
  const result: Record<string, unknown> = {}
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = `oneway.${key}`
    if (!Object.hasOwn(data, key) && key === 'chosenCourts') {
      result[key] = ''
      continue
    }
    if (typeof fallback === 'string') result[key] = string(data[key], path)
    else result[key] = number(data[key], path)
  }
  return result as unknown as OneWayOptions
}

const prenupEnums = {
  propertyMode: ['unset', 'marital', 'titled'],
  supportMode: ['unset', 'preserve', 'waive'],
  deathRightsMode: ['unset', 'preserve', 'waive'],
  disclosureMode: ['unset', 'schedules', 'waive'],
} as const

function prenupOptions(value: unknown): PrenupOptions {
  return commercialOptions(value, 'prenup', createDefaultPrenup(), prenupEnums)
}

function workspace(value: unknown): WorkspaceData {
  const data = object(value, 'workspace')
  const review = object(data.review, 'review')
  return {
    documentKind: Object.hasOwn(data, 'documentKind') ? choice(data.documentKind, 'documentKind', ['will', 'services', 'nda', 'saas', 'license', 'oneway', 'prenup']) : 'will',
    options: options(data.options),
    services: Object.hasOwn(data, 'services') ? servicesOptions(data.services) : createDefaultServices(),
    nda: Object.hasOwn(data, 'nda') ? ndaOptions(data.nda) : createDefaultNda(),
    saas: Object.hasOwn(data, 'saas') ? commercialOptions(data.saas, 'saas', createDefaultSaas(), commercialEnums) : createDefaultSaas(),
    license: Object.hasOwn(data, 'license') ? commercialOptions(data.license, 'license', createDefaultLicense(), commercialEnums) : createDefaultLicense(),
    oneway: Object.hasOwn(data, 'oneway') ? ndaLike(data.oneway) : createDefaultOneWay(),
    prenup: Object.hasOwn(data, 'prenup') ? prenupOptions(data.prenup) : createDefaultPrenup(),
    review: {
      text: string(review.text, 'review.text', 2 * 1024 * 1024),
      packId: choice(review.packId, 'review.packId', ['us-va', 'us-dc', 'us-upc-core']),
      executionType: choice(review.executionType, 'review.executionType', ['typed', 'holographic', 'unsure']),
      baselineText: string(review.baselineText, 'review.baselineText', 2 * 1024 * 1024),
      hasRun: boolean(review.hasRun, 'review.hasRun'),
      compareDraft: boolean(review.compareDraft, 'review.compareDraft'),
      sourceName: string(review.sourceName, 'review.sourceName'),
    },
    library: uniqueIds(array(data.library, 'library', (item, path) => {
      const clause = object(item, path)
      return {
        id: nonempty(clause.id, `${path}.id`), title: string(clause.title, `${path}.title`),
        text: string(clause.text, `${path}.text`), source: string(clause.source, `${path}.source`),
        version: string(clause.version, `${path}.version`),
        packId: choice(clause.packId, `${path}.packId`, commercialPacks),
        updatedAt: nonempty(clause.updatedAt, `${path}.updatedAt`),
      }
    }), 'library'),
  }
}

function parseJson(raw: string): unknown {
  checkSize(raw)
  try {
    return JSON.parse(raw, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw new Error(`Unsafe JSON key: ${key}.`)
      return value
    })
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Workspace data is not valid JSON. The existing data has not been changed.')
    throw error
  }
}

function checkSize(raw: string): void {
  if (new TextEncoder().encode(raw).length > maxProjectBytes) throw new Error('Workspace data exceeds the 5 MB limit.')
}

function envelope(value: unknown, format: string): Record<string, unknown> {
  const data = object(value, 'file')
  if (data.format !== format) invalid('file format', format)
  if (data.version !== 1) throw new Error(`Unsupported workspace version ${String(data.version)}. Expected version 1.`)
  return data
}

export function createWorkspace(): WorkspaceData {
  return {
    documentKind: 'will',
    options: { ...createDefaultOptions(), ...optionalDefaults, customClauses: [], nonProbateAssets: [] },
    services: createDefaultServices(),
    nda: createDefaultNda(),
    saas: createDefaultSaas(),
    license: createDefaultLicense(),
    oneway: createDefaultOneWay(),
    prenup: createDefaultPrenup(),
    review: { text: '', packId: 'us-upc-core', executionType: 'typed', baselineText: '', hasRun: false, compareDraft: false, sourceName: '' },
    library: [],
  }
}

export function parseWorkspace(raw: string): WorkspaceData {
  return workspace(envelope(parseJson(raw), 'will-maker-project').workspace)
}

export function serializeWorkspace(value: WorkspaceData): string {
  const raw = JSON.stringify({ format: 'will-maker-project', version: 1, workspace: value })
  const result = JSON.stringify({ format: 'will-maker-project', version: 1, workspace: parseWorkspace(raw) }, null, 2)
  checkSize(result)
  return result
}

function stored<T>(action: () => T): T {
  try {
    return action()
  } catch (error) {
    throw new Error(`Local workspace storage: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export function loadRecovery(storage: Storage): WorkspaceData | null {
  return stored(() => {
    const raw = storage.getItem(recoveryKey)
    return raw === null ? null : parseWorkspace(raw)
  })
}

export function saveRecovery(storage: Storage, value: WorkspaceData): void {
  stored(() => storage.setItem(recoveryKey, serializeWorkspace(value)))
}

export function clearRecovery(storage: Storage): void {
  stored(() => storage.removeItem(recoveryKey))
}

function matter(value: unknown, path: string): StoredMatter {
  const data = object(value, path)
  return {
    id: nonempty(data.id, `${path}.id`), name: nonempty(data.name, `${path}.name`),
    updatedAt: nonempty(data.updatedAt, `${path}.updatedAt`), workspace: workspace(data.workspace),
  }
}

export function listMatters(storage: Storage): StoredMatter[] {
  return stored(() => {
    const raw = storage.getItem(mattersKey)
    if (raw === null) return []
    const data = envelope(parseJson(raw), 'will-maker-matters')
    return uniqueIds(array(data.matters, 'matters', matter), 'matters')
  })
}

function writeMatters(storage: Storage, matters: StoredMatter[]): void {
  const raw = JSON.stringify({ format: 'will-maker-matters', version: 1, matters })
  const data = envelope(parseJson(raw), 'will-maker-matters')
  uniqueIds(array(data.matters, 'matters', matter), 'matters')
  stored(() => storage.setItem(mattersKey, raw))
}

export function saveMatter(storage: Storage, value: StoredMatter): void {
  const next = matter(value, 'matter')
  const matters = listMatters(storage)
  const index = matters.findIndex((item) => item.id === next.id)
  if (index === -1) matters.push(next)
  else matters[index] = next
  writeMatters(storage, matters)
}

export function deleteMatter(storage: Storage, id: string): void {
  writeMatters(storage, listMatters(storage).filter((item) => item.id !== id))
}
