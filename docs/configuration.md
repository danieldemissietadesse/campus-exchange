# Configuration

## Public demo

The default export needs no credentials. `npm run build` writes a standalone site to `out/`. The server in `scripts/serve.cjs` serves the export on loopback. To host in a subdirectory, set the same base path at build and preview time.

```sh
EXCHANGE_BASE_PATH=/showcase/campus-exchange npm run build
EXCHANGE_BASE_PATH=/showcase/campus-exchange npm run test:browser
EXCHANGE_BASE_PATH=/showcase/campus-exchange npm start
```

Run `npm run build` again without the variable for root hosting. Use a dedicated Firebase project ID for your own Hosting deployment. A Hosting-only release publishes the static files. API deployment, database setup and rules changes are separate operations.

## Campus mode

Use Node 24.12+ and install dependencies with `npm ci` and `npm --prefix backend ci`. For a fully isolated check, run the [emulator suite](status.md) before configuring a real project.

1. Create a development Firebase project with email and password authentication and a Firestore database. Keep all direct client reads and writes denied. Review the versioned index configuration before applying changes to a dedicated project.
2. Copy `.env.example` to `.env.local` for Next.js. Set `NEXT_PUBLIC_EXCHANGE_MODE=campus` and fill in your Firebase web client settings. The API URL should be the service origin, such as `http://localhost:5001`.
3. Copy `backend/.env.example` to `backend/.env`. Set `GCLOUD_PROJECT` to the same ID. Configure Application Default Credentials for the server process. Use a service identity scoped to your development resources. Keep credentials out of the checkout and out of all public variables.
4. Run `npm run dev:both` and open [localhost:3000](http://localhost:3000). The API binds to loopback by default. `GET /api/health` verifies HTTP service availability. The signed-in marketplace checks the database path.

Campus mode restricts access to verified addresses in the selected campus domain. For other institutions update both the client and API eligibility checks and tests. The sandbox does not register accounts.

## Local emulator configuration

For manual development, use project ID `demo-campus-exchange` throughout and set the example Firebase client key and app ID to `demo`, with auth domain `localhost`. Set `NEXT_PUBLIC_AUTH_EMULATOR=true` in the frontend and use both `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and `FIRESTORE_EMULATOR_HOST=127.0.0.1:18081` in the backend. Start the emulators as described in the test guide. All emulator flags belong only in local testing.

Public build variables are embedded at compile time. Remove the campus-specific environment file before rebuilding a public demo, or explicitly set `NEXT_PUBLIC_EXCHANGE_MODE=demo`.
