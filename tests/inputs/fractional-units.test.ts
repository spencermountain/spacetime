import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'tape'

test('fractional date parts return without blocking', t => {
  // A timer on the same event loop cannot interrupt a stuck setter.
  const file = fileURLToPath(new URL('./_fractional-units.ts', import.meta.url))
  const result = spawnSync(process.execPath, ['--import', 'tsx', file], {
    encoding: 'utf8',
    timeout: 5000,
    killSignal: 'SIGKILL'
  })
  const last = result.stdout?.trim().split('\n').at(-1) || 'startup'
  const reason = result.error?.message || result.stderr || result.signal
  t.equal(result.status, 0, result.status === 0 ? 'all calls returned' : `${last} failed — ${reason}`)
  t.end()
})
