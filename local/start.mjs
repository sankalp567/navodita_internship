// npm start: a local Internet Computer with the token installed and the faucet funded, plus the web page.
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { OWNER, deploy, here, startIc } from './ic.mjs'

const { pic, stop } = await startIc({ httpGateway: { port: 8000 } })
const token = await deploy(pic)
await token.as(OWNER).transfer(token.id, 500_000_000n)

const id = { local: token.id.toText() }
const ids = { token: id, token_assets: id }
console.log(`\n  Token canister  ${id.local}\n  Supply owner    ${OWNER.toText()}`)

// Give the web page its canister ids, open the local network on port 8000, then serve the page on 8080.
mkdirSync(here('../.dfx/local'), { recursive: true })
writeFileSync(here('../.dfx/local/canister_ids.json'), JSON.stringify(ids, null, 2))
await pic.makeLive()
const root = fileURLToPath(here('..'))
const web = spawn(process.execPath, ['node_modules/webpack/bin/webpack.js', 'serve', '--mode', 'development'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
console.log('\n  Open http://localhost:8080  (Ctrl+C stops everything)\n')

let stopping = false
async function shutDown() {
  if (stopping) return
  stopping = true
  web.kill()
  await stop()
  process.exit()
}
process.on('SIGINT', shutDown)
process.on('SIGTERM', shutDown)
web.on('exit', shutDown)
