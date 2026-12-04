# CAVO — AI spend and value evidence toolkit

Normalize usage and invoice observations, reconcile provider costs, allocate charges to tasks, assess period TCO and distinguish spending from established ROI. Includes read-only adapters for LiteLLM, Langfuse and OpenTelemetry records.

No live customer data, hosted portal, proprietary optimization or training mechanism is included. Reported observations are not independent proof of causal value.

**Using an AI agent?** Start with [AGENTS.md](AGENTS.md) for the verification commands, source entry points and limits.

## Quick start
Node.js 20+. Use the [v0.1.1 source release](https://github.com/rrglab/cavo/releases/tag/v0.1.1) or newer; the older v0.1.0 tag has an incomplete npm lockfile.
```sh
git clone https://github.com/rrglab/cavo.git
cd cavo
npm ci --ignore-scripts
npm test
node examples/demo.mjs
```

MIT.
