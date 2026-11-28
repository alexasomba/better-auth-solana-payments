# create-better-auth-solana-payments

Create a standalone example with npm. TanStack Start is the default.

```sh
npm create better-auth-solana-payments@latest my-app
npm create better-auth-solana-payments@latest my-next-app -- --template nextjs
npm create better-auth-solana-payments@latest my-worker -- --template hono
```

The creator expects a new destination directory. Follow the generated README to configure the environment, then run `pnpm install --frozen-lockfile` and `pnpm dev`.

## Release setup

The plugin release workflow packages the creator with the same version as the plugin and attaches the creator tarball to the GitHub release. Publish the first attached archive as an npm package with publish access for `create-better-auth-solana-payments`.

Then configure the repository's `release-please.yml` workflow as a [trusted publisher](https://docs.npmjs.com/trusted-publishers/) and set the repository variable `NPM_CREATOR_TRUSTED_PUBLISHING` to `true` for future creator releases.
