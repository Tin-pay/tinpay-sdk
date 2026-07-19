# Contributing to TinPay SDK

Thank you for helping improve the official TinPay SDK.

## Development setup

```bash
git clone https://github.com/TinPayOfficial/tinpay-sdk.git
cd tinpay-sdk
npm install
npm run typecheck
npm test
npm run build
```

## Pull request guidelines

- Keep changes focused and aligned with the current TinPay public `/v1` API contract.
- Do not guess undocumented endpoints or response shapes.
- Add or update tests for behavior changes.
- Update README and CHANGELOG when public behavior changes.
- Never commit API keys, secrets, or `.env` files.

## Reporting API contract issues

If the SDK exposes a mismatch between documentation and the live TinPay API, open an issue with:

- endpoint and method
- request example
- expected vs actual response
- links to relevant server source or docs

## Code style

- TypeScript strict mode
- no unnecessary `any`
- prefer explicit error types from `TinPayError`

## Release process

Maintainers run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm pack --dry-run
npm publish --access public
```

Then create a GitHub release tagged `v1.x.x`.
