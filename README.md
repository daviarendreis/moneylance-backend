# MoneyLance API

REST API for MoneyLance, a personal finance app built for real users (my parents) to track bills and expenses across devices.

Front-end: [moneylance-frontend](https://github.com/daviarendreis/moneylance-frontend)

## Stack

- Node.js 24 + TypeScript
- Express
- PostgreSQL
- Prisma 7 (with the `pg` driver adapter)

## Running locally

Requirements: Node.js 24, Git and PostgreSQL, with an empty database created for the project.

1. Install the exact dependency versions from the lockfile:
```bash
   npm ci
```
2. Create a `.env` file based on `.env.example`:
   - `DATABASE_URL`: your PostgreSQL connection string
   - `USER_ID`: any valid UUID. Authentication isn't implemented yet, so the API uses this fixed test user, and the seed creates it. To generate one:
```bash
   node -e "console.log(crypto.randomUUID())"
```
   - `CORS_ORIGINS`: comma-separated list of front-end origins allowed to call the API
3. Apply the migrations and generate the Prisma client (Prisma 7 doesn't generate it automatically):
```bash
   npx prisma migrate dev
   npx prisma generate
```
4. Seed the test user and the default categories:
```bash
   npx prisma db seed
```
5. Start the dev server:
```bash
   npm run dev
```
6. Check that it works: `GET http://localhost:3000/categories` should return the default categories.

## Endpoints

| Method | Route | Description |
| --- | --- | --- |
| GET | `/bills` | Active bills, with the payment status for the current month |
| GET | `/bills/:id` | One bill |
| POST | `/bills` | Create a bill |
| PATCH | `/bills/:id/archive` | Archive a bill |
| DELETE | `/bills/:id` | Delete a bill with no payments |
| POST | `/bills/:id/pay` | Pay a bill (creates an expense transaction) |
| GET | `/categories` | List categories |
| POST | `/categories` | Create a category |
| DELETE | `/categories/:id` | Delete a category with no transactions |
| GET | `/transactions` | List transactions, newest first |
| GET | `/transactions/:id` | One transaction |
| POST | `/transactions` | Create a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |

## Status

Work in progress.

- [x] Database schema and migrations
- [x] CRUD: bills, categories, transactions
- [ ] Authentication
- [ ] Tests and CI
- [ ] Deploy

## Technical decisions

**Bills don't store an amount.** The amount lives in the transaction that pays the bill, because the real value can change every month (an electricity bill, for example).

**No `isPaid` column.** A recurring bill is paid in one month and unpaid in the next, so a boolean can't represent it. The status is derived: a bill is paid for a month if a transaction exists with that `billId` and `referenceMonth`.

**One `dueDate` for both bill types.** One-time bills use the full date; recurring bills use only the day of the month.

**Bills are archived, not deleted.** `archivedAt` keeps the payment history intact and records when the bill was archived. Archiving is idempotent: archiving an archived bill returns it unchanged. A bill can only be deleted if it has no payments.

**`transactionDate` is separate from `createdAt`.** The date of an expense is not the date it was registered. The front-end sends the date explicitly to avoid timezone issues with the server.

**A bill can't be paid twice.** A recurring bill is paid once per month, enforced by a composite unique constraint on `(billId, referenceMonth)`. A one-time bill is paid only once ever, which the application checks before creating the payment.

**Check constraints are written in SQL.** Prisma's schema can't express them, so they live in a dedicated migration: positive amounts, valid types, `billId` and `referenceMonth` set together, and `referenceMonth` always on the first day of the month.

**Categories can be `income`, `expense` or `both`.** Transactions keep their own type. The rule that a transaction's type must match its category is validated in the application, since a database check can't look at another table.

**Prisma is pinned to a stable version.** The latest npm tag pointed to a release candidate, so the project uses an exact stable version to avoid unexpected breaking changes.

## Known limitations

- Authentication isn't implemented yet: every request uses the `USER_ID` from `.env`.
- Two simultaneous payment requests for the same one-time bill could both pass the application check, since the database constraint only covers the same month.