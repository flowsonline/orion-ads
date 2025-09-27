# FLOWS Media Studio — v5.0.1 (Prod, Orion + Studio)
- **/** and **/orion** → Orion Agent (typewriter terminal UI)
- **/studio** → Classic 3-step studio (image → TTS preview → video)
- APIs: Replicate image, OpenAI TTS, Shotstack Edit API (fixed), status, webhook, compose

## Env vars (Vercel)
```
BASE_URL=https://<your-app>.vercel.app
SHOTSTACK_API_KEY=<prod key>
# Optional: SHOTSTACK_HOST (defaults to v1; set to "stage" to use sandbox)
REPLICATE_API_TOKEN=<r8_...>
OPENAI_API_KEY=<sk_...>

# Optional Replicate overrides
REP_MODEL_VERSION=<hash>
REP_MODEL_OWNER=black-forest-labs
REP_MODEL_NAME=flux-1.1-pro
```
