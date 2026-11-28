# Compatibility and API stability

The package supports Better Auth `>=1.4.22 <2`. CI verifies the packed package on
1.4.22, 1.5.6, 1.6.35, 1.7.7, and 1.7.28. The Better Auth compatibility workflow
runs the plugin tests and TanStack tests and build at those pins plus latest.

The supported API comprises documented package exports, client actions, route
contracts, configuration, error codes, and persisted schema. Breaking changes
require a major release with migration notes. Before upgrading, review the
release notes, back up the database, and apply the generated Better Auth schema
migration on a staging copy. Use the repository's README and starter examples
for configuration and route usage.

## Payment verification

Solana verification uses the configured SDK mint and RPC. A payment must be finalized before settlement. If verification reports that finality is pending, retry with the same intent. Apply the Better Auth schema to enforce the unique transaction signature constraint.

An expired intent can still settle when the finalized transaction has an RPC
block time within the original payment window. Retry verification with the
original reference and signature.
