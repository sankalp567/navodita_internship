<p align="center"><img src="docs/images/banner.svg" alt="DANG token: a tap drips coins into a wallet" width="100%"></p>

# DANG, a token with a tap

A small cryptocurrency on the Internet Computer. One contract keeps a billion coins and a list of who holds what. One page lets you do three things: **open the tap** for 10,000 free coins, **check** any balance, and **send** coins to someone.

I made it in January 2024, during my Full-Stack Development Internship at **Navodita Infotech** (26 December 2023 to 25 January 2024).

**[Read the report (PDF)](docs/Navodita_Internship_Report.pdf)** · [Try it](#try-it) · [What I tested](#what-i-tested) · [The bug worth reading about](#the-bug-worth-reading-about)

<p align="center"><img src="docs/images/demo.gif" alt="Claiming 10,000 DANG, checking the balance, sending 2,500, and being refused a second claim" width="760"></p>
<p align="center"><sub>A real run: claim, check, send, and a second claim turned away.</sub></p>

## How it works

```mermaid
flowchart LR
    V([Visitor]) --> P["React page"]
    P -->|payOut| C
    P -->|balanceOf| C
    P -->|transfer| C
    subgraph C["Token canister"]
      direction TB
      H["<b>balances</b><br/>a hash map: fast, but wiped by an upgrade"]
      S["<b>balanceEntries</b><br/>a stable array: survives an upgrade"]
      H -->|before an upgrade| S
      S -->|after an upgrade| H
    end
```

| Call | What it does |
|---|---|
| `balanceOf(who)` | Returns a balance. Free and instant |
| `getSymbol()` | Returns `DANG` |
| `payOut()` | Pays the caller 10,000 coins, once, out of the contract's own balance |
| `transfer(to, amount)` | Moves coins from the caller to someone else |

Two choices I like in it:

- **The tap can run dry.** `payOut` spends coins the owner put there. It does not invent new ones.
- **Balances survive an upgrade.** They are copied to stable memory before new code goes in, and back afterwards.

## Try it

You need Node.js on macOS or Linux (on Windows, use WSL). No wallet, no account, no `dfx`: it runs on [PocketIC](https://github.com/dfinity/pocketic), DFINITY's local simulator.

```bash
git clone https://github.com/sankalp567/navodita_internship
cd navodita_internship/local
npm run setup    # once; downloads the simulator, about 50 MB
npm start        # then open http://localhost:8080
```

The page has no login, so you are the anonymous account: `2vxsx-fae`. Paste that into the balance box after you open the tap.

To put it on a real network, first change `owner` in `src/token/main.mo` to your own principal. That account receives the whole supply.

## What I tested

`npm test` compiles the contract and runs it on the simulator. All 11 tests pass: 7 show what works, 4 record known problems.

| It works | It breaks, and the test proves it |
|---|---|
| The owner starts with the whole supply | You cannot send your exact full balance |
| An empty tap refuses | Three transfers at once say "success", one moves money |
| The tap pays 10,000, once per account | Three transfers at once **create coins** |
| Transfers move coins; overspending is refused | Three claims at once all say "success", one pays |
| The total never changes, one call at a time | |
| Balances survive an upgrade | |

I also used the page in a real browser: 7 checks, all passed.

## The bug worth reading about

Give one account 10,000 coins. Send 9,000 to three people **at the same moment**. All three get paid:

| | Before | After |
|---|---|---|
| Sender | 10,000 | 1,000 |
| Three receivers | 0 | 9,000 + 9,000 + 9,000 |
| **Total** | **10,000** | **28,000** |

`transfer` reads the balance with `await`. While it waits, the next transfer starts and reads the same old number:

```mermaid
sequenceDiagram
    participant A as Transfer 1
    participant L as balances
    participant B as Transfer 2
    A->>L: how much is there?
    B->>L: how much is there?
    L-->>A: 10,000
    L-->>B: 10,000
    A->>L: write 1,000, pay 9,000
    B->>L: write 1,000, pay 9,000
```

The cure is to read and write with no `await` in between. I tried it: one transfer succeeds, two are refused, and the supply stays at 1,000,000,000. The code is in the [report](docs/Navodita_Internship_Report.pdf). The contract here is still my original, bug included.

## What's in here

```
src/token/main.mo      the contract, with my notes as I learned
src/token_assets/      the React page
local/                 one-command simulator and tests
docs/                  the report and the images on this page
```

This is the blockchain part of the internship. My original internship report also describes a shop front end; its code is not in this repository.

## Licence

[Apache License 2.0](LICENSE).
