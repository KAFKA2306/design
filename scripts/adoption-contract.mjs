import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CONFIG_NAME, LOCK_NAME, MANAGED_START, MANAGED_END, MANAGED_SOURCES,
  loadConsumerConfig, resolveWithin, sha256, stableStringify, toPosix,
} from './portable-conformance.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
export const DESIGN_ROOT = path.resolve(scriptDir, '..')
export {
  CONFIG_NAME, LOCK_NAME, MANAGED_START, MANAGED_END, MANAGED_SOURCES,
  loadConsumerConfig, readJson, resolveWithin, sha256, stableStringify, toPosix, validateConfig, validateLock,
} from './portable-conformance.mjs'

export function currentDesignSha() {
  const value = execFileSync('git', ['-C', DESIGN_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  if (!/^[0-9a-f]{40}$/.test(value)) throw new Error(`Unable to resolve full design SHA: ${value}`)
  return value
}

export function buildResolvedManifest(consumerRoot, config) {
  const managedFiles = MANAGED_SOURCES.map(({ source, target }) => {
    const sourcePath = path.join(DESIGN_ROOT, source)
    if (!fs.existsSync(sourcePath)) throw new Error(`Canonical managed source is missing: ${source}`)
    const targetPath = resolveWithin(consumerRoot, path.join(config.managedDir, target), `managed target ${target}`)
    const bytes = fs.readFileSync(sourcePath)
    return {
      source,
      sourcePath,
      target,
      targetPath,
      consumerPath: toPosix(path.relative(consumerRoot, targetPath)),
      content: bytes.toString('utf8'),
      sha256: sha256(bytes),
    }
  })

  const manifest = {
    schemaVersion: 1,
    preset: config.preset,
    assets: managedFiles.map(({ source, consumerPath, sha256: hash }) => ({ source, target: consumerPath, sha256: hash })),
  }

  return { managedFiles, manifest, manifestHash: sha256(stableStringify(manifest)) }
}

export function buildIntegrationBlock(consumerRoot, config, managedFiles) {
  const cssEntryPath = resolveWithin(consumerRoot, config.cssEntry, `${CONFIG_NAME}.cssEntry`)
  const cssDir = path.dirname(cssEntryPath)
  const imports = managedFiles.filter(({ source }) => source.endsWith('.css')).map(({ targetPath }) => {
    let relative = toPosix(path.relative(cssDir, targetPath))
    if (!relative.startsWith('.')) relative = `./${relative}`
    return `@import "${relative}";`
  })
  const block = `${MANAGED_START}\n${imports.join('\n')}\n${MANAGED_END}`
  return { cssEntryPath, block, blockHash: sha256(block) }
}

export function resolveConsumerIntegration(consumerPath) {
  const consumerRoot = path.resolve(consumerPath)
  if (!fs.existsSync(consumerRoot) || !fs.statSync(consumerRoot).isDirectory()) {
    throw new Error(`Consumer directory does not exist: ${consumerRoot}`)
  }
  const { config } = loadConsumerConfig(consumerRoot)
  assertPinnedToCurrentDesign(config)
  const resolved = buildResolvedManifest(consumerRoot, config)
  const integration = buildIntegrationBlock(consumerRoot, config, resolved.managedFiles)
  return { consumerRoot, config, resolved, integration }
}

export function configHash(config) {
  return sha256(stableStringify(config))
}

export function logoHash(consumerRoot, config) {
  if (config.logo === undefined) return null
  const logoPath = resolveWithin(consumerRoot, config.logo, `${CONFIG_NAME}.logo`)
  if (!fs.existsSync(logoPath) || !fs.statSync(logoPath).isFile()) throw new Error(`Configured logo is missing: ${config.logo}`)
  return sha256(fs.readFileSync(logoPath))
}

export function expectedLock(consumerRoot, config, resolved, integration) {
  return {
    schemaVersion: 1,
    designSha: config.designSha,
    preset: config.preset,
    configHash: configHash(config),
    manifestHash: resolved.manifestHash,
    logoHash: logoHash(consumerRoot, config),
    installedRegistryItems: [],
    managedFiles: resolved.managedFiles.map((item) => ({ path: item.consumerPath, sha256: item.sha256 })),
    integration: {
      cssEntry: toPosix(config.cssEntry),
      blockHash: integration.blockHash,
    },
  }
}

export function formatJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`
}

export function assertPinnedToCurrentDesign(config) {
  const head = currentDesignSha()
  if (config.designSha !== head) {
    throw new Error(`${CONFIG_NAME}.designSha=${config.designSha} does not match checked-out design HEAD=${head}`)
  }
  return head
}

export function parseConsumerArgument(args, usage, unexpected) {
  const index = args.indexOf('--consumer')
  if (index === -1 || !args[index + 1] || args[index + 1].startsWith('--')) {
    throw new Error(usage)
  }
  if (args.length !== index + 2) throw new Error(unexpected)
  return args[index + 1]
}
