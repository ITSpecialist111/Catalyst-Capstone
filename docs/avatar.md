# Catalyst talking-avatar briefing

## What “like Morgan” means for D-ID

In the Morgan CFO and ECIF Director implementations the operator opens **Mission Control → Mia Elegant (D-ID) → Start Avatar** in a hosted browser page (`/voice/did`). The operator is not asked for a vendor API key. The server requires `DID_API_KEY`, `DID_AGENT_ID` and `DID_CLIENT_KEY`; its authenticated config route returns the agent ID and the browser SDK client key, **not** the account API key. The client key's allowed domains must include the website's origin. The ECIF provisioning script can carry these settings into a tenant environment file; Key Vault is not an application prerequisite.

The browser connects the D-ID presenter with `createAgentManager`, then sends microphone or typed input to Morgan's `/api/voice?source=did` bridge. Morgan's Voice Live session uses its own persona and registered voice tools; D-ID's `speak` presents the resulting reply. If voice is disconnected, the page can instead speak typed input verbatim. Seeing the presenter move does not distinguish an orchestrated answer from that fallback.

**Catalyst:** the hosted D-ID adapter now gets the fixed question answered by the owner-scoped Catalyst Azure Voice Live session and passes only the resulting transcript to D-ID's stream text/speech endpoint, not the vendor's chat model. This is a server-side REST implementation of the answer/presenter split. It is tested against offline transports; D-ID credentials, origin, private budget and live media proof remain separate requirements. The local launcher intentionally retains its standalone D-ID chat diagnostic. Neither is the same as the verified Azure standard presenter.

## D-ID quick demo on your own Windows workstation (no vault or portal)

In PowerShell 7 run `.\scripts\start-did.ps1` from this checkout. Enter the D-ID `agt_…` ID and enter the D-ID API credential at the **masked** prompt. The launcher accepts the encoded Basic payload, the complete `Basic …` form, or a `username:password` pair. The key goes to the local Node process through standard input, not a command argument, file or browser page. Your default browser opens a loopback-only presenter with a temporary local access token. Do not share its launch URL.

Select the billing checkbox, **Connect presenter**, then **Ask about the delegation log**. **End session** stops the stream. This uses the same fixed synthetic D-ID interaction as the hosted stage; it does not enable D-ID on the Diamond URL. Only the operator's process contacts the vendor with the credential. A per-agent spent marker is kept under `%LOCALAPPDATA%\Catalyst\did-demo` (no key stored). Restarting the launcher does not authorize another billable attempt; if the vendor outcome is unclear, check the D-ID dashboard before starting another test. The browser uses relay-only WebRTC and never requests a microphone.

## Live presenter (separate from the batch briefing)

For the Capstone story, complete or reopen a recent operator shift. Use **Azure voice & avatar → Briefing source → My selected shift receipt**, confirm the session, choose **Sponsor briefing**, **Explain Flux allocation** or **Human handoffs and evidence gaps**, and click **Ask Catalyst**. The server binds that session to the selected owner-scoped synthetic receipt. Missing, expired or foreign receipts cannot start a receipt-based session. The **Belgian reference case** remains available independently; it is not the selected site's result. The short reply history is local to this tab, not a transcript in the operator event feed.

The operator voice desk `/voice` also supports a short Azure Voice Live conversation. It uses the service-managed `gpt-4o-mini` model and the `lisa / casual-sitting` Azure avatar on the existing Catalyst AI account, not a Morgan deployment or a D-ID presenter. In **Live presenter**, Azure negotiates WebRTC over the authenticated server bridge; in **Voice only**, the bridge returns 24 kHz mono PCM after each completed turn. The model has no tools and cannot approve, transmit or change records. The preset question is synthetic, and microphone capture is a separate, explicit five-second action. Do not speak patient information or confidential material.

The browser never receives an Azure access token or Speech key. `CATALYST_VOICE_MODE=supervised` and `CATALYST_VOICE_ORIGIN` enable the route on an explicitly selected operator origin. A host managed identity authenticates the provider socket. The bridge permits one concurrent session and eight starts per rolling hour per process, up to three turns per session; it closes the upstream socket at 90 seconds. Limits are not a provider-side monetary cap. Use **End session** to stop media early. The browser needs HTTPS and outbound TURN connectivity for avatar audio/video; the audio-only option does not require TURN. Provider-side model processing can differ from the resource region; these sessions are for fictional content, not a clinical system.

`scripts/verify-live-presenter.cjs` uses an operator token held in memory and an isolated browser profile, **without opening a microphone**. It checks a provider answer, increasing decoded video frames, increasing audio bytes and positive audio energy. Configuration, an SDP answer, or a prerecorded clip is not a successful live presenter test.

This is a fixed, fictional handoff: a Belgian demonstration site's delegation log is missing; the site lead follows up and the sponsor reviews the draft. The presenter identifies itself as AI-generated. No operator text, patient record, file, SSML, image URL, destination, job ID or output URL is accepted. No model is asked to write the briefing.

## Host integration

In the Node 20+ request dispatcher, **after** verifying the operator's identity and authorization, and **before** reading a request body:

```js
const {handleAvatar} = require('./avatar.cjs'); // import once, at module scope
// Inside the authorized request handler; url is a WHATWG URL:
if (await handleAvatar(req, res, url)) return;
```

Apply the same protection to the MP4 as to the status JSON; do not make it a static asset. Do not opt these routes into cross-origin access. The action header guards a state change; it is **not** authentication. Only an operator allowed to incur the cost of the fixed synthesis should reach POST. A viewer authorized by the host for this synthetic briefing may use GET/HEAD. No Azure credentials are needed in the browser.

