# Weak Topic

Weak Topic is a paper desk for self scores. A learner gives each topic a whole number from 0 to 10. The WEAK_TOPIC job files the topic with the lowest score. When two topics share that score, the name that comes first alphabetically is filed. The number is the lowest self score, not an exam result.

The page is paper coloured, with one red pencil line under the header and under the filed name. A day paper and night paper theme is stored in the browser.

Website: https://imrandev.bd

## Features

- **Sheets.** A dated page with a course, a note, and up to twelve topics. Each topic has one self score.
- **WEAK_TOPIC.** A queued job files the lowest score. Ties break to the alphabetical name. The flag is topicEnabled.
- **Desk views.** Filed sheets, sheets still waiting, ties, a month calendar, and a board of underlined names.
- **CSV.** Download one row per topic, with the filed name and the tie count, for your sheets or for the whole install.
- **Notices.** An in-app note when the filed name changes. Nothing is emailed.
- **Studio.** Accounts, roles, audit, journal, quotes, pricing copy, and a media register of paths. No uploads.
- **Night paper.** A dark and light theme on the same paper palette, with the red line kept as a line.
- **Roles.** Admins edit roles and delete accounts. Staff server actions refuse both.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Route protection lives in middleware. There is no Redis, no outbound email, no checkout, and no live model.

## Roles

ADMIN, STAFF, and USER. Staff can edit sheets, run jobs, and manage the journal and site copy. Staff cannot edit roles or delete users. Those refusals are in the server actions, not only in the screen.

The install flag `topicEnabled` lets an admin pause filing. When it is off, a due job writes an audit line and leaves the filed topic unchanged.

## Scripts

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
npm run jobs
npm run build
```

`npm run jobs` processes due WEAK_TOPIC jobs. The same action is the **Run due jobs** button in the studio.

## Seed

On Mara Ellison’s Saturday study list:

| Topic | Self score |
| --- | --- |
| fractions | 4 |
| essays | 7 |
| graphs | 4 |

Filed topic: **fractions**. Graphs is also a 4, and fractions comes first in the alphabet. Essays is higher, so it is not a candidate.

An evening languages sheet is queued and not filed yet. A staff sheet files proofs. An admin sheet ties algebra and poetry at 5 and files algebra. `topicEnabled` starts on.

## Logins

- admin@weaktopic.test / Admin12345!
- staff@weaktopic.test / Staff12345!
- user@weaktopic.test / User12345!

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
