# Mehravin Core ↔ MEHRAVIN-TTS Integration Roadmap

**Status:** development proposal only. This branch does not change the production Worker or deploy anything.

## Current Core baseline

The current Cloudflare Worker exposes `POST /api/chat`, calls Workers AI for chat completion, and stores per-user conversation history and memory in the `MEHRAVIN_MEMORY` KV binding. It does not currently expose a speech-generation route, load a TTS model, or call the MEHRAVIN-TTS repository.

The existing chat endpoint and its request/response behavior must remain unchanged while speech support is developed separately.

## TTS repository status

The companion `MEHRAVIN-TTS` repository now defines a framework-neutral request/response contract and a local orchestration service. The proposed speech request includes:

- `input`: Persian or other supported text;
- `voice`: an enabled voice ID;
- `model`: optional model alias;
- `speed`: optional speed control;
- `format`: currently WAV only;
- `sample_rate`: optional requested output rate.

The local service can serialize an engine-produced waveform as PCM16 WAV, return synthesis metadata, and emit privacy-minimized usage facts. It is not yet an HTTP API or a hosted inference service. The current ONNX synthesis backend is not yet a production-ready speech implementation, and the independent acoustic prototype is untrained and does not produce playable waveforms.

## Proposed responsibility boundary

### Core / gateway

- Authenticate the caller and resolve the user or tenant from trusted server-side identity.
- Enforce authorization, quotas, request-size limits, concurrency limits, and rate limits.
- Generate or propagate a request ID.
- Select an enabled TTS service endpoint and voice policy.
- Return audio bytes and safe metadata to the client.
- Own billing, retention policy, and customer-facing account data.

### MEHRAVIN-TTS

- Normalize text and prepare Persian pronunciation.
- Validate voice/model/control compatibility.
- Run synthesis and encode the resulting audio.
- Return actual sample rate, channels, duration, model and voice versions.
- Return stable error codes without leaking stack traces or private infrastructure details.
- Keep a local/offline use path where practical.

The Core must never trust a `tenant_id` supplied in the public JSON body. Tenant identity must come from authenticated server context.

## Proposed staged implementation

1. **Contract stabilization** — complete and review the request/result contracts and their tests in MEHRAVIN-TTS.
2. **Real local synthesis gate** — load a real, licensed model and vocoder; run Persian smoke tests; verify output audio, pronunciation, stability, latency, and resource use. A passing unit suite alone is not proof of speech quality.
3. **Internal service adapter** — add a thin HTTP adapter around the local TTS service, with explicit health/readiness behavior and safe error mapping. Keep authentication at the Core gateway.
4. **Core development route** — implement a separate development-only speech route that calls the internal adapter. Do not modify or overload `/api/chat`.
5. **End-to-end tests** — verify authenticated tenant isolation, voice validation, sample-rate behavior, request limits, timeouts, failure handling, privacy-safe logs, and actual WAV playback on the Android client.
6. **Cost and deployment review** — measure CPU/RAM, model size, cold start, throughput, and per-minute infrastructure cost before selecting local, self-hosted, or managed hosting.
7. **Release gate** — only after tests and a human listening review, propose a production rollout. No public pricing or income forecast should be based on unmeasured costs.

## Privacy and safety requirements

- Do not log raw speech text, generated audio, credentials, or personal memory content.
- Do not store submitted text or generated audio by default.
- Keep model artifacts separate from customer data and verify checksums before loading.
- Document any third-party model license and processing before commercial use.
- Fail closed when authentication, authorization, quota, or model readiness checks fail.
- Never silently claim a voice, model, or control is available when it has not been verified.

## Explicit non-goals for this branch

- No changes to the production `main` branch.
- No changes to the deployed Cloudflare Worker.
- No public endpoint, customer billing, payment integration, or deployment.
- No claim that an independently trained Mehravin voice already exists.
- No merge without the project owner's explicit approval.

## Immediate next technical milestone

Finish the MEHRAVIN-TTS local engine readiness work first. Once a real model can synthesize and pass a repeatable Persian audio smoke test, implement the internal HTTP adapter and connect it to a separate Core development route.
