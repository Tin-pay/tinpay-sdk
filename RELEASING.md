# Release checklist

Use this checklist before publishing `@tinpay/sdk`.

## 1. Verify package locally

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm pack --dry-run
```

Expected:

- all tests passing
- tarball includes `dist/`, `examples/`, `docs/`, `README.md`, `LICENSE`, `CHANGELOG.md`

## 2. GitHub repository

Public repository: https://github.com/TinPayOfficial/tinpay-sdk

Metadata sources:

- `package.json` → `repository.url`, `bugs.url`
- `README.md` → badges and example links
- `CHANGELOG.md` → release links

## 3. Confirm npm scope ownership

```bash
npm whoami
npm access ls-packages
```

## 4. Publish to npm

```bash
npm publish --access public
```

## 5. Create GitHub release

Example tag: `v1.0.2`

Release notes: copy the matching section from `CHANGELOG.md`.

## 6. Post-release

- Link SDK from https://tinpay.dev/docs
- Add install snippet to dashboard/docs
- Monitor issues for signature/query-string integration problems

Suggested repository topics:

`crypto-payments`, `usdt`, `payment-gateway`, `cryptocurrency`, `blockchain`, `payment-api`, `typescript`, `nodejs`, `fintech`, `tinpay`
