import OcrCameraModal from "@/components/OcrCameraModal";
import { useTheme } from "@/hooks/use-theme";
import { useSpeechInput } from "@/hooks/useSpeechInput";
import { convertToKaganga, translateText } from "@/services/kamusAPI";
import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  maroon: "#713D3B",
  maroonDark: "#59302F",
  gold: "#C29A58",
  cream: "#F4EDDF",
  creamDark: "#E9DDC9",
  forest: "#526B50",
  brown: "#59483B",
  muted: "#8C8174",
  white: "#FFFFFF",
};

const languages = [
  { code: "auto", label: "Auto Detect", flag: "🌐", locale: "id-ID" },
  { code: "id", label: "Indonesia", flag: "🇮🇩", locale: "id-ID" },
  { code: "en", label: "English (US)", flag: "🇺🇸", locale: "en-US" },
  { code: "fr", label: "Français", flag: "🇫🇷", locale: "fr-FR" },
  { code: "de", label: "Deutsch", flag: "🇩🇪", locale: "de-DE" },
  { code: "ja", label: "日本語", flag: "🇯🇵", locale: "ja-JP" },
  { code: "ko", label: "한국어", flag: "🇰🇷", locale: "ko-KR" },
];

export default function HomeScreen() {
  // STATE
  const [text, setText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [showLanguages, setShowLanguages] = useState(false);
  const [isReverse, setIsReverse] = useState(false);
  const [isAksara, setIsAksara] = useState(false);
  const [aksara, setAksara] = useState("kgf");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState("Hasil Muncul Disini");
  const [showOcrCamera, setShowOcrCamera] = useState(false);
  const theme = useTheme();

  // CUSTOM FONT
  const [fontsLoaded] = useFonts({
    Bangkahulu: require("../../assets/fonts/bangkahulu.ttf"),
  });

  // MICROPHONE
  const handleSpeechResult = useCallback((value: string) => {
    setText(value);
  }, []);

  const { isListening, startListening } = useSpeechInput(
    handleSpeechResult,
    selectedLanguage.locale,
  );
  const handleOcrText = (recognizedText: string) => {
    setText(recognizedText);
    setResult("Hasil Muncul Disini");
  };
  // LANGUAGE
  const sourceLanguage = isReverse ? "Rejang" : selectedLanguage.label;
  const targetLanguage = isReverse ? selectedLanguage.label : "Rejang";

  const openLanguagePicker = () => {
    setShowLanguages(true);
  };

  const handleSwap = () => {
    setIsReverse((previous) => !previous);
  };

  // TRANSLATION
  const handleTranslate = async () => {
    Keyboard.dismiss();

    if (!text.trim()) {
      Alert.alert("Perhatian", "Masukkan kata terlebih dahulu.");
      return;
    }

    try {
      setIsLoading(true);

      if (isAksara) {
        const converted = await convertToKaganga(text);
        setAksara(converted);
        setResult("");
        return;
      }

      const data = await translateText(text, isReverse, selectedLanguage.code);

      setResult(data.result);
      setAksara(data.aksara);
    } catch (error) {
      console.error("Translation error:", error);

      Alert.alert(
        "Terjadi Kesalahan",
        "Tidak dapat menghubungkan ke server Kamus Rejang. Coba lagi nanti.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.brandMark}>
          <Ionicons name="leaf-outline" size={17} color={COLORS.gold} />
          <Text style={styles.brandMarkText}>Untuk Masyarakat Rejang</Text>
        </View>

        <Text style={styles.headerTitle}>Kamus Bahasa Rejang</Text>

        <Text style={styles.headerSubtitle}>
          Anugerah Kebudayaan Indonesia 2026
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {/* LANGUAGE SELECTOR */}
        {!isAksara && (
          <View style={styles.languageSection}>
            {/* MODE TABS */}
            <View style={styles.modeTabs}>
              <Pressable style={styles.activeModeTab}>
                <Text style={styles.activeModeText}>Terjemahan</Text>
              </Pressable>

              <Pressable
                style={styles.inactiveModeTab}
                onPress={() => setIsAksara(true)}
              >
                <Text style={styles.inactiveModeText}>Aksara</Text>
              </Pressable>
            </View>

            <View style={styles.languageRow}>
              {/* SOURCE LANGUAGE */}
              <Pressable
                style={styles.languageItem}
                onPress={isReverse ? undefined : openLanguagePicker}
                disabled={isReverse}
              >
                <Text style={styles.languageCaption}>MENERJEMAHKAN DARI</Text>

                <View style={styles.languageValue}>
                  {!isReverse && (
                    <Text style={styles.flag}>{selectedLanguage.flag}</Text>
                  )}

                  <Text style={styles.languageName} numberOfLines={1}>
                    {sourceLanguage}
                  </Text>

                  {!isReverse && (
                    <Ionicons
                      name="chevron-down"
                      size={15}
                      color={COLORS.maroon}
                    />
                  )}
                </View>
              </Pressable>

              {/* SWAP */}
              <Pressable style={styles.swapButton} onPress={handleSwap}>
                <Ionicons
                  name="swap-horizontal"
                  size={20}
                  color={COLORS.maroon}
                />
              </Pressable>

              {/* TARGET LANGUAGE */}
              <Pressable
                style={styles.languageItem}
                onPress={!isReverse ? undefined : openLanguagePicker}
                disabled={!isReverse}
              >
                <Text style={styles.languageCaption}>MENERJEMAHKAN KE</Text>

                <View style={styles.languageValue}>
                  {isReverse && (
                    <Text style={styles.flag}>{selectedLanguage.flag}</Text>
                  )}

                  <Text style={styles.languageName} numberOfLines={1}>
                    {targetLanguage}
                  </Text>

                  {isReverse && (
                    <Ionicons
                      name="chevron-down"
                      size={15}
                      color={COLORS.maroon}
                    />
                  )}
                </View>
              </Pressable>
            </View>

            <View style={styles.languageDivider} />
          </View>
        )}

        {/* AKSARA MODE */}
        {isAksara && (
          <View style={styles.modeRow}>
            <View style={styles.modeTitleContainer}>
              <View style={styles.modeIcon}>
                <Ionicons name="text-outline" size={19} color={COLORS.maroon} />
              </View>

              <View>
                <Text style={styles.modeText}>Mode Aksara</Text>
                <Text style={styles.modeDescription}>
                  Mengenal tulisan Kaganga
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setIsAksara(false)}
              style={styles.backButton}
            >
              <Ionicons name="close" size={17} color={COLORS.maroon} />
              <Text style={styles.backButtonText}>Kembali</Text>
            </Pressable>
          </View>
        )}

        {/* INPUT PILL */}
        <View style={styles.inputContainer}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={isAksara ? "Tulis kata disini" : "Tulis kata disini"}
            placeholderTextColor={COLORS.muted}
            style={styles.input}
            multiline
          />

          <View style={styles.inputActions}>
            <Pressable style={styles.inputIcon} onPress={startListening}>
              <Ionicons
                name={isListening ? "mic" : "mic-outline"}
                size={22}
                color={isListening ? "#C0392B" : COLORS.maroon}
              />
            </Pressable>

            <Pressable
              style={styles.inputIcon}
              onPress={() => setShowOcrCamera(true)}
            >
              <Ionicons name="camera-outline" size={24} color={COLORS.maroon} />
            </Pressable>
          </View>
        </View>

        {/* TRANSLATE */}
        <Pressable
          style={[
            styles.translateButton,
            isLoading && styles.translateButtonDisabled,
          ]}
          onPress={handleTranslate}
          disabled={isLoading}
        >
          <Text style={styles.translateText}>
            {isLoading
              ? "Memproses..."
              : isAksara
                ? "Ubah ke Aksara"
                : "Terjemahkan"}
          </Text>

          {!isLoading && (
            <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
          )}
        </Pressable>

        {/* RESULT LABEL */}
        <View style={styles.resultHeading}>
          <View style={styles.resultHeadingLine} />
          <Text style={styles.resultHeadingText}>
            {isAksara ? "HASIL AKSARA KAGANGA" : "HASIL TERJEMAHAN"}
          </Text>
          <View style={styles.resultHeadingLine} />
        </View>

        {/* RESULT */}
        <View style={styles.resultCard}>
          {isAksara ? (
            <Text style={styles.script}>{aksara || " "}</Text>
          ) : (
            <>
              <Text style={styles.resultText}>{result}</Text>

              {!!aksara && (
                <>
                  <View style={styles.resultDivider} />
                  <Text style={styles.script}>{aksara}</Text>
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* LANGUAGE MODAL */}
      <Modal
        visible={showLanguages}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLanguages(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowLanguages(false)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Pilih Bahasa</Text>
                <Text style={styles.modalSubtitle}>
                  Tentukan bahasa terjemahan
                </Text>
              </View>

              <Pressable
                onPress={() => setShowLanguages(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={22} color={COLORS.maroon} />
              </Pressable>
            </View>

            <FlatList
              data={languages}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => {
                const selected = selectedLanguage.code === item.code;

                return (
                  <Pressable
                    style={[
                      styles.languageOption,
                      selected && styles.languageOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedLanguage(item);
                      setShowLanguages(false);
                    }}
                  >
                    <Text style={styles.optionFlag}>{item.flag}</Text>

                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.optionTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={COLORS.maroon}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
      <OcrCameraModal
        visible={showOcrCamera}
        onClose={() => setShowOcrCamera(false)}
        onTextRecognized={handleOcrText}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // HEADER
  header: {
    minHeight: 175,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 13,
    paddingBottom: 15,
  },

  brandMark: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },

  brandMarkText: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },

  headerTitle: {
    fontSize: 31,
    fontWeight: "800",
    color: COLORS.maroon,
    textAlign: "center",
    letterSpacing: -1,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.brown,
    letterSpacing: 0.5,
    marginTop: 6,
    opacity: 0.75,
  },

  // DECORATIVE PATTERN
  patternContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 19,
  },

  patternDiamond: {
    width: 7,
    height: 7,
    backgroundColor: COLORS.gold,
    transform: [{ rotate: "45deg" }],
    opacity: 0.75,
  },

  patternDiamondAlt: {
    width: 5,
    height: 5,
    backgroundColor: COLORS.maroon,
    opacity: 0.65,
  },

  // SCROLL
  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 30,
  },

  // LANGUAGE SELECTOR
  languageSection: {
    marginBottom: 25,
  },

  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  languageItem: {
    flex: 1,
    minWidth: 0,
    gap: 7,
  },

  languageCaption: {
    fontSize: 9,
    letterSpacing: 0.7,
    color: COLORS.muted,
    fontWeight: "700",
  },

  languageValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 32,
  },

  languageName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.brown,
    flexShrink: 1,
  },

  flag: {
    fontSize: 16,
  },

  swapButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    backgroundColor: COLORS.cream,
  },

  languageDivider: {
    height: 1,
    backgroundColor: COLORS.creamDark,
    marginTop: 15,
  },

  // MODE TABS
  modeTabs: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    gap: 7,
  },

  activeModeTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.maroon,
    backgroundColor: COLORS.maroon,
  },

  inactiveModeTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.cream,
  },

  activeModeText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.white,
  },

  inactiveModeText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.brown,
  },

  // AKSARA MODE
  modeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  modeTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  modeIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
  },

  modeText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.maroon,
  },

  modeDescription: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 2,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 20,
    backgroundColor: COLORS.cream,
  },

  backButtonText: {
    color: COLORS.maroon,
    fontSize: 12,
    fontWeight: "600",
  },

  // INPUT
  inputContainer: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: COLORS.creamDark,
    borderRadius: 25,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    backgroundColor: COLORS.cream,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.brown,
    paddingVertical: 12,
    maxHeight: 110,
  },

  inputActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginLeft: 8,
  },

  inputIcon: {
    padding: 4,
  },

  // TRANSLATE
  translateButton: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: COLORS.maroon,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 25,
  },

  translateButtonDisabled: {
    opacity: 0.65,
  },

  translateText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white,
  },

  // RESULT HEADING
  resultHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },

  resultHeadingLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.creamDark,
  },

  resultHeadingText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: COLORS.muted,
  },

  // RESULT
  resultCard: {
    minHeight: 145,
    borderWidth: 1,
    borderColor: COLORS.creamDark,
    borderRadius: 19,
    paddingHorizontal: 18,
    paddingVertical: 20,
    justifyContent: "center",
    backgroundColor: COLORS.cream,
    overflow: "visible",
  },

  resultCardAccent: {
    position: "absolute",
    top: 0,
    left: 22,
    width: 38,
    height: 3,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: COLORS.gold,
  },

  resultText: {
    fontSize: 20,
    textAlign: "center",
    color: COLORS.brown,
    fontWeight: "600",
    marginBottom: 10,
  },

  resultDivider: {
    height: 1,
    backgroundColor: COLORS.creamDark,
    marginVertical: 12,
  },

  script: {
    fontFamily: "Bangkahulu",
    fontSize: 30,
    textAlign: "center",
    color: COLORS.maroon,
    includeFontPadding: true,
    paddingHorizontal: 12,
    lineHeight: 48,
    alignSelf: "stretch",
  },

  scriptCaption: {
    fontSize: 9,
    textAlign: "center",
    color: COLORS.muted,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 5,
  },

  resultCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 18,
  },

  resultCardFooterText: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: COLORS.muted,
  },

  // CULTURAL NOTE
  culturalNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 22,
  },

  culturalNoteText: {
    fontSize: 11,
    color: COLORS.forest,
    fontWeight: "500",
  },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(35, 25, 20, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  modalContent: {
    width: "100%",
    maxWidth: 340,
    maxHeight: "75%",
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.maroon,
  },

  modalSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
  },

  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 10,
    gap: 13,
    borderRadius: 12,
  },

  languageOptionSelected: {
    backgroundColor: COLORS.cream,
  },

  optionFlag: {
    fontSize: 22,
  },

  optionText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.brown,
  },

  optionTextSelected: {
    fontWeight: "700",
    color: COLORS.maroon,
  },
});
