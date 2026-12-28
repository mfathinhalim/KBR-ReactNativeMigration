import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";

export function useSpeechInput(
  onResult: (value: string) => void,
  locale: string,
) {
  const [isListening, setIsListening] = useState(false);

  useSpeechRecognitionEvent("start", () => {
    setIsListening(true);
  });

  useSpeechRecognitionEvent("end", () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results
      .map((result) => result.transcript)
      .join("");

    onResult(transcript);
  });

  useSpeechRecognitionEvent("error", (event) => {
    setIsListening(false);

    if (event.error === "not-allowed") {
      Alert.alert(
        "Izin mikrofon diperlukan",
        "Izinkan akses mikrofon untuk menggunakan input suara.",
      );
      return;
    }

    Alert.alert(
      "Speech Recognition",
      event.message || "Terjadi kesalahan saat mengenali suara.",
    );
  });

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

      recognition.onerror = () => setIsListening(false);

      try {
        recognition.start();
      } catch {
        setIsListening(false);
        Alert.alert("Microphone", "Tidak dapat memulai input suara.");
      }

      return;
    }

    try {
      const permission =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Izin mikrofon diperlukan",
          "Izinkan akses mikrofon dan speech recognition.",
        );
        return;
      }
      const available = await ExpoSpeechRecognitionModule.getSupportedLocales({
        androidRecognitionServicePackage: undefined,
      });

      const supported = available.locales.includes(locale);

      if (!supported) {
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
    } catch {
      setIsListening(false);

      Alert.alert(
        "Speech Recognition",
        "Tidak dapat memulai pengenalan suara.",
      );
    }
  }, [locale, onResult]);

  const stopListening = useCallback(() => {
    if (Platform.OS !== "web") {
      ExpoSpeechRecognitionModule.stop();
    }

    setIsListening(false);
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
  };
}
