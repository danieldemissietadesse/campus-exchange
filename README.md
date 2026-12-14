# Campus Exchange

[Open the marketplace](https://campus-exchange-4323b.web.app/) · [Phone preview](docs/phone.png) · [How it works](docs/architecture.md) · [Test guide](docs/status.md)

When one student moves out and another moves in, a desk lamp can change hands across campus. Campus Exchange lets students list what they have, find what they need and agree on a public pickup spot.

![Marketplace showing a desk lamp, camera, chair, textbooks and other campus finds](docs/desktop.png)

## Try both sides of a sale

1. Open the **Angle desk lamp**. Choose **Message seller**, pick a question and send it.
2. Use **Switch to Eli** in the top bar. Open **Inbox** and reply as the seller.
3. In **My listings**, open the lamp and mark it sold. It disappears from Browse. Relist it or use the reset arrow in the top bar to restore all samples.

The public demo opens immediately. Nora and Eli are fictional, and their listings, saves and messages stay in this browser. You can also post your own sample item with photos. There is no account setup. Messages stay local and the demo processes no payments. Keep personal information out of the demo.

## Engineering

The same React interface works with two data sources. The public version runs locally in a browser. In campus mode, an Express API checks verified campus identities and stores listings, private conversations and saves in Firestore. A buyer can message the seller, and the seller can only reply to a buyer who contacted them about that particular item.

| Decision                                                | Where to look                                                                |
| ------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Share input validation and permissions across modes     | [Marketplace rules](src/lib/market.js)                                       |
| Exercise both sides of the exchange without an account  | [Demo state](src/lib/demo.js)                                                |
| Keep private conversations scoped to their participants | [Message routes](backend/routes/messages.js)                                 |
| Verify listings and responses in separate sessions      | [Auth and Firestore browser test](tests/campus/signin.test.js)               |
| Keep the public preview self-contained                  | [Product illustrations](src/components/Artwork.js) and locally bundled fonts |

## Run the demo

Use Node.js 24.12 or later and npm. No environment file is required.

```sh
git clone https://github.com/danieldemissietadesse/campus-exchange.git
cd campus-exchange
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a static build, use `npm run build` and then `npm start`.

## Check the release

```sh
npm --prefix backend ci
npm run test:all
```

The default browser checks use installed Google Chrome. In CI, run `npx playwright install --with-deps chromium` and set `CI=true`. The [test guide](docs/status.md) covers isolated Firebase tests and the [configuration guide](docs/configuration.md) explains the campus service.

The public deployment is a portfolio demonstration. Real-world student use would require moderation, privacy procedures, operational monitoring and a separate hosted API.
