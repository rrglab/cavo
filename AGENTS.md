# Agent entry point — cavo

`src/` implements provider-usage normalization, invoice reconciliation, and cost allocation; `examples/demo.mjs` runs a local sample. Read [README.md](README.md) for project scope.

## Verify locally

Use Node.js 20+ from a clean checkout. Run only the fixture commands below; report the exact revision, results and any skips.

```sh
npm ci --ignore-scripts
npm test
node examples/demo.mjs
```

## Boundaries

Verify that charges reconcile to the source observations. Do not confuse costs, allocated spending, or reported savings with causally verified return on investment. Use synthetic billing data.
