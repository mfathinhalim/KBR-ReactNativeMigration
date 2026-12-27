import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { recognizeText } from "expo-ocr-kit";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type OcrCameraModalProps = {
  visible: boolean;
  onClose: () => void;
  onTextRecognized: (text: string) => void;
};

export default function OcrCameraModal({
  visible,
  onClose,
  onTextRecognized,
}: OcrCameraModalProps) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [cameraReady, setCameraReady] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current || !cameraReady || processing) return;

    try {
      setProcessing(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        skipProcessing: true,
      });

      if (!photo?.uri) {
        throw new Error("Foto gagal diambil.");
      }

      const result = await recognizeText(photo.uri);
      const recognizedText = result.text.trim();

      if (!recognizedText) {
        alert("Tulisan tidak ditemukan. Coba foto dengan lebih jelas.");
        return;
      }

      onTextRecognized(recognizedText);
      onClose();
    } catch (error) {
      console.error("OCR Error:", error);
      alert("Gagal membaca tulisan. Silakan coba lagi.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {!permission ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#C29A58" />
          </View>
        ) : !permission.granted ? (
          <View style={styles.permissionContainer}>
            <View style={styles.permissionIcon}>
              <Ionicons name="camera-outline" size={36} color="#713D3B" />
            </View>

            <Text style={styles.permissionTitle}>Izinkan Akses Kamera</Text>

            <Text style={styles.permissionDescription}>
              Kamera diperlukan untuk memindai tulisan dan mengubahnya menjadi
              teks.
            </Text>

            <Pressable
              style={styles.permissionButton}
              onPress={requestPermission}
            >
              <Text style={styles.permissionButtonText}>Izinkan Kamera</Text>
            </Pressable>

            <Pressable onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Kembali</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
              onCameraReady={() => setCameraReady(true)}
            />

            <View style={styles.topBar}>
              <Pressable style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={25} color="white" />
              </Pressable>

              <View style={styles.topTitle}>
                <Text style={styles.title}>Pindai Tulisan</Text>
                <Text style={styles.subtitle}>
                  Arahkan kamera ke tulisan Latin
                </Text>
              </View>

              <View style={{ width: 42 }} />
            </View>

            <View pointerEvents="none" style={styles.scanArea}>
              <View style={styles.scanFrame}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>

              <Text style={styles.scanHint}>
                Pastikan tulisan terlihat jelas di dalam bingkai
              </Text>
            </View>

            <View style={styles.bottomBar}>
              <Text style={styles.bottomHint}>
                Hasil pemindaian akan masuk ke kolom terjemahan.
              </Text>

              <Pressable
                style={[
                  styles.captureButton,
                  (!cameraReady || processing) && styles.captureDisabled,
                ]}
                onPress={handleCapture}
                disabled={!cameraReady || processing}
              >
                {processing ? (
                  <ActivityIndicator color="#713D3B" />
                ) : (
                  <View style={styles.captureInner} />
                )}
              </Pressable>

              <Text style={styles.captureLabel}>
                {processing ? "Membaca tulisan..." : "Ambil Foto"}
              </Text>
            </View>

            {processing && (
              <View style={styles.processingOverlay}>
                <ActivityIndicator size="large" color="#FFFFFF" />
                <Text style={styles.processingText}>
                  Sedang mengenali tulisan...
                </Text>
              </View>
            )}
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#171412",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: "#F4EDDF",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  permissionIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#E9DDC9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  permissionTitle: {
    fontSize: 23,
    fontWeight: "700",
    color: "#713D3B",
    marginBottom: 10,
  },
  permissionDescription: {
    fontSize: 14,
    color: "#8C8174",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 25,
  },
  permissionButton: {
    backgroundColor: "#713D3B",
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 30,
  },
  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cancelButton: {
    padding: 15,
    marginTop: 5,
  },
  cancelText: {
    color: "#713D3B",
    fontWeight: "600",
  },
  topBar: {
    position: "absolute",
    top: 55,
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    marginTop: 4,
  },
  scanArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: "85%",
    height: 220,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 35,
    height: 35,
    borderColor: "#D8B77D",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  scanHint: {
    color: "#FFFFFF",
    fontSize: 13,
    marginTop: 24,
    textAlign: "center",
    paddingHorizontal: 25,
  },
  bottomBar: {
    position: "absolute",
    bottom: 45,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  bottomHint: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginBottom: 25,
  },
  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
  },
  captureDisabled: {
    opacity: 0.5,
  },
  captureLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginTop: 12,
  },
  processingOverlay: {
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  processingText: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginTop: 15,
  },
});
