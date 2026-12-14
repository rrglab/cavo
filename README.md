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

## Licensing transition (14 December 2026)
The existing MIT grant remains in force for previously licensed material. New, separately identified REHT-owned additions default to [RSAL 1.0](LICENSE-RSAL.txt), which permits free internal commercial use by up to two human users and requires a commercial license from the third. AI agents do not count. No contributor rights are claimed or changed. [Paid subscriptions](https://github.com/rrglab/rrglab/blob/main/COMMERCIAL-SUBSCRIPTION-POLICY.txt).
