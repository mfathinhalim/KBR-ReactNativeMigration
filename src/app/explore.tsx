import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const API_BASE_URL = "https://kamusrejang.vercel.app";
const PAGE_LIMIT = 20;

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

type Word = {
  _id: string;
  Indonesia: string;
  Rejang: string;
};

export default function ExploreScreen() {
  const theme = useTheme();

  const [words, setWords] = useState<Word[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const loadingRef = useRef(false);

  // FETCH WORDS
  const fetchWords = useCallback(
    async (pageNumber: number, replace = false) => {
      if (loadingRef.current) return;

      loadingRef.current = true;
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/word/list?page=${pageNumber}&limit=${PAGE_LIMIT}`,
        );

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.posts)) {
          throw new Error("Format data tidak valid.");
        }

        const newWords: Word[] = data.posts;

        setWords((previous) => {
          if (replace) return newWords;

          // Hindari data duplikat ketika mengambil halaman berikutnya.
          const existingIds = new Set(previous.map((word) => word._id));
          const uniqueWords = newWords.filter(
            (word) => !existingIds.has(word._id),
          );

          return [...previous, ...uniqueWords];
        });

        setHasMore(newWords.length === PAGE_LIMIT);
        setPage(pageNumber);
      } catch (err) {
        console.error("Failed to fetch words:", err);
        setError("Tidak dapat memuat daftar kosakata.");
      } finally {
        loadingRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  // INITIAL FETCH
  useEffect(() => {
    fetchWords(1, true);
  }, [fetchWords]);

  // REFRESH
  const handleRefresh = () => {
    setRefreshing(true);
    fetchWords(1, true);
  };

  // LOAD MORE
  const handleLoadMore = () => {
    if (loadingRef.current || !hasMore || loading) return;

    fetchWords(page + 1);
  };

  // SEARCH
  const filteredWords = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return words;

    return words.filter(
      (word) =>
        word.Indonesia.toLowerCase().includes(keyword) ||
        word.Rejang.toLowerCase().includes(keyword),
    );
  }, [words, search]);

  // OPEN WEBSITE
  const handleOpenWebsite = async () => {
    try {
      await Linking.openURL(`${API_BASE_URL}/list`);
    } catch (err) {
      console.error("Failed to open website:", err);
    }
  };

  // WORD ITEM
  const renderWord = ({ item, index }: { item: Word; index: number }) => (
    <View style={styles.wordCard}>
      <View style={styles.wordNumber}>
        <Text style={styles.wordNumberText}>
          {String(index + 1).padStart(2, "0")}
        </Text>
      </View>

      <View style={styles.wordContent}>
        <Text style={styles.wordIndonesia}>{item.Indonesia}</Text>

        <View style={styles.wordDivider} />

        <Text style={styles.wordRejang}>{item.Rejang}</Text>
      </View>

      <View style={styles.wordIcon}>
        <Ionicons name="leaf-outline" size={17} color={COLORS.gold} />
      </View>
    </View>
  );

  // LIST HEADER
  const ListHeader = () => (
    <View>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerEyebrow}>
          <Ionicons name="book-outline" size={15} color={COLORS.gold} />
          <Text style={styles.headerEyebrowText}>JELAJAH BAHASA</Text>
        </View>

        <Text style={styles.headerTitle}>Kosakata Rejang</Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.muted} />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari kata Indonesia atau Rejang"
          placeholderTextColor={COLORS.muted}
          style={styles.searchInput}
          returnKeyType="search"
        />

        {!!search && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={19} color={COLORS.muted} />
          </Pressable>
        )}
      </View>

      {/* SECTION TITLE */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Daftar Kosakata</Text>
          <Text style={styles.sectionSubtitle}>
            {words.length} kata telah dimuat
          </Text>
        </View>

        <View style={styles.sectionIcon}>
          <Ionicons name="library-outline" size={19} color={COLORS.maroon} />
        </View>
      </View>
      <Pressable style={styles.contributionButton} onPress={handleOpenWebsite}>
        <View style={styles.contributionIcon}>
          <Ionicons name="add" size={21} color={COLORS.maroon} />
        </View>

        <View style={styles.contributionContent}>
          <Text style={styles.contributionTitle}>Punya kosakata baru?</Text>

          <Text style={styles.contributionDescription}>
            Bantu perkaya Kamus Rejang Kito
          </Text>
        </View>
      </Pressable>
    </View>
  );

  // EMPTY STATE
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name={error ? "cloud-offline-outline" : "search-outline"}
          size={30}
          color={COLORS.maroon}
        />
      </View>

      <Text style={styles.emptyTitle}>
        {error
          ? "Gagal Memuat Kosakata"
          : search
            ? "Kata Tidak Ditemukan"
            : "Belum Ada Kosakata"}
      </Text>

      <Text style={styles.emptyDescription}>
        {error
          ? error
          : search
            ? "Coba gunakan kata kunci lainnya."
            : "Kosakata akan ditampilkan di sini."}
      </Text>

      {error && (
        <Pressable
          style={styles.retryButton}
          onPress={() => fetchWords(1, true)}
        >
          <Ionicons name="refresh" size={16} color={COLORS.white} />
          <Text style={styles.retryText}>Coba Lagi</Text>
        </Pressable>
      )}
    </View>
  );

  // FOOTER
  const ListFooter = () => {
    if (loading && words.length > 0) {
      return (
        <View style={styles.footerLoading}>
          <ActivityIndicator color={COLORS.maroon} />
          <Text style={styles.footerText}>Memuat kosakata...</Text>
        </View>
      );
    }

    if (!hasMore && words.length > 0) {
      return (
        <View style={styles.endContainer}>
          <View style={styles.endLine} />
          <Text style={styles.endText}>Kamu sudah sampai di akhir daftar.</Text>
          <View style={styles.endLine} />
        </View>
      );
    }

    if (error && words.length > 0) {
      return (
        <Pressable
          style={styles.loadMoreError}
          onPress={() => fetchWords(page + 1)}
        >
          <Text style={styles.loadMoreErrorText}>
            Gagal memuat. Ketuk untuk mencoba lagi.
          </Text>
        </Pressable>
      );
    }

    return <View style={{ height: 20 }} />;
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <StatusBar barStyle="dark-content" />

      <FlatList
        data={filteredWords}
        keyExtractor={(item) => item._id}
        renderItem={renderWord}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          loading && words.length === 0 ? (
            <View style={styles.initialLoading}>
              <ActivityIndicator size="large" color={COLORS.maroon} />
              <Text style={styles.footerText}>Memuat daftar kosakata...</Text>
            </View>
          ) : (
            <EmptyState />
          )
        }
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={search ? undefined : handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.maroon}
            colors={[COLORS.maroon]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingBottom: 15,
    flexGrow: 1,
  },

  // HEADER
  header: {
    paddingTop: 25,
    paddingBottom: 25,
    alignItems: "center",
  },

  headerEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 10,
  },

  headerEyebrowText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    color: COLORS.gold,
  },

  headerTitle: {
    fontSize: 29,
    fontWeight: "800",
    color: COLORS.maroon,
    letterSpacing: -0.8,
  },

  headerDescription: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
    maxWidth: 270,
  },

  headerDecoration: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 20,
  },

  decorationLine: {
    width: 38,
    height: 1,
    backgroundColor: COLORS.creamDark,
  },

  decorationDiamond: {
    width: 7,
    height: 7,
    backgroundColor: COLORS.gold,
    transform: [{ rotate: "45deg" }],
  },

  // SEARCH
  searchContainer: {
    minHeight: 53,
    borderRadius: 17,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.creamDark,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.brown,
    paddingVertical: 12,
  },

  // SECTION
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.maroon,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
  },

  // WORD CARD
  wordCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.creamDark,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 15,
    marginBottom: 10,
    gap: 12,
  },

  wordNumber: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: COLORS.maroon,
    alignItems: "center",
    justifyContent: "center",
  },

  wordNumberText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.white,
  },

  wordContent: {
    flex: 1,
    gap: 6,
  },

  wordIndonesia: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: "500",
  },

  wordDivider: {
    height: 1,
    width: "100%",
    backgroundColor: COLORS.creamDark,
  },

  wordRejang: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.maroon,
  },

  wordIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  // LOADING
  initialLoading: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },

  footerLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 22,
    gap: 10,
  },

  footerText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  // EMPTY
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.maroon,
  },

  emptyDescription: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 19,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.maroon,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 18,
  },

  retryText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.white,
  },

  // END
  endContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 22,
  },

  endLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.creamDark,
  },

  endText: {
    fontSize: 10,
    color: COLORS.muted,
  },

  loadMoreError: {
    paddingVertical: 18,
    alignItems: "center",
  },

  loadMoreErrorText: {
    color: COLORS.maroon,
    fontSize: 12,
    fontWeight: "600",
  },

  // CONTRIBUTION
  bottomContainer: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: "transparent",
  },

  contributionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.maroon,
    borderRadius: 17,
    marginBottom: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 11,
  },

  contributionIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
  },

  contributionContent: {
    flex: 1,
  },

  contributionTitle: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "800",
  },

  contributionDescription: {
    color: "#E9D9D0",
    fontSize: 10,
    marginTop: 3,
  },

  bottomCaption: {
    textAlign: "center",
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 10,
  },
});
