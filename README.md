# FellAkte × TensorPass AI Connect

A visitor comparing pet-record apps can ask which plan includes family sharing, how reminders work or where to download FellAkte. The assistant reads a small, English-language snapshot of public product information. The homepage also offers direct documentation links when the visitor has no wallet.

**Verification scope.** Browser tests use a simulated wallet and a fixed answer. Live inference, real wallet authorization, physical Safari devices and the TensorPass in-app browser have not been verified. MCP tests use the published SDK and the actual local handler.

## Architecture and decisions

```mermaid
flowchart LR
  Page[Next.js server-rendered product guide] --> Chat[Browser-only React chat]
  Chat --> Wallet[Visitor wallet or account]
  Wallet --> Provider[Visitor AI provider]
  Chat --> Source[SDK McpToolSource]
  Source -->|Same-origin Streamable HTTP| Route[Next.js POST /api/mcp]
  Route --> Catalog[Compiled public catalog]
```

The first render contains the guide and public navigation. A client boundary loads the wallet module with SSR disabled. That module constructs one AiConnect client and supplies it to AiConnectProvider. AiChatInline owns the connection UI, conversation and stock SDK guards. McpToolSource negotiates the protocol on first use. The React component never opens a FellAkte account session.

**Decision record.** A checked-in public catalog makes every fact and destination reviewable and keeps private data outside the model's reach. The tradeoff is manual updates when plans change. A stateless server per POST avoids session storage and cleanup across requests. Buffering the small completed SSE response permits cleanup before returning and suits these synchronous lookups. A long-running tool would need streaming progress and cancellation. The browser-only module makes wallet initialization explicit at the cost of showing a brief loading state. The local CSP deliberately limits connections to this origin.

## Local installation

Use Node 26 (verified with 26.10.0), npm and the checked-in lockfile. Upstream development requires Node 26 or newer. The React integration requires React 19 or newer. The example uses Next.js 16.5.1 and AI Connect core and React 0.1.26.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open **http://127.0.0.1:3180**. Origin and Host validation use that exact address. For development run `npm run dev` on the same address. Stop the local server before running Playwright, which starts its own production instance.

### Site key and connection flow

Leave the key unset for the verified local flow. An already authorized wallet can serve the page through the browser bridge. Without it, the SDK displays its connection or installation UI. OpenRouter sign-in is offered upstream independently of a key. TensorPass plan sign-in, anonymous free answers (documented as three per visitor per site in 24 hours), Explore and connector discovery use a public site key. Explore additionally needs domain verification. If separately authorized, copy .env.example to .env.local, set NEXT_PUBLIC_TENSORPASS_SITE_KEY and rebuild. This value enters the browser bundle. It is not a provider credential.

