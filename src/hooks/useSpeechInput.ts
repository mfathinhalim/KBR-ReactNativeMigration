import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";

export function useSpeechInput(
  onResult: (value: string) => void,
  locale: string,
) {
  const [isListening, setIsListening] = useState(false);

  const startListening = useCallback(async () => {
    if (Platform.OS === "web") {
      const browserWindow = window as any;

      const SpeechRecognition =
        browserWindow.SpeechRecognition ||
        browserWindow.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        Alert.alert(
          "Tidak didukung",
          "Browser belum mendukung Speech Recognition.",
        );
        return;
      }

      const recognition = new SpeechRecognition();

      recognition.lang = locale;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => (result as any)[0].transcript)
          .join("");

        onResult(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
        Alert.alert("Microphone", "Terjadi masalah pada mic.");
      };

      try {
        recognition.start();
      } catch {
        setIsListening(false);
        Alert.alert("Microphone", "Terjadi masalah pada mic.");
      }

      return;
    }

    try {
      // Dynamic import agar kegagalan native module
      // dapat ditangkap oleh try-catch.
      const { ExpoSpeechRecognitionModule } =
        await import("expo-speech-recognition");

      const permission =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Izin mikrofon diperlukan",
          "Izinkan akses mikrofon untuk menggunakan input suara.",
        );
        return;
      }

      const available = await ExpoSpeechRecognitionModule.getSupportedLocales({
        androidRecognitionServicePackage: undefined,
      });

      if (!available.locales.includes(locale)) {
        Alert.alert(
          "Bahasa tidak tersedia",
          `Speech recognition belum menyediakan bahasa ${locale} pada perangkat ini.`,
        );
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: locale,
        interimResults: true,
        continuous: false,
      });
    } catch (error) {
      console.warn("Speech Recognition Error:", error);

      setIsListening(false);

      Alert.alert("Microphone", "Terjadi masalah pada mic.");
    }
  }, [locale, onResult]);

  const stopListening = useCallback(async () => {
    setIsListening(false);

    if (Platform.OS === "web") return;

    try {
      const { ExpoSpeechRecognitionModule } =
        await import("expo-speech-recognition");

      ExpoSpeechRecognitionModule.stop();
    } catch (error) {
      console.warn("Speech Recognition Stop Error:", error);
    }
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
  };
}
