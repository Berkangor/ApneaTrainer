
// utils/ai.js
const OPENAI_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

const fallbackQuotes = [
  "Derin bir nefes al; sakinlik gücünü artırır.",
  "Zihin sakinleşince nefes daha uzun olur.",
  "Bugün küçük bir adım, yarın uzun bir tutuş.",
  "Ritmini bul; ApneaTrainer senin metronomun.",
  "Diyaframdan nefes, zihinden huzur.",
  "Her tur, sabrın yeni bir dersidir.",
  "Okyanus gibi ol: derin, ağır, dingin.",
  "CO₂ dalgasına karşı sakin kal.",
  "O₂ ekonomisi, enerji yönetimidir.",
  "Hazırlan, al, tut, ver: ustalık bu döngüdedir.",
  "Süre değil, teknik kazanır.",
  "Yavaş nefes, hızlı ilerleme.",
  "Dalış zihinde başlar; ekran sadece koçundur.",
  "Kendinle yarış; dünkü halini geç.",
  "Her turdan sonra yeniden başlamak bir güçtür.",
  "Az ama düzenli; gelişimin sırrı budur.",
  "Zihin şeffafsa, tutuş uzar.",
  "Hedefini sessizce büyüt.",
  "Setlerin ritmi, kalbin sükûnetidir.",
  "Nefesini dinle; beden zaten bilir.",
  "Eşiğin, sabrın kadar genişler.",
  "Her dinlenme, bir sonraki tur için yakıttır.",
  "Sakinlik, en iyi hızdır.",
  "Tekniğe odaklan; süre kendisi gelir.",
  "Isınma, zaferin sessiz hazırlığıdır.",
  "Küçük kasılmalar, büyük disiplin öğretir.",
  "Toparlanma nefesi, güvenliğin temelidir.",
  "Bugün %1 ilerle; yarın farkı sen de gör.",
  "ApneaTrainer: düzen, ritim, gelişim.",
  "Zihnini daralt, nefesini genişlet.",
  "Hedef, korkunun üzerine kurulan köprüdür.",
  "Suyun altında değil; zihninin içinde sakin ol.",
  "Her mola, ustalığa verilen sözdür.",
  "Daha az gürültü, daha çok derinlik.",
  "Gücün kaynağı, kontrollü nefeste saklı.",
  "Planı uygula; motivasyon planı takip eder.",
  "Tek değişken kuralı: net, basit, etkili.",
  "Yorgunken teknik, zorlukta karakter kazanırsın.",
  "Eşitlemeyi erken yap; panik geç gelir.",
  "Maskeye hava; zihne ferahlık.",
  "Buddy ile güven, kendinle barış.",
  "Disiplin, gün sayar; tutuş saniye ekler.",
  "Her başarısızlık, bir ayar güncellemesidir.",
  "Dalgınlık kısa; odak uzun nefes getirir.",
  "Kendine nazik ol; performans çiçek gibi açar.",
  "Hatalar, ilerlemenin işaretleridir.",
  "Bugün hazırlandınsa, yarın uzarsın.",
  "Süreyi zorlama; sakinliği büyüt.",
  "Nefesi kısma, zihni rahatlat.",
  "Adımların net olsun: hazır, al, tut, ver.",
  "Gözlerin yukarı; çıkışta güven ve ritim.",
  "Suyun dili sakindir; onu taklit et.",
  "Sana düşen: bugün aç, yarın derinlik gelir.",
  "Sınır, sayılarda değil; zihin açıklığındadır.",
  "Isı bir koruyucu; bedenine iyi bak.",
  "Hidrasyon, performansın sessiz ortağıdır.",
  "Uykun iyi ise tutuşun adildir.",
  "Tekrarlar, zekâyı kas hafızasına yazar.",
  "Panik düşünceyi fark et; geçip gitmesine izin ver.",
  "Kasılmalar geldiğinde gülümse; antrenmandasın.",
  "Her tur, yeni bir başlangıçtır.",
  "Sayılar rehberindir; özne senin huzurundur.",
  "Zihnini ayarla; beden takip eder.",
  "Apnea, sabrın sanatıdır.",
  "Denge: hırs + güvenlik + teknik.",
  "Yol uzun; adımlar mikro.",
  "Bugünün tutuşu, yarının özgüvenidir.",
  "Rahat çene, serbest nefes.",
  "Boynu gevşet; zihni serbest bırak.",
  "Hafif kadans, uzun ekonomi.",
  "Şimdiye odaklan; saniyeler uzar.",
  "Süre değil, kalitenin toplamı.",
  "Sakin gövde, verimli kalp.",
  "Zihnini köpükten arındır.",
  "Her turdan öğren; her molada sindir.",
  "Dalgalar gelir; sen sahil ol.",
  "Planına sadık kal; gelişim senin yanında.",
  "Küçük hatalar, büyük dersler taşır.",
  "Sakin miyim? Cevap uzundur.",
  "Kendine şefkat, ciğerine ferahlık.",
  "Gevşek omuz, uzun yol.",
  "Ritimsiz hız, kısa sürer.",
  "Nefesin yumuşasın; süre sertleşir.",
  "Bugün tekrar, yarın rekor.",
  "Günler değil, alışkanlıklar çalışır.",
  "Bırak düşünce geçsin; sen sadece say.",
  "Hazırlık kısa; etkisi uzun.",
  "Doğru teknik, yanlış aceleden güçlüdür.",
  "Sakinlikte güç, güçte güvenlik.",
  "Kendini dinle; sınırı hisset.",
  "Önce emniyet, sonra efor.",
  "Zihin fısıldar: 'Devam.'",
  "Dalgıç refleksi sabırla güçlenir.",
  "Her gün %1 iyileş; yıl sonunda yenilenirsin.",
  "Gürültüyü kıs; diyalogu dinle: beden–zihin.",
  "Nefesin öğretmeni: süreklilik.",
  "Geri çekilmek, daha güçlü dönmektir.",
  "Bugün çalış; yarın su çağırır.",
  "ApneaTrainer: yol arkadaşı, ayna, ölçü.",
  "Derinlik sabır ister; sen sabırsın."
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
