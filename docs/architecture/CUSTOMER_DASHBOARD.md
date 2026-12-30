# PKM CORPORATIONS — Customer Dashboard Architecture (Phase 8)

## Routes
| Route | Status | Description |
|---|---|---|
| `/account` | **LIVE** | Customer Dashboard overview: welcome banner, live stats (`—` honestly for unmigrated tables), pending customer actions, recent activity, division quick links. |
| `/account/profile` | **LIVE** | Dedicated profile editor reusing Phase 6 `AccountProfileClient` + private avatar upload (`customer-documents`). |
| `/account/enquiries` | **LIVE** | Customer's own enquiries with search & status display (`GET /api/enquiries`). |
| `/account/quotations` | **Pending Phase 7 migration** | Customer's own sent/viewed/responded quotations (`GET /api/quotations/manage`). |
| `/account/quotations/[id]` | **Pending Phase 7 migration** | Quotation preview, downloadable PDF, and Accept/Reject response (zero internal notes exposed). |
| `/account/documents` | **LIVE** | Private document vault backed by existing live `customer-documents` bucket + `public.media_metadata`. |
| `/account/saved` | **Pending Phase 8 migration** | Saved services, products, menu items, and properties across all five divisions. |
| `/account/notifications` | **Pending Phase 7 migration** | In-app notifications with category filter, unread toggle, mark-one-read, and mark-all-read. |

## API Endpoints Added in Phase 8
- `GET /api/account/overview` — Live dashboard metrics (`null` when migration-pending), pending actions, recent activity.
- `GET/POST /api/account/documents` — Owner-scoped private document list & upload (PDF/PNG/JPEG/WebP ≤ 10 MB).
- `GET/DELETE /api/account/documents/[id]` — 60-second signed download URL & owner-scoped removal.
- `GET/POST /api/account/saved` — Owner-scoped saved items (`migrationPending: true` honestly until `20261230000300` is applied).
- `DELETE /api/account/saved/[id]` — Owner-scoped bookmark removal.

## Design & Business Integrity
- Uses PKM midnight navy, deep navy, royal blue, metallic gold, bright gold, and silver tokens across dark and light modes.
- Zero invented statistics, zero mock local records presented as database state, and zero payment/checkout functionality.
