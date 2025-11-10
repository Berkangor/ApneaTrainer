<<<<<<< HEAD
# ApneaTrainer 2.0 (Expo SDK 51+, Hermes)

AI destekli, Firebase senkronize, TR/EN çokdilli nefes tutma antrenörü.

## Kurulum

```bash
npm install
npx expo install react-native-gesture-handler expo-linear-gradient lottie-react-native expo-av
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npm install firebase react-native-chart-kit i18next react-i18next
npm install react-native-paper @react-native-async-storage/async-storage @expo/vector-icons
npx expo install expo-notifications
```

> Not: Google ile giriş opsiyoneldir ve ek yapılandırma ister (README son bölüm).

## .env

`.env.example` dosyasını `.env` olarak kopyalayın ve doldurun:

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
EXPO_PUBLIC_OPENAI_API_KEY= # opsiyonel
```

## Çalıştırma

```bash
npx expo start
```

## Özellikler

- Auth: Email/Şifre (Google opsiyonel)
- Firestore: Seans kaydı, profil
- Training: Başlangıç/Orta/İleri/Kişisel plan, adım adım akış, otomatik +%10 artış
- AI Coach: Öneri ve motivasyon cümlesi (OpenAI yoksa mock)
- Profile: Haftalık/Aylık çizgi grafik
- Settings: Tema (Açık/Koyu), Dil (TR/EN), Günlük bildirim
- Onboarding: 3 sayfa
- Animasyonlar: Lottie (`wave.json`, `success.json`, `breath.json`)
- Ses: `ocean.mp3`, `breathe.mp3` (placeholder)

## QA / Smoke Test

1. `npm install`
2. `.env` değerlerini girin.
3. `npx expo start`
4. Login ekranında yeni kullanıcı oluşturun → Home’a yönlenmeli
5. Training’de bir seans tamamlayın → Firestore’da `users/{uid}/sessions` altında görünmeli
6. Profile grafiğinde seans görünsün
7. AI Coach’tan öneri alın ve Training’e aktarın
8. Ayarlar’dan TR/EN ve Tema değişimini deneyin
9. Bildirimler için izin verip günlük hatırlatma planlayın

## Google ile Giriş (Opsiyonel)

- `GoogleAuthProvider` kullanımı için `expo-auth-session` veya kendi backend’iniz gerekir.
- Bu demo, butonu ve fonksiyonu şablon olarak içerir. Detaylı kurulum için Expo + Firebase Google Auth dokümantasyonunu izleyin.

## Notlar

- Asset ses dosyaları placeholder’dır. Gerçek mp3’lerle değiştirmeniz önerilir.
- Tasarım: Raleway 700 (başlık), Roboto 400/500 (gövde); tema renkleri `/theme/colors.js`.
- Kod kalitesi: `eslint-config-universe`, `prettier` dahildir.
=======
# ApneaTrainer
>>>>>>> origin/main
