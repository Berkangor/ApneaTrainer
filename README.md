<<<<<<< HEAD
# ApneaTrainer 2.0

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

## .env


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
- AI Coach: Öneri ve motivasyon cümlesi 
- Profile: Haftalık/Aylık çizgi grafik
- Settings: Tema (Açık/Koyu), Dil (TR/EN), Günlük bildirim
- Onboarding: 3 sayfa



