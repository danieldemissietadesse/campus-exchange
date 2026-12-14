# How a listing moves through Campus Exchange

The [marketplace interface](../src/app/page.js) renders a single view of inventory, the current person's saves and their conversations. It sends commands to a browser store or to the API. The presentation layer does not select a Firebase database or write documents.

```mermaid
flowchart LR
  A[Marketplace] --> B[Local demo]
  B --> C[Browser storage]
  A --> D[Campus client]
  D --> E[Firebase Authentication]
  D --> F[Express API]
  F --> G[Cloud Firestore]
  B --> H[Shared business rules]
  F --> H
```

## Posting

The browser downsizes selected images to at most 760 pixels on the longest side and encodes them as JPEG. The shared validator accepts up to five JPEG, WebP or PNG data URLs and limits the combined encoded length to 700,000 characters. This keeps a listing comfortably below a single document's size limit. Price input is converted to integer cents. Seller identity and timestamps come from the data layer.

## Discovering and saving

Search matches words in titles, descriptions, categories and pickup locations. The public feed omits sold inventory. A seller can review or relist a sold item. People who saved it can still see that it sold. Saves in Firestore use a deterministic key derived from the user and listing, so duplicate requests converge. Withdrawn listing IDs are filtered from saved results.

## Contact and ownership

1. An authenticated buyer opens the listing. The API checks the current document in a transaction and addresses a message to its owner.
2. The seller opens their inbox. An unread badge is derived from incoming messages. Only the recipient can mark those messages read.
3. To reply, the seller references a prior message from that buyer for that listing. This allows separate conversations about the same item while preventing unsolicited seller messages.
4. Selling or deleting the listing blocks new messages. Participants can still read the conversation, including the original item title.

## Identity and storage

| Mode        | Identity                                                                           | Data boundary                                                                        |
| ----------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Public demo | Two switchable fictional profiles                                                  | One local storage entry shared by the profiles, with an in-memory fallback           |
| Campus      | Verified @wit.edu account, checked by Firebase Admin on each authenticated request | Separate collections for listings, messages and saves, accessed only through the API |

The API uses the `cx_v1_` collection prefix. Legacy documents remain independent. The browser has no direct Firestore or Storage access under the included rules. In campus mode the browser refreshes on changes, focus and visible six-second intervals. A sequence number prevents stale responses replacing a newer view.

## API surface

Routes are relative to `/api`. Only `GET /health` is public. Other endpoints require a Firebase ID token in the Authorization header.

| Methods       | Route                     | Purpose                                                |
| ------------- | ------------------------- | ------------------------------------------------------ |
| GET           | `/market`                 | Inventory, personal saved IDs and conversation history |
| GET, POST     | `/listings`               | Browse or create a listing                             |
| PATCH, DELETE | `/listings/:id`           | Seller changes availability or removes the item        |
| POST, DELETE  | `/listings/:id/save`      | Save or unsave for this identity                       |
| GET, POST     | `/messages`               | List personal conversations or send a message          |
| PATCH         | `/messages/:id/read`      | Recipient marks an incoming message read               |
| GET           | `/notifications`          | Unread message summaries                               |
| PATCH         | `/notifications/:id/read` | Acknowledge the underlying message                     |

## Limits and next steps

The snapshot includes all images and conversations. This is a deliberate tradeoff for a small demonstration. For a larger rollout, use cursor-based pagination, move photos to validated object storage and fetch only changed conversations. Introduce media scanning, user reporting, blocking, deletion and retention policies, including cleanup of orphaned save IDs. No payment processing or institutional endorsement is implied.
