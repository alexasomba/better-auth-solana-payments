# Changelog

## [0.5.1](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.5.0...v0.5.1) (2026-11-28)


### Miscellaneous Chores

* add contributor tooling and Docker demo ([#21](https://github.com/alexasomba/better-auth-solana-payments/issues/21)) ([1eb06ba](https://github.com/alexasomba/better-auth-solana-payments/commit/1eb06ba5ccd7bf1cab2e777d8adcd6951b5514cc))
* **deps:** bump @types/node from 22.20.7 to 26.6.10 ([#23](https://github.com/alexasomba/better-auth-solana-payments/issues/23)) ([338335c](https://github.com/alexasomba/better-auth-solana-payments/commit/338335cfbba89d074ff7a5868e4fd0dca4ad63f4))
* **release:** align Solana changelog sections ([#24](https://github.com/alexasomba/better-auth-solana-payments/issues/24)) ([6c9a4cf](https://github.com/alexasomba/better-auth-solana-payments/commit/6c9a4cf286c8f0d57b67adea7ee14ef44ce89887))
* route Solana dependency bumps for review ([#22](https://github.com/alexasomba/better-auth-solana-payments/issues/22)) ([c48fdad](https://github.com/alexasomba/better-auth-solana-payments/commit/c48fdad32583837e7563a0dd715571eacb423def))


### Documentation

* **skills:** add Solana Pay guides for TanStack Start, Hono, and Next.js ([#25](https://github.com/alexasomba/better-auth-solana-payments/issues/25)) ([98c5a5f](https://github.com/alexasomba/better-auth-solana-payments/commit/98c5a5f6a44b69afc0e6facd21d722b36f6314ec))
* **skills:** improve Solana Pay skill discovery ([#20](https://github.com/alexasomba/better-auth-solana-payments/issues/20)) ([86fb109](https://github.com/alexasomba/better-auth-solana-payments/commit/86fb109d88f42e273e9844f7df52ef8d20bb5612))

## [0.5.0](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.4.0...v0.5.0) (2026-11-28)


### ⚠ BREAKING CHANGES

* require finalized Solana payments before fulfillment ([#18](https://github.com/alexasomba/better-auth-solana-payments/issues/18))

### Bug Fixes

* require finalized Solana payments before fulfillment ([#18](https://github.com/alexasomba/better-auth-solana-payments/issues/18)) ([1705b59](https://github.com/alexasomba/better-auth-solana-payments/commit/1705b5929ddd5e8e75bb96a589194d97589551e9))

## [0.4.0](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.3.1...v0.4.0) (2026-10-10)


### Features

* improve Solana payment verification ([#13](https://github.com/alexasomba/better-auth-solana-payments/issues/13)) ([d787d6a](https://github.com/alexasomba/better-auth-solana-payments/commit/d787d6a2bd7f988156102d1a713c7a666def14fa)), closes [#12](https://github.com/alexasomba/better-auth-solana-payments/issues/12)

## [0.3.1](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.3.0...v0.3.1) (2026-10-10)


### Bug Fixes

* require solana-payments 1.0.2 ([#10](https://github.com/alexasomba/better-auth-solana-payments/issues/10)) ([ae73ef9](https://github.com/alexasomba/better-auth-solana-payments/commit/ae73ef9e3075bf483699edea2743994be33aa088))

## [0.3.0](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.2.1...v0.3.0) (2026-10-09)


### ⚠ BREAKING CHANGES

* require patched Solana SDK and migrate fulfillment state

### Features

* add Better Auth Solana payment endpoints ([a80e70f](https://github.com/alexasomba/better-auth-solana-payments/commit/a80e70f78ebc24596beee2f5eda765354a28f1eb))
* add Solana payment persistence ([0d07534](https://github.com/alexasomba/better-auth-solana-payments/commit/0d07534e1a4fca438f8e4da7bd6809dbf352e04c))
* add Solana payments client release setup ([9416927](https://github.com/alexasomba/better-auth-solana-payments/commit/94169270f7d9fbc2baa24277f0c4d3dd3fe10436))
* add TanStack Start payment example ([9a90c13](https://github.com/alexasomba/better-auth-solana-payments/commit/9a90c138e264c308d9f48f7f80fbaa7309c99b0e))
* build comprehensive Solana TanStack example ([3e27b67](https://github.com/alexasomba/better-auth-solana-payments/commit/3e27b6782ed9483692d22270c55404644e6ec746))


### Bug Fixes

* configure release package discovery ([7f9b140](https://github.com/alexasomba/better-auth-solana-payments/commit/7f9b1401a6241744d399ac6ed25712a11cef85f6))
* configure Solana plugin release package discovery ([b86a804](https://github.com/alexasomba/better-auth-solana-payments/commit/b86a804dd4a01fb707816efb0a5b8d96881cd1a7))
* convert payment amounts before verification ([2a1b2f9](https://github.com/alexasomba/better-auth-solana-payments/commit/2a1b2f9f21e70be00610b79566bf6bca769ed9fa))
* declare client fetch dependency ([d9b5a9f](https://github.com/alexasomba/better-auth-solana-payments/commit/d9b5a9f348c6517b5c524c9836f4504ee7965c57))
* harden Solana payment route authorization ([55f7da0](https://github.com/alexasomba/better-auth-solana-payments/commit/55f7da06377aa732e03e3f58adc6a556183f1d93))
* make paid updates concurrency-safe ([0feb5a0](https://github.com/alexasomba/better-auth-solana-payments/commit/0feb5a0155101e566ebdf3f4fd8e38904809403a))
* persist retryable fulfillment and generate valid Solana Pay references ([f923033](https://github.com/alexasomba/better-auth-solana-payments/commit/f923033f2c9dd4cf3de8605c97b5d16473783bb3))
* prepare workspace exports before CI checks and patch test dependencies ([c82f5e4](https://github.com/alexasomba/better-auth-solana-payments/commit/c82f5e4cd0ca46dafc00974eb28db5435c652fc8))
* preserve Solana payment adapter errors ([7a3cb63](https://github.com/alexasomba/better-auth-solana-payments/commit/7a3cb6346bd8e270c1aae957c19d1f2f7120e9e6))
* publish concrete npm dependency ranges ([16e76ab](https://github.com/alexasomba/better-auth-solana-payments/commit/16e76ab805afd4ebc27d68ac5227887a07d5eeb7))
* require patched Solana SDK and migrate fulfillment state ([3e183d6](https://github.com/alexasomba/better-auth-solana-payments/commit/3e183d63794c062a9f72a270f66776b4e48023dc))
* validate generated releases and synchronize runtime version ([3de3290](https://github.com/alexasomba/better-auth-solana-payments/commit/3de3290c9b2e45136ee46c4f538b5dc92826a32e))

## [0.2.1](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.2.0...v0.2.1) (2026-10-09)


### Miscellaneous Chores

* document payment edge cases, update Node 22 tooling, and use solana-payments 1.0.1 ([72ec83b](https://github.com/alexasomba/better-auth-solana-payments/commit/72ec83b8e8fe22f6dc2e35465744aa2dee81eb7d))

## [0.2.0](https://github.com/alexasomba/better-auth-solana-payments/compare/v0.1.2...v0.2.0) (2026-10-09)


### ⚠ BREAKING CHANGES

* require patched Solana SDK and migrate fulfillment state

### Features

* build comprehensive Solana TanStack example ([3e27b67](https://github.com/alexasomba/better-auth-solana-payments/commit/3e27b6782ed9483692d22270c55404644e6ec746))


### Bug Fixes

* configure release package discovery ([7f9b140](https://github.com/alexasomba/better-auth-solana-payments/commit/7f9b1401a6241744d399ac6ed25712a11cef85f6))
* configure Solana plugin release package discovery ([b86a804](https://github.com/alexasomba/better-auth-solana-payments/commit/b86a804dd4a01fb707816efb0a5b8d96881cd1a7))
* persist retryable fulfillment and generate valid Solana Pay references ([f923033](https://github.com/alexasomba/better-auth-solana-payments/commit/f923033f2c9dd4cf3de8605c97b5d16473783bb3))
* prepare workspace exports before CI checks and patch test dependencies ([c82f5e4](https://github.com/alexasomba/better-auth-solana-payments/commit/c82f5e4cd0ca46dafc00974eb28db5435c652fc8))
* require patched Solana SDK and migrate fulfillment state ([3e183d6](https://github.com/alexasomba/better-auth-solana-payments/commit/3e183d63794c062a9f72a270f66776b4e48023dc))
