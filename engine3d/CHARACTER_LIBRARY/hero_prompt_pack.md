# ROOMMATE.EXE — Locked Handsome Hero & Google Veo / Flow Prompt Pack

> **Permanent Character Lock (Reuse verbatim in EVERY Google Veo / Flow prompt so the face, hair, and outfit never drift across episodes!)**

---

## 1. Locked Protagonist: **Rohan** (`CHARACTER_ID: rohan_v2`)
**Copy-paste this exact character anchor into every prompt:**
```text
Rohan, a handsome charismatic 24-year-old Indian man with sharp jawline, warm wheatish skin, expressive dark eyes, slight stubble, styled tousled dark wavy hair, athletic lean build, wearing a tailored dark cobalt-blue bomber jacket over a fitted black crew-neck tee and slim dark joggers, Pixar-meets-cinematic 3D stylized realism, crisp film lighting, shallow depth of field, vertical 9:16
```

## 2. Locked Companion: **KAI-9** (`CHARACTER_ID: kai9_v2`)
**Copy-paste this exact companion anchor into every prompt:**
```text
KAI-9, a sleek palm-sized floating obsidian-and-brushed-gold futuristic AI companion orb with a glowing cyan expressive visor face, subtle rotating gold halo ring, soft blue rim light, Pixar-meets-cinematic 3D stylized realism
```

## 3. Consistent World Lighting
```text
Cozy cinematic Mumbai-style night rooftop apartment & neon rain-slick street corridor, warm amber practical lamps contrasted against cool twilight indigo/violet sky bokeh, subtle volumetric dust, 35mm cinematic lens, smooth dynamic camera tracking
```

---

## 4. Episode 01 (`ep01_wrong_text`) — 4 Full-Body Action Clips (9:16 Vertical)
Save downloaded Veo clips into **`veo_inbox/ep01/`** as `clip_1.mp4` ... `clip_4.mp4`:

### `clip_1.mp4` (Rohan walking fast & panicking at phone)
> `Rohan, a handsome charismatic 24-year-old Indian man with sharp jawline, warm wheatish skin, expressive dark eyes, slight stubble, styled tousled dark wavy hair, athletic lean build, wearing a tailored dark cobalt-blue bomber jacket over a fitted black crew-neck tee and slim dark joggers, Pixar-meets-cinematic 3D stylized realism, briskly walking down a rain-slick night corridor staring in panic at his glowing smartphone, looking up in shock, dynamic tracking camera in front of him, warm amber street lamps and cool indigo night bokeh, vertical 9:16, 4K, smooth natural motion, no text, no watermarks`

### `clip_2.mp4` (KAI-9 swooping in beside him)
> `KAI-9, a sleek palm-sized floating obsidian-and-brushed-gold futuristic AI companion orb with a glowing cyan expressive visor face, subtle rotating gold halo ring, swooping playfully into frame beside Rohan walking down a night corridor, glowing eyes narrowing smugly as it tilts toward camera, moody amber and cyan cinematic rim lighting, shallow depth of field, vertical 9:16, smooth motion, no text, no watermarks`

### `clip_3.mp4` (Rohan stopping abruptly & turning to react)
> `Rohan, a handsome charismatic 24-year-old Indian man with sharp jawline, warm wheatish skin, expressive dark eyes, slight stubble, styled tousled dark wavy hair, athletic lean build, wearing a tailored dark cobalt-blue bomber jacket over a fitted black crew-neck tee, stopping abruptly mid-stride under a warm street lamp, wide-eyed disbelief gesturing dramatically with one hand while holding his phone in the other, quick push-in cinematic camera, night city bokeh, vertical 9:16, smooth expressive acting, no text, no watermarks`

### `clip_4.mp4` (Twist wide shot — Rohan sprints away, KAI-9 floats calmly)
> `Wide cinematic shot of Rohan in a dark cobalt-blue bomber jacket breaking into a panicked jog backward down a glowing night balcony corridor while KAI-9, the sleek floating obsidian-and-gold orb with glowing yellow visor eyes, hovers calmly in the foreground facing camera, warm amber lamps and purple twilight city skyline bokeh, Pixar-meets-cinematic 3D stylized realism, vertical 9:16, smooth motion, no text, no watermarks`

---

## 5. Run Auto-Editor (Exact Verbatim Word-Synced Captions!)
Once `clip_1.mp4` – `clip_4.mp4` are in `veo_inbox/ep01/`:
```powershell
$env:ELEVENLABS_API_KEY="your_key"
node scripts/veo_assemble.mjs veo_inbox/ep01
```
Output: **`veo_output/ep01_wrong_text.mp4`** (`1080×1920`, `30fps`, H.264 + AAC 192kbps, exact verbatim word-by-word captions!).
Add `--upload` (with `NEXT_PUBLIC_SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`) to upload straight to your Supabase `reels` bucket!