The local connect-src policy allows only self, so setting a key alone cannot enable hosted sign-ins, anonymous inference or SDK beacons. The callback page is prepared, and MCP announcements are disabled. Real hosted flows require separate approval and an explicitly reviewed list of service origins. No key was registered and no domain statement was created. [SDK reference and connection flow](https://github.com/tensorpass/aiconnect/tree/9d8e164e4169d4e8135c698e76725459b6a7c603)

## Tool contract and sources

| Tool | Strict JSON arguments | Returns |
|---|---|---|
| search_features | query, trimmed string of 1–100 characters | Case-insensitive substring matches in feature titles or summaries |
| search_help_articles | Same query schema | Matching FAQ, platform and feature help |
| get_subscription_plans | Empty object | Free, Pro, Premium and Lifetime summaries |
| get_product_links | Empty object | Public help, platform, feature and pricing links |

Each result has an items array of at most four objects with title, summary and canonical url. The same payload is available as structuredContent and text. A miss returns an empty array. The official MCP server validates arguments and reports unknown tools or invalid arguments. GET and DELETE return 405. A local link with rel=mcp points to the server card. No catalog lookup fetches its source URL.

The catalog was curated from the public [pricing comparison](https://fellakte.de/en/pricing), [vaccination record](https://fellakte.de/en/features/vaccination-record), [medication reminders](https://fellakte.de/en/features/medication-reminders) and [homepage FAQ and store links](https://fellakte.de/en#faq). Platform means availability of the FellAkte app. Prices and complete tier entitlements should be checked against the linked comparison.

## Security and privacy

The server reads constants embedded in the application. It has no database client, account identifiers, administrative methods, arbitrary file paths, outbound fetch tool or provider API keys. Read-only annotations describe the tools. Their implementations enforce the boundary even if a model ignores the system instructions. Visitors should keep private information out of the question box. A connected provider may receive the conversation and tool results. The application adds no conversation logging. The SDK manages its own client-side conversation state.

The route checks Host and every supplied Origin against the configured loopback address, rejects foreign and opaque origins, and accepts an absent Origin for native MCP clients. These checks do not authenticate callers. A process-wide 120-request budget resets every minute. It is coarse, shared by every caller, resets on restart and does not coordinate replicas. It ignores forwarded IPs. The body reader counts bytes even without Content-Length and rejects requests above 8 KiB. Only one JSON-RPC object is accepted per POST. Output is bounded by the fixed catalog and a 32 KiB final response limit. Local code emits generic errors. CSP has an explicit self-only connection policy and no wildcard loopback permission. Inline scripts/styles support Next hydration and the SDK styling. A public release would merit a nonce-based script policy.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.browsers"
npx playwright install chromium webkit
npm run e2e
```

Node 26.10.0 on macOS, 22 December 2026. Lint and strict typecheck passed. The production build generated the guide and callback with a dynamic MCP endpoint. Nine server/SDK tests passed, including a real McpToolSource handshake and plan lookup through the handler, invalid tools and arguments, bounded responses, origin and quota checks, and simulated transport failure. Four Playwright tests passed on the production server. Chromium at 1280 × 840 and WebKit at 390 × 844 each rendered the disconnected guide and a deterministic answer through an injected wallet. Browser tests blocked external HTTP. They exercise the published React integration, not real provider inference. The wallet fixture returns a fixed answer; the separate SDK integration test verifies tool execution.

| Local captures | Disconnected | Mock conversation |
|---|---|---|
| Chromium | [Desktop](evidence/chromium-disconnected.png) | [Desktop mock](evidence/chromium-mock.png) |
| WebKit | [Mobile viewport](evidence/webkit-disconnected.png) | [Mobile mock](evidence/webkit-mock.png) |

### Manual matrix — all pending

| Target | Procedure and expected observation |
|---|---|
| MacBook Safari, no wallet | Open the exact loopback URL. Inspect console for hydration errors, navigate by keyboard, open connection choices and dismiss. |
| MacBook Safari, authorized wallet | After approval, connect a test account, ask about family sharing, inspect the pricing citation, disconnect and retry. Record browser, extension and provider versions. |
| Physical iPhone Safari | Use a separately approved reachable test origin. Phone loopback refers to the phone. Check portrait/landscape, keyboard visibility, scroll and return from wallet installation. |
| TensorPass in-app browser, where available | After approving origin and account use, open the test URL, inspect MCP discovery, send a public question and verify results and cancellation. Record app/iOS versions. |

### Before deployment

Configure the intended HTTPS origin, regenerate the server card, review the service-specific CSP, add edge rate limits and connection timeouts, verify current public facts, and run the physical-device matrix.

## AI assistance and license

OpenAI Codex helped inspect the public sources, implement the example and fixtures, execute checks and prepare the documentation. The example is available under the [Apache License 2.0](LICENSE). Dependencies retain their respective licenses.

The FellAkte wordmark and dog image in `public/brand` are FellAkte brand assets and are excluded from the example's Apache-2.0 license. The bundled Fredoka font is distributed under its accompanying SIL Open Font License.
