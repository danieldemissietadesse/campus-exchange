# Validation and release scope

## Test matrix

Verified on December 14, 2026 using a clean npm install, Node 24.24.0, Google Chrome and loopback Firebase emulators. The frontend and backend dependency audits both returned zero reported issues. Both preview browser sizes also passed on the public Firebase Hosting deployment. The example workflow is provided for CI setup and is not active.

| Check                        | What it covers                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 69 frontend and domain tests | Login, verification, posting, input limits, filters, profile totals, saved inventory, conversations and API client behavior             |
| 26 API tests                 | Authentication failures, permissions, validation, multipart uploads, duplicate saves, sale and deletion, private replies, unread counts |
| 8 demo browser checks        | Four end-to-end scenarios each at 1440 × 950 and 375 × 810, including a browser that blocks local storage                               |
| 1 campus browser check       | Two separate sessions using the Auth and Firestore emulators, including a verification state change and a message between users         |

The API suite can run against either a fresh in-memory adapter or isolated emulator collections. The public demo tests exercise real UI controls and treat unexpected network requests, HTTP failures, browser exceptions and horizontal page overflow as failures.

## Reproduce

With Node 24.12+ and Google Chrome installed, use a clean checkout.

```sh
npm ci
npm --prefix backend ci
npm run test:all
npm audit
npm --prefix backend audit
```

The combined command runs ESLint, Jest, API tests, a production export and the desktop and phone Playwright suite. CI can use the [example workflow](checks.yml) with Playwright's Chromium browser. To repeat the browser checks on the published sample marketplace, use `CHECK_DEPLOYMENT=true npm run test:browser`.

## Exercise Firebase locally

With the Firebase CLI and Java 21 installed, start only the local Auth and Firestore emulators.

```sh
firebase emulators:start --only auth,firestore --project demo-campus-exchange
```

In a second terminal, run the same API tests on Firestore and then run the cross-session browser test.

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:18081 npm run test:api
npm run test:campus
```

The browser test starts a separate local frontend and API. It provisions ephemeral emulator identities and changes a verification flag through the local Admin SDK. It does not send email. Stop the emulator process after the run. Live email delivery, real student accounts, production database permissions, load and institutional operation are outside this validation.

## Historical changes

The previous version mixed client database operations with API routes, included a test identity shortcut and depended on mismatched UI fixtures. The release replaces that split with one interface, shared validation and explicit data adapters. The tests check the new behavior, including rejection of unverified accounts and messages sent to oneself. Legacy account data is excluded from the public demo.
