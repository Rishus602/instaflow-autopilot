/**
 * ElevenLabs Human-Grade Multilingual Voiceover Client (Hindi / Hinglish / English)
 * Free tier: 10,000 characters/month at https://elevenlabs.io/
 */
export interface VoiceOptions {
  text: string;
  apiKey: string;
  voiceId?: string;
  modelId?: string;
}

const DEFAULT_VOICE_ID = "pNInz6obpgDQGcFmaJgB"; // Adam - deep clear narrator

export async function generateElevenLabsSpeech(
  opts: VoiceOptions
): Promise<Buffer> {
  const voiceId = opts.voiceId || process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  const modelId = opts.modelId || "eleven_multilingual_v2";

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": opts.apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: opts.text,
        model_id: modelId,
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.8,
          style: 0.35,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${errText}`);
  }

  return Buffer.from(await res.arrayBuffer());
}
