# Hearth & Ledger — Household Budget

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/aint965/best-household-budget-site-20261126-1457-xingchi/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/aint965/best-household-budget-site-20261126-1457-xingchi/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the fictional Alvarez family — Maya, Daniel, Sofia and Leo — keeping their November 2026 books. It runs entirely offline from static files: no account, no network, no tracking. Every figure is computed from one shared transaction list, and every edit is saved in the browser's localStorage.

## What it does

- **Dashboard** — November income vs spending vs savings, savings rate, budget health, upcoming bills, recent transactions, and per-category spend bars.
- **Transactions** — the full list with add / edit / delete, filter by category and month, text search, and a running balance from a $2,840 opening balance.
- **Budgets** — monthly target per category with editable amounts, progress bars, over/under indicators and remaining amounts.
- **Bills & recurring** — twelve monthly bills with due dates, paid/unpaid toggles, next-due highlighting, and an add-a-bill form.
- **Savings goals** — four goals (emergency fund, family vacation, car down payment, college fund) with progress and add-money actions, plus a new-goal form.
- **Reports** — a hand-drawn SVG trend chart (income vs spending vs savings, Sep–Nov 2026), a category-breakdown donut with a month picker, written insights, and a month-by-month table.

## The numbers

November 2026: income $5,222.00 (two paychecks, freelance design, a grocery rebate), spending $3,330.88, savings transfers $850.00 — a 16.3% savings rate and $1,041.12 left to budget. Groceries ran over budget in October, which is why the reports call it out.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Screenshots live in `screenshots/` (see `shots.json` for the route and viewport of each).

## Files

- `app/index.html` — the shell: header, navigation, footer
- `app/style.css` — the whole design (system fonts only)
- `app/data.js` — seed data, state, and the arithmetic every page shares
- `app/charts.js` — hand-drawn SVG trend and donut charts
- `app/views.js` — one render function per page
- `app/main.js` — hash router and all form/button wiring

## License

MIT — see [LICENSE](LICENSE).
