# Multi-language SDK roadmap

Consistent API design across official TinPay SDKs.

## Repositories

| Language | Repository | Package |
| --- | --- | --- |
| Node.js / TypeScript | `tinpay-sdk` | `@tinpay/sdk` |
| PHP | `tinpay-php` | `tinpay/sdk` |
| Python | `tinpay-python` | `tinpay-sdk` |
| .NET | `tinpay-dotnet` | `TinPay.Sdk` |

## Shared contract

All SDKs must implement the same public `/v1` surface:

- HMAC auth with `/v1` path and exact query string in signature input
- order create/list/retrieve/cancel
- wallet list
- webhook verification with raw body and constant-time compare

## Method naming

| Action | Node.js | PHP | Python | C# |
| --- | --- | --- | --- | --- |
| Create order | `tinpay.orders.create()` | `$tinpay->orders->create()` | `tinpay.orders.create()` | `await tinpay.Orders.CreateAsync()` |
| List orders | `tinpay.orders.list()` | `$tinpay->orders->list()` | `tinpay.orders.list()` | `await tinpay.Orders.ListAsync()` |
| Get order | `tinpay.orders.retrieve()` | `$tinpay->orders->retrieve()` | `tinpay.orders.retrieve()` | `await tinpay.Orders.RetrieveAsync()` |
| Cancel order | `tinpay.orders.cancel()` | `$tinpay->orders->cancel()` | `tinpay.orders.cancel()` | `await tinpay.Orders.CancelAsync()` |
| List wallets | `tinpay.wallets.list()` | `$tinpay->wallets->list()` | `tinpay.wallets.list()` | `await tinpay.Wallets.ListAsync()` |
| Verify webhook | `tinpay.webhooks.constructEvent()` | `$tinpay->webhooks->constructEvent()` | `tinpay.webhooks.construct_event()` | `tinpay.Webhooks.ConstructEvent()` |

## Integration examples to publish next

- Next.js + TinPay
- Express + TinPay
- Laravel + TinPay
- Django + TinPay
- ASP.NET Core + TinPay
- WordPress plugin if checkout flow fits hosted payment pages

Each repo should include:

- README with demo flow
- `.env.example`
- webhook verification example using raw body
- link back to https://tinpay.dev/docs
