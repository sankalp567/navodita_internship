// Compiles the Motoko sources and starts PocketIC, DFINITY's local Internet Computer simulator.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { PocketIc, PocketIcServer } from '@dfinity/pic'
import { IDL } from '@icp-sdk/core/candid'
import { Principal } from '@icp-sdk/core/principal'

const require = createRequire(import.meta.url)
const mo = require('motoko')
const here = path => new URL(path, import.meta.url)
mo.loadPackage(JSON.parse(readFileSync(require.resolve('motoko/packages/latest/base.json'))))

/** compile('main.mo', { 'main.mo': '../src/main.mo' }) -> wasm bytes */
export function compile(entry, files) {
  for (const [name, path] of Object.entries(files)) mo.write(name, readFileSync(here(path), 'utf8'))
  return new Uint8Array(mo.wasm(entry, 'ic').wasm)
}

export async function startIc(options) {
  const server = await PocketIcServer.start()
  const pic = await PocketIc.create(server.getUrl(), options)
  // The simulator's clock starts in 2021. Set it first, or going live bills every canister for the years in between.
  await pic.setTime(new Date())
  await pic.tick()
  return { pic, stop: async () => { await pic.tearDown(); await server.stop() } }
}

export const user = n => Principal.fromUint8Array(new Uint8Array([n, 1, 2, 3, 4, 5, 6, 7, 8, 1]))
export { IDL, Principal, here }

const [P, N, T, query] = [IDL.Principal, IDL.Nat, IDL.Text, ['query']]

// The principal that owns the whole supply, hard-coded in the token's main.mo.
export const OWNER = Principal.fromText('vjz3a-6ikub-avb46-s6qbb-caksw-ycru4-dyupk-2zkgv-7w5ev-5pwb4-kae')
export const tokenIdl = () => IDL.Service({
  balanceOf: IDL.Func([P], [N], query),
  getSymbol: IDL.Func([], [T], query),
  payOut: IDL.Func([], [T], []),
  transfer: IDL.Func([P, N], [T], []),
})

export const wasm = compile('main.mo', { 'main.mo': '../src/token/main.mo' })
export const deploy = async pic => {
  const { actor, canisterId } = await pic.setupCanister({ idlFactory: tokenIdl, wasm })
  return { id: canisterId, as: who => (actor.setPrincipal(who), actor) }
}
