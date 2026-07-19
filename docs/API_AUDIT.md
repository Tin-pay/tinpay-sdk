# TinPay Public API Audit

Audit date: 2026-07-19  
Scope: public merchant API `/v1` used by `@tinpay/sdk`  
Source of truth: backend route handlers and serializers in the TinPay gateway repository.

## Base URL

| Environment | URL |
| --- | --- |
| Production | `https://tinpay.dev/v1` |
| Development backend | `http://localhost:3000/v1` |

## Authentication

| Item | Value |
| --- | --- |
| Scheme | HMAC-SHA256 |
| Headers | `X-API-Key`, `X-Timestamp`, `X-Signature` |
| API key format | 48 lowercase hex characters |
| API secret format | 64 lowercase hex characters |
| Timestamp | Unix milliseconds, ±30 seconds |
| Signature input | `timestamp + "\n" + METHOD + "\n" + request.url + "\n" + JSON.stringify(body \|\| {})` |

Important: `request.url` includes the `/v1` prefix and the exact query string.

Optional header for order creation:

| Header | Format |
| --- | --- |
| `Idempotency-Key` | 8–128 chars, `[A-Za-z0-9_-]` |

## Endpoint inventory

| Endpoint | Method | Auth | Request | Response | Error |
| --- | --- | --- | --- | --- | --- |
| `/v1/orders` | POST | HMAC | `{ amount, wallet_code, network?, description?, metadata?, expireMinutes? }` | 201 order, 200 idempotent replay | `INVALID_AMOUNT`, `WALLET_CODE_REQUIRED`, `INSUFFICIENT_BALANCE`, `IDEMPOTENCY_*`, `UNIQUE_AMOUNT_CONFLICT` |
| `/v1/orders` | GET | HMAC | `status?, wallet_code?, created_from?, created_to?, page?, limit?` | `{ orders, total, page, limit }` | `INVALID_QUERY` |
| `/v1/orders/:id` | GET | HMAC | path id | normalized order | `ORDER_NOT_FOUND` |
| `/v1/orders/:id/cancel` | POST | HMAC | `{}` | normalized cancelled order | `ORDER_NOT_CANCELLABLE`, `ORDER_NOT_FOUND` |
| `/v1/wallets` | GET | HMAC | `status?, network?` | `{ wallets[] }` | `INVALID_QUERY` |

## Order response shape

Public order fields returned by the API:

- `id`
- `wallet_code`
- `amount`
- `unique_amount`
- `pay_address`
- `network`
- `status`
- `expire_at`
- `expires_in`
- `created_at`
- `paid_at`
- `description`
- `metadata`
- `deposit`
- `instruction` on create/idempotent replay
- `payment_url`

Order statuses: `pending`, `paid`, `expired`, `cancelled`

Supported networks: `BSC`, `AVAX`, `ETH`, `OP`, `OPBNB`, `APT`, `BINANCE_PAY`, `TRC20`

## Error envelope

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  },
  "fee_amount": 1.5,
  "balance": 0.2
}
```

## Webhook outbound contract

| Item | Value |
| --- | --- |
| Event | `order.paid` |
| Method | `POST` |
| URL | HTTPS only |
| Headers | `X-Webhook-Timestamp`, `X-Webhook-Signature`, `User-Agent: TinPay/1.0` |
| Signature | `sha256=` + HMAC-SHA256(`timestamp + "." + rawBody`) |
| Retries | 5 attempts, exponential backoff from 3s, 15s timeout |

Merchant verification must use the raw request body bytes, not `JSON.stringify(req.body)`.

## Pagination

Only `GET /v1/orders` paginates:

- default `page=1`, `limit=20`
- maximum `limit=100`
- response includes `total`, `page`, `limit`

## Rate limits

Documented behavior and current implementation differ:

- Docs claim 60 requests/minute per API key with `RATE_LIMITED`
- Server applies Fastify rate limit on create-order only
- Actual 429 body may be Fastify default, not `{ error: { code: "RATE_LIMITED" } }`

## Known documentation mismatches

1. Webhook docs mention raw body, but some website samples re-serialize parsed JSON.
2. Query string inclusion in HMAC path is under-documented on the website.
3. Webhook URL is required to be HTTPS in server code, not merely recommended.
4. Cancellation docs mention fee refund behavior that does not match current server logic.
5. No OpenAPI/Swagger spec exists; SDK types must track route/serializer source manually.

## Out of SDK 1.0.0 scope

These exist in the gateway but are not part of the public `/v1` merchant contract:

- Dashboard JWT APIs under `/api/*`
- Auth endpoints under `/auth/*`
- Admin APIs under `/api/admin/*`
- Hosted payment page data at `/api/pay/:id`
- Wallet/API key management through dashboard routes

## SDK coverage mapping

| API | SDK method |
| --- | --- |
| `POST /v1/orders` | `tinpay.orders.create()` |
| `GET /v1/orders` | `tinpay.orders.list()` |
| `GET /v1/orders/:id` | `tinpay.orders.retrieve()` |
| `POST /v1/orders/:id/cancel` | `tinpay.orders.cancel()` |
| `GET /v1/wallets` | `tinpay.wallets.list()` |
| webhook verify | `tinpay.webhooks.constructEvent()` |
