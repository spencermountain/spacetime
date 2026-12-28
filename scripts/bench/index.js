/* eslint-disable no-console */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import benchmark from './_lib.js'
import cases from './cases.js'

const root = fileURLToPath(new URL('../../', import.meta.url))
const resultsFile = new URL('./results.jsonl', import.meta.url)
const pkg = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))
const write = process.argv.includes('--write')
const useColor = Boolean(process.stdout.isTTY) && !Object.hasOwn(process.env, 'NO_COLOR')
const color = (code, text) => useColor ? `\u001b[${code}m${text}\u001b[0m` : text

const readPrevious = () => {
  if (!fs.existsSync(resultsFile)) {
    return null
  }
  const lines = fs.readFileSync(resultsFile, 'utf8').trim().split('\n').filter(Boolean)
  return lines.length ? JSON.parse(lines[lines.length - 1]) : null
}

const change = (before, after) => {
  const percent = 100 * (after / before - 1)
  if (Math.abs(percent) < 4) {
    return color(36, '● equal to last run')
  }
  if (percent > 0) {
    return color(32, `▲ ${percent.toFixed(2)}% faster`)
  }
  return color(31, `▼ ${Math.abs(percent).toFixed(2)}% slower`)
}

const metadata = async () => {
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  // Match the min.js build without changing checked-in build artifacts.
  const { rollup } = await import('rollup')
  const { default: terser } = await import('@rollup/plugin-terser')
  const { default: esbuild } = await import('rollup-plugin-esbuild')
  // strip types only, like rollup.config.js
  const bundle = await rollup({
    input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
    plugins: [esbuild({ target: 'es2022', minify: false })],
  })
  const { output } = await bundle.generate({
    format: 'umd', name: 'spacetime', plugins: [terser()],
    banner: `/* spencermountain/${pkg.name} ${pkg.version} ${pkg.license} */`,
  })
  await bundle.close()
  return { commit, filesize: `${(Buffer.byteLength(output[0].code) / 1000).toFixed(2)}kb` }
}

const previous = readPrevious()
const result = benchmark(cases)
console.log(`${color(1, result.score.toFixed(2))} ${color(2, 'runs/sec')}`)
const comparable = Number.isFinite(previous?.score) && previous.score > 0
if (!result.stable) {
  console.log(color(33, '◆ system too busy — try again'))
  console.log(color(2, 'not saved (unstable run)'))
  process.exitCode = 1
} else {
  if (comparable) {
    console.log(change(previous.score, result.score))
  } else {
    console.log(color(33, '● baseline'))
  }
  if (write) {
    const saved = {
      desc: '',
      timestamp: new Date().toISOString().slice(0, 10),
      libraryVersion: pkg.version,
      score: Number(result.score.toFixed(4)),
      ...await metadata(),
    }
    fs.writeFileSync(resultsFile, `${JSON.stringify(saved)}\n`)
    console.log(color(2, 'saved to scripts/bench/results.jsonl'))
  } else {
    console.log(color(2, 'not saved (use --write to profile and save)'))
  }
}
