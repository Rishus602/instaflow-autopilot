# Procedural 3D Animation Production Engine (`engine3d/`)

A scalable, reusable 3D storytelling studio built around **locked permanent assets** so every new episode is rendered from a structured JSON script instead of paying per-scene AI video generation APIs.

## Library Structure
- `CHARACTER_LIBRARY/` — Permanent character specs (`rohan.json`, `kai9.json`): proportions, outfits, rigs, expressions, and locked ElevenLabs voices.
- `ENVIRONMENT_LIBRARY/` — Reusable 3D sets (`midnight_desk.json`): desk, window bokeh, props.
- `MATERIAL_LIBRARY/` — Consistent PBR material palette (`materials.json`).
- `ANIMATION_LIBRARY/` — Procedural motion curves (`actions.json`): blink, hover, nod_talk, lip_sync, halo_spin, camera_breathe.
- `CAMERA_PRESETS/` — Shot / reverse-shot cinematography (`shots.json`).
- `LIGHTING_PRESETS/` — Reusable mood lighting rigs (`moods.json`).
- `EPISODE_SCENES/` — Structured episode definitions (`ep01_the_3am_memory.json`).
- `blender_builder.py` — Reusable **Blender Python (`bpy`)** scene generator (run with `blender --background --python engine3d/blender_builder.py -- <episode.json> <out.mp4>`).

## Production Cost Comparison (Per 25s Episode)

| Method | Cost / Episode | Render Time | Monthly (12 Eps) | Consistency |
|---|---|---|---|---|
| **Three.js Procedural 3D + ElevenLabs (ACTIVE)** | **$0.00 – $0.05** (Free tier) | ~60 sec (4 parallel chunks) | **$0/mo** (within 10k free chars) | **100% locked characters & lighting** |
| **Blender Python (`bpy` EEVEE)** | **$0.00** (local) | ~2–5 min (CPU/GPU) | **$0/mo** | **100% locked rigs & PBR materials** |
| **Paid AI Video APIs (Kling/Runway/Veo)** | ~$1.50 – $6.00 | 3–10 min | ~$18 – $72/mo | Character drifts between shots |

## Verified Proof-of-Concept MP4 (Already Rendered & Checked)
- **File:** `studio3d/midnight-desk-ep01.mp4` (`1080 × 1920`, `30 fps`, `24.5s`, `10.12 MB`, H.264 + AAC 192kbps)
- **Audio:** Real dual-voice ElevenLabs acting (`Brian` for Rohan + `Charlie` for KAI-9)
- **Engine:** Real procedural 3D (`Three.js` WebGL + shot/reverse-shot cuts + blinking/lip-sync + bokeh lighting + hologram twist card)