| Method and path | Result |
|---|---|
| `POST /api/avatar/briefing` | Explicit operator action. Empty body, no query, header `X-Catalyst-Action: avatar`. Reuse or request the singleton. `202` for pending; `200` for a terminal receipt. |
| `GET /api/avatar/briefing` | Never creates a job. Poll no faster than `Retry-After` (10 seconds while pending); stop on `Succeeded`, `Failed`, `NotCreated`, or a bounded UI deadline. |
| `GET` or `HEAD /api/avatar/briefing/video` | Same-origin, protected `video/mp4`. Supports a single byte range (`206`/`416`); `404` before creation, `409` if not ready. |

JSON includes the server-derived Azure job `id`, `mode`, `synthetic`, `status`, `statusUrl` and `downloadUrl` (null until ready). `NotCreated` means Speech did not find that ID. `NotStarted`, `Running`, `Failed` and `Succeeded` come from Speech. The successful receipt also includes the verified byte count, SHA-256 and, when reported, duration in milliseconds. Use `downloadUrl` as the source for a native `<video controls>` player. A dependency/configuration error is a `502`/`503` with a safe code, **not** a fabricated success. No SAS or raw service diagnostic is returned.

## Coordinator configuration (no provisioning by this implementation)

- Set `AZURE_SPEECH_ENDPOINT=https://ais-catalyst-dev-943d.cognitiveservices.azure.com/`, the **nonsecret ARM-reported data-plane endpoint** of the existing Catalyst AI Services account in Sweden Central. The backend pins that origin, not `management.azure.com`, a regional endpoint, or an arbitrary host. Leave local/key authentication disabled. The account must have standard-tier batch-avatar availability.
- Attach the dedicated **user-assigned** managed identity to ACA. Set `AZURE_CLIENT_ID` to its client ID (not the principal/object ID); if absent the route fails closed rather than using a system-assigned identity. ACA injects `IDENTITY_ENDPOINT` and the rotating `IDENTITY_HEADER`; do not store or print them. The backend obtains a bearer for `https://cognitiveservices.azure.com`, caches it short of expiry and uses it only on the pinned Speech endpoint. No local Azure CLI, key or ARM bearer fallback.
- Scope **Cognitive Services Speech User** to the named resource for the ACA identity. That built-in role grants `Microsoft.CognitiveServices/accounts/BatchAvatar/*`; a management-plane Reader role alone is insufficient. No storage role or SAS configuration is needed. The service supplies its own signed result URL. Allow HTTPS egress to the configured Speech origin and Speech's Azure public-cloud Blob result host. No inbound webhook, redirect, TURN server or browser connection to Azure is needed.

## Batch versus real time and cost

Speech's `2024-08-01` batch REST API accepts our plain text and avatar/voice configuration. It renders a prebuilt **Lisa** avatar speaking with a neural voice, H.264 video and burned-in captions. Azure charges for avatar rendering and speech. On success the server retrieves the signed MP4, checks for **both** audio and video track headers, and caches the bytes. This is asynchronous playback of an actual synthesized video, **not** live dialogue, a portrait over audio, or an audio fallback.

One payload-derived Azure ID is shared across processes. Each replica first looks it up, coalesces concurrent work, polls only on demand, times out upstream requests, and caches at most one 16 MiB media file. Failed jobs are not resubmitted under new IDs. There is no background polling, force-regeneration endpoint, list or delete. A cold replica recovers from Speech without rendering again while the job is retained (requested TTL: 744 hours). After remote expiry and loss of all in-memory clips, **only a fresh authorized POST** can incur another render. Changes to the server-owned payload deliberately select a new edition/ID. Use budgets and quota on the Azure resource as well; this is not a monetary hard cap.

Real-time avatar synthesis instead uses an ongoing WebRTC audio/video session, Speech SDK signaling and ICE/TURN. Server-mediated signaling can avoid handing out the app's Speech credential but would still require session authorization, bounded lifetime and concurrency, relay handling, and new spending controls. It offers no benefit for replaying this fixed briefing; no real-time credential or signaling route is exposed.

**Verification:** `node --test test/avatar.test.cjs` uses injected platform, Speech and storage responses only. It does not create resources, submit a synthesis job, or attest to deployed playback. For a separately authorized acceptance test, check an authenticated POST/poll, play the MP4 with sound, and compare its SHA-256 to the receipt; ensure signed-out status and video requests are denied by the host.

**Microsoft references:** [batch avatar REST](https://learn.microsoft.com/azure/ai-services/speech-service/text-to-speech-avatar/batch-synthesis-avatar?pivots=programming-language-rest), [payload and output properties](https://learn.microsoft.com/azure/ai-services/speech-service/text-to-speech-avatar/batch-synthesis-avatar-properties), [Microsoft's passwordless batch sample](https://github.com/Azure-Samples/cognitive-services-speech-sdk/blob/master/samples/batch-avatar/python/synthesis.py), [Speech User data actions](https://learn.microsoft.com/azure/role-based-access-control/built-in-roles/ai-machine-learning#cognitive-services-speech-user), [ACA identity endpoint](https://learn.microsoft.com/azure/container-apps/managed-identity#rest-endpoint-reference), [region matrix](https://learn.microsoft.com/azure/ai-services/speech-service/regions?tabs=ttsavatar), [real-time WebRTC avatar](https://learn.microsoft.com/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar).
