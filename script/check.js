// Loads every shipped config with the real tools; fails on any load error.
const {execFileSync} = require('node:child_process')
const bin = name => `node_modules/.bin/${name}`
const fallowConfigs = [
  'fallow/basic.jsonc',
  'fallow/recommended.jsonc',
  'fallow/strict.jsonc',
  'fallow/dead-code.tidy.jsonc',
  'fallow/complexity.tidy.jsonc',
  'fallow/health.tidy.jsonc',
  'fallow/duplication.tidy.jsonc',
  'fallow/architecture.tidy.jsonc',
  'fallow/styling.tidy.jsonc',
  'fallow/all.tidy.jsonc',
]
const EXPECTED_CACHE_DIR = '.cache/fallow'
for (const config of fallowConfigs) {
  const resolved = JSON.parse(execFileSync(bin('fallow'), ['config', 'show', '-c', config], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }))
  if (resolved.cache?.dir !== EXPECTED_CACHE_DIR) {
    throw new Error(`${config}: cache.dir is ${resolved.cache?.dir}, expected ${EXPECTED_CACHE_DIR}`)
  }
  console.log(`${config} ok`)
}
const depcruise = require('./../depcruise/basic.cjs')
if (!Array.isArray(depcruise.forbidden)) throw new Error('depcruise/basic.cjs: forbidden missing')
execFileSync(bin('depcruise'), ['--config', 'depcruise/basic.cjs', '--output-type', 'err', 'script'], {stdio: 'inherit'})
console.log('depcruise/basic.cjs ok')

// ESM helpers: load and build rules.
import('./../depcruise/hygiene.mjs').then(async ({hygiene}) => {
  const {layers, noCircular, notTo, onlyFrom} = await import('./../depcruise/boundaries.mjs')
  const {baseOptions, svelteResolve, nodeResolve} = await import('./../depcruise/options.mjs')
  const a = {name: 'a', path: '^a'}
  const b = {name: 'b', path: '^b'}
  const rules = [
    ...hygiene(), noCircular(), ...layers([a, b]), notTo(a, b),
    onlyFrom('x', {scope: '^a', gateway: '^a/g', to: {path: 'x'}}),
  ]
  if (rules.length !== 15 || !baseOptions || !svelteResolve) throw new Error('depcruise helpers broken')
  if (!nodeResolve || !nodeResolve.exportsFields.includes('exports')) throw new Error('depcruise options: nodeResolve broken')
  console.log('depcruise helpers ok')
})
