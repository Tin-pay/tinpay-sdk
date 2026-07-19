# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.4] - 2026-07-19

### Changed

- Point repository metadata to [TinPayOfficial/tinpay-sdk](https://github.com/TinPayOfficial/tinpay-sdk).

## [1.0.3] - 2026-07-19

### Changed

- Rewrite README for clarity and remove maintainer-only publishing notes.

## [1.0.2] - 2026-07-19

### Changed

- Link npm package metadata and documentation to [TinPayOfficial/tinpay-sdk](https://github.com/TinPayOfficial/tinpay-sdk).

## [1.0.1] - 2026-07-19

### Fixed

- Include runnable `examples/` in the published npm package.
- Replace broken npm README relative links with install paths and GitHub tree URLs.

## [1.0.0] - 2026-07-19

### Added

- Initial release of the official TinPay Node.js and TypeScript SDK.
- HMAC-SHA256 authentication for the public `/v1` merchant API.
- Order resources: create, list, retrieve, cancel.
- Wallet resource: list.
- Webhook helpers: `verifySignature()` and `constructEvent()` using raw request bodies.
- ESM and CommonJS builds with full TypeScript declarations.
- Retry support for safe GET requests and idempotent order creation.
- Examples for Express, Next.js, basic payment flow, and payment status polling.
- CI workflow, contribution guide, security policy, and code of conduct.

[1.0.4]: https://github.com/TinPayOfficial/tinpay-sdk/releases/tag/v1.0.4
[1.0.3]: https://github.com/TinPayOfficial/tinpay-sdk/releases/tag/v1.0.3
[1.0.2]: https://github.com/TinPayOfficial/tinpay-sdk/releases/tag/v1.0.2
[1.0.1]: https://github.com/TinPayOfficial/tinpay-sdk/releases/tag/v1.0.1
[1.0.0]: https://github.com/TinPayOfficial/tinpay-sdk/releases/tag/v1.0.0
