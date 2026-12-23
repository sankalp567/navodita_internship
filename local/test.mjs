import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { IDL, OWNER, deploy, startIc, user, wasm } from './ic.mjs'

const [ANA, BEN] = [user(1), user(2)]
let ic, token

/** Sends several calls so that they run side by side, and returns every answer. */
async function atOnce(sender, method, args) {
  const calls = []
  for (const arg of args) calls.push(await ic.pic.submitCall({ canisterId: token.id, method, arg, sender }))
  const answers = []
  for (const call of calls) answers.push(IDL.decode([IDL.Text], await ic.pic.awaitCall(call))[0])
  return answers
}
const transferArg = (to, amount) => new Uint8Array(IDL.encode([IDL.Principal, IDL.Nat], [to, amount]))
const nothing = new Uint8Array(IDL.encode([], []))
const balance = who => token.as(who).balanceOf(who)

before(async () => { ic = await startIc(); token = await deploy(ic.pic) })
after(() => ic.stop())

describe('DANG token', () => {
  test('the owner starts with the whole supply', async () => {
    assert.equal(await balance(OWNER), 1_000_000_000n)
    assert.equal(await token.as(ANA).getSymbol(), 'DANG')
  })
  test('the faucet is empty until the owner funds it', async () => {
    assert.match(await token.as(ANA).payOut(), /insufficient/)
    assert.equal(await token.as(OWNER).transfer(token.id, 500_000_000n), 'success')
  })
  test('the faucet pays 10,000 once per account', async () => {
    assert.equal(await token.as(ANA).payOut(), 'success')
    assert.equal(await balance(ANA), 10_000n)
    assert.match(await token.as(ANA).payOut(), /already/)
  })
  test('a transfer moves tokens from sender to receiver', async () => {
    assert.equal(await token.as(ANA).transfer(BEN, 2_500n), 'success')
    assert.deepEqual([await balance(ANA), await balance(BEN)], [7_500n, 2_500n])
  })
  test('spending more than the balance is refused', async () => {
    assert.match(await token.as(BEN).transfer(ANA, 2_501n), /insufficient/)
  })
  test('one-at-a-time calls never change the total supply', async () => {
    let sum = 0n
    for (const who of [OWNER, token.id, ANA, BEN]) sum += await balance(who)
    assert.equal(sum, 1_000_000_000n)
  })
  test('balances survive an upgrade', async () => {
    await ic.pic.upgradeCanister({ canisterId: token.id, wasm })
    assert.deepEqual([await balance(ANA), await balance(BEN)], [7_500n, 2_500n])
  })
})

// These record what the contract does today. They are explained in the README and the report.
describe('known issues', () => {
  test('sending the exact full balance is refused', async () => {
    assert.match(await token.as(BEN).transfer(ANA, 2_500n), /insufficient/)
  })
  test('three transfers at once to one receiver all report success, but only one moves money', async () => {
    const shop = user(3)
    assert.deepEqual(await atOnce(ANA, 'transfer', Array(3).fill(transferArg(shop, 7_000n))), ['success', 'success', 'success'])
    assert.deepEqual([await balance(ANA), await balance(shop)], [500n, 7_000n])
  })
  test('three transfers at once to three receivers create tokens from nothing', async () => {
    const [payer, ...shops] = [user(10), user(11), user(12), user(13)]
    await token.as(payer).payOut()
    await atOnce(payer, 'transfer', shops.map(s => transferArg(s, 9_000n)))
    const held = [await balance(payer), ...await Promise.all(shops.map(balance))]
    assert.deepEqual(held, [1_000n, 9_000n, 9_000n, 9_000n]) // 28,000 tokens from a claim of 10,000
  })
  test('claims sent at once all report success, but pay once', async () => {
    const eve = user(20)
    assert.deepEqual(await atOnce(eve, 'payOut', Array(3).fill(nothing)), ['success', 'success', 'success'])
    assert.equal(await balance(eve), 10_000n)
  })
})
