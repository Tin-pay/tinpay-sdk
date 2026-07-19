# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.0.x | yes |

## Reporting a vulnerability

Please do not open public GitHub issues for security vulnerabilities.

Email: security@tinpay.dev

Include:

- affected SDK version
- reproduction steps or proof of concept
- impact assessment
- suggested fix if available

## Scope

This policy covers the `@tinpay/sdk` package and its published examples.

It does not cover the TinPay server, dashboard, or third-party integrations outside this repository.

## Safe usage reminders

- Never expose `apiSecret` or webhook secrets in browser code.
- Verify webhook signatures using the raw request body.
- Rotate API keys and webhook secrets if compromise is suspected.
