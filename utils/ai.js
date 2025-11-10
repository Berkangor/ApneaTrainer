
// utils/ai.js
const OPENAI_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

const fallbackQuotes = [
  "Derin bir nefes al. Zihin, deniz gibi; ne kadar sakin, o kadar berrak.",
  "Vücuduna güven, zihnine alan aç.",
  "Bugün küçük ilerleme, yarın büyük sonuç."
];

export async function getMotivationalQuote(lang = 'tr') {
  if (!OPENAI_KEY) {
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a concise motivational coach for freediving.' },
          { role: 'user', content: lang === 'tr' ?
            'Serbest dalış antrenmanı için 1 cümlelik motive edici söz yaz.' :
            'Write a single-sentence motivational quote for a freediving training app.'
          }
        ],
        temperature: 0.8,
        max_tokens: 40
      }),
    });
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || fallbackQuotes[0];
  } catch (e) {
    return fallbackQuotes[0];
  }
}

export async function getAICoachSuggestion(stats = {}) {
  // stats: { bestHoldSec, avgHoldSec, sessionsLast7 }
  if (!OPENAI_KEY) {
    const base = Math.max(60, Math.round((stats?.bestHoldSec || 60) * 1.1));
    return `Bugün ${base} sn dene; son 7 günde ${stats?.sessionsLast7 || 0} seans yaptın. Önce 3 tur diyafram nefesi.`;
  }
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a freediving coach. Give short, specific advice.' },
          { role: 'user', content: `User stats: best ${stats?.bestHoldSec||0}s, avg ${stats?.avgHoldSec||0}s, last7 sessions ${stats?.sessionsLast7||0}. Suggest a specific target for today.` }
        ],
        temperature: 0.7,
        max_tokens: 60
      })
    });
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim()
      || `Bugün ${(stats?.bestHoldSec||60)+10} sn dene.`;
  } catch (e) {
    return `Bugün ${(stats?.bestHoldSec||60)+10} sn dene.`;
  }
}
