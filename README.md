# MoneyLance API

REST API for MoneyLance, a personal finance app built for real users (my parents) to track bills and expenses across devices.

Front-end: [moneylance-frontend](https://github.com/daviarendreis/moneylance-frontend)

## Stack

- Node.js 24 + TypeScript
- Express
- PostgreSQL
- Prisma 7 (with the `pg` driver adapter)

## Running locally

1. Install dependencies:
```bash
    npm install
```
2. Create a `.env` file based on `.env.example` and set your `DATABASE_URL`.
3. Apply the migrations and generate the Prisma client:
```bash
   npx prisma migrate dev
   npx prisma generate
```
4. Start the dev server:
```bash
   npm run dev
```
## Status

Work in progress.

- [x] Database schema and migrations
- [ ] CRUD: bills, categories, transactions
- [ ] Authentication
- [ ] Tests and CI
- [ ] Deploy

## Technical decisions

**Bills don't store an amount.** The amount lives in the transaction that pays the bill, because the real value can change every month (an electricity bill, for example).

**No `isPaid` column.** A recurring bill is paid in one month and unpaid in the next, so a boolean can't represent it. The status is derived: a bill is paid for a month if a transaction exists with that `billId` and `referenceMonth`.

**One `dueDate` for both bill types.** One-time bills use the full date; recurring bills use only the day of the month.

**Bills are archived, not deleted.** `archivedAt` keeps the payment history intact and records when the bill was archived.

**`transactionDate` is separate from `createdAt`.** The date of an expense is not the date it was registered. The front-end sends the date explicitly to avoid timezone issues with the server.

**A bill can't be paid twice in the same month.** Enforced by a composite unique constraint on `(billId, referenceMonth)`.

**Check constraints are written in SQL.** Prisma's schema can't express them, so they live in a dedicated migration: positive amounts, valid types, `billId` and `referenceMonth` set together, and `referenceMonth` always on the first day of the month.

**Categories can be `income`, `expense` or `both`.** Transactions keep their own type. The rule that a transaction's type must match its category is validated in the application, since a database check can't look at another table.

**Prisma is pinned to a stable version.** The latest npm tag pointed to a release candidate, so the project uses an exact stable version to avoid unexpected breaking changes.