import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";

export function useSpeechInput(
  onResult: (value: string) => void,
  locale: string,
) {
  const [isListening, setIsListening] = useState(false);

  const startListening = useCallback(() => {
    if (Platform.OS !== "web") {
      Alert.alert(
        "Microphone belum tersedia",
        "Speech recognition belum didukung di Expo Go. Fitur ini membutuhkan Development Build.",
      );
      return;
    }

    const browserWindow = window as any;

    const SpeechRecognition =
      browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      Alert.alert(
        "Tidak didukung",
        "Browser yang digunakan belum mendukung Speech Recognition.",
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join("");

      onResult(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      Alert.alert("Microphone", "Tidak dapat memulai input suara.");
    }
  }, [locale, onResult]);

  return {
    isListening,
    startListening,
  };
}
