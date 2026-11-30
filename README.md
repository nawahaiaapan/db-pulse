# DBPulse

DBPulse is a PostgreSQL observability workspace for monitoring database health, reviewing performance metrics, analyzing queries, and managing operational alerts.

## What it includes

- Secure account registration and sign-in
- PostgreSQL connection management with encrypted credentials
- Database health checks and collected performance metrics
- Historical performance charts
- Workspace settings for collection interval, alert cooldown, and connection/cache thresholds
- Read-only SQL execution, query history, and execution plans
- Alert management and operational logs
- AI-assisted database chat and health reports
- PDF and CSV report downloads

## Run locally

Requirements: Node.js, npm, and a running PostgreSQL server.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to an application database and provide stable values for `AUTH_SECRET` and `DBPULSE_ENCRYPTION_KEY`. Set `GOOGLE_GENERATIVE_AI_API_KEY` to enable Gemini features.

3. Generate the Prisma client and create the database schema:

   ```bash
   npm run db:generate
   npm run db:push
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000), create an account, and add a PostgreSQL connection from the Databases page.

To run periodic metric collection in a separate terminal:

```bash
npm run worker
```

## Common commands

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — run the production server
- `npm run lint` — run ESLint
- `npm run db:generate` — generate the Prisma client
- `npm run db:push` — sync the Prisma schema to the configured database
