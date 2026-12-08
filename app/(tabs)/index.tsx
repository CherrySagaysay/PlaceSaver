
import {
  Pressable,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  View,
  useWindowDimensions,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePlaces } from "../../context/PlaceContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import PlaceCard from "../../components/PlaceCard";

export default function HomeScreen() {
  const {
    places,
    isLoading,
    isRefreshing,
    error,
    refreshPlaces,
  } = usePlaces();

  const router = useRouter();
  const [search, setSearch] = useState("");
  const { width } = useWindowDimensions();

  const isWideScreen = width >= 700;

  const filteredPlaces = places.filter((place) => {
    const searchText = search.toLowerCase();

    return (
      place.name.toLowerCase().includes(searchText) ||
      place.address.toLowerCase().includes(searchText) ||
      place.category.toLowerCase().includes(searchText) ||
      place.notes.toLowerCase().includes(searchText)
    );
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          isWideScreen && styles.wideContent,
        ]}
        data={filteredPlaces}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void refreshPlaces().catch(() => { });
            }}
            tintColor="#0D9488"
            colors={["#0D9488"]}
            title="Refreshing your places..."
            titleColor="#64748B"
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.topHeader}>
              <View style={styles.headerTextContainer}>
                <Text style={styles.greeting}>
                  YOUR PERSONAL COLLECTION
                </Text>

                <Text style={styles.title}>
                  Every place has{"\n"}a story.
                </Text>

                <Text style={styles.subtitle}>
                  Keep your favorite destinations close
                  and your memories in one place.
                </Text>
              </View>

              <View style={styles.logoCircle}>
                <Text style={styles.logoIcon}>⌖</Text>
              </View>
            </View>

            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>

              <TextInput
                style={styles.searchInput}
                placeholder="Find your favorite places..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Text style={styles.clearText}>Clear</Text>
                </Pressable>
              )}
            </View>

            {error && (
              <View style={styles.errorBanner}>
                <View style={styles.errorMessageContainer}>
                  <Text style={styles.errorTitle}>
                    Couldn't refresh places
                  </Text>

                  <Text style={styles.errorText}>{error}</Text>
                </View>

                <Pressable
                  style={styles.retryButton}
                  onPress={() => {
                    void refreshPlaces().catch(() => { });
                  }}
                  disabled={isRefreshing}
                >
                  {isRefreshing ? (
                    <ActivityIndicator
                      size="small"
                      color="#0D9488"
                    />
                  ) : (
                    <Text style={styles.retryButtonText}>
                      Retry
                    </Text>
                  )}
                </Pressable>
              </View>
            )}

            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryLabel}>
                    YOUR COLLECTION
                  </Text>

                  <Text style={styles.summaryDescription}>
                    Little places, big memories.
                  </Text>
                </View>

                <View style={styles.summaryIcon}>
                  <Text style={styles.summaryIconText}>✦</Text>
                </View>
              </View>

              <View style={styles.summaryBottom}>
                <Text style={styles.totalText}>
                  {places.length}
                </Text>

                <View style={styles.summaryInfo}>
                  <Text style={styles.summaryFooter}>
                    {places.length === 1
                      ? "place saved"
                      : "places saved"}
                  </Text>

                  <Text style={styles.summarySmall}>
                    YOUR PERSONAL TRAVEL COLLECTION
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/add")}
              >
                <Text style={styles.actionIcon}>＋</Text>

                <Text style={styles.primaryButtonText}>
                  Add a Place
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/categories")}
              >
                <Text style={styles.actionIconSecondary}>
                  ◈
                </Text>

                <Text style={styles.secondaryButtonText}>
                  Categories
                </Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>
                  YOUR LITTLE COLLECTION
                </Text>

                <Text style={styles.sectionTitle}>
                  Your Places
                </Text>

                <Text style={styles.sectionSubtitle}>
                  {search.trim()
                    ? `${filteredPlaces.length} matching results`
                    : "All the places worth remembering"}
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {filteredPlaces.length}
                </Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <PlaceCard
            place={item}
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { id: item.id },
              })
            }
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={styles.separator} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>⌖</Text>
            </View>

            {isLoading && (
              <ActivityIndicator
                size="large"
                color="#0D9488"
                style={{ marginBottom: 12 }}
              />
            )}

            <Text style={styles.emptyTitle}>
              {isLoading
                ? "Loading your places..."
                : error && places.length === 0
                  ? "Couldn't load your places"
                  : search.trim()
                    ? "No places found"
                    : "Your story starts here"}
            </Text>

            <Text style={styles.emptyText}>
              {isLoading
                ? "Please wait while your places are being loaded."
                : error && places.length === 0
                  ? "Please check your connection and try again."
                  : search.trim()
                    ? "Try another search term or clear your search."
                    : "Start collecting the places you love. Your next favorite destination is waiting."}
            </Text>

            {!isLoading && !search.trim() && (
              <Pressable
                style={styles.emptyButton}
                onPress={() => router.push("/add")}
              >
                <Text style={styles.primaryButtonText}>
                  ＋ Save Your First Place
                </Text>
              </Pressable>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8F7",
  },

  list: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 40,
  },

  wideContent: {
    width: "100%",
    maxWidth: 850,
    alignSelf: "center",
  },

  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 27,
  },

  headerTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  greeting: {
    color: "#0D9488",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 11,
  },

  title: {
    color: "#173B36",
    fontSize: 33,
    fontWeight: "900",
    letterSpacing: -1.1,
    lineHeight: 39,
  },

  subtitle: {
    color: "#71817F",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
    maxWidth: 285,
  },

  logoCircle: {
    width: 53,
    height: 53,
    borderRadius: 19,
    backgroundColor: "#DDF2ED",
    justifyContent: "center",
    alignItems: "center",
  },

  logoIcon: {
    fontSize: 30,
    color: "#0D9488",
    fontWeight: "700",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5ECE9",
    borderRadius: 17,
    paddingHorizontal: 15,
    height: 57,
    marginBottom: 22,
    shadowColor: "#183B36",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1,
  },

  searchIcon: {
    color: "#0D9488",
    fontSize: 28,
    marginRight: 11,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#173B36",
    paddingVertical: 10,
  },

  clearText: {
    color: "#0D9488",
    fontWeight: "700",
    fontSize: 12,
    paddingLeft: 8,
  },

  summaryCard: {
    backgroundColor: "#DDF1EB",
    borderRadius: 23,
    padding: 22,
    marginBottom: 18,
    overflow: "hidden",
  },

  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  summaryLabel: {
    color: "#28776E",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.7,
  },

  summaryDescription: {
    color: "#638C84",
    fontSize: 12,
    marginTop: 6,
  },

  summaryIcon: {
    width: 45,
    height: 45,
    borderRadius: 16,
    backgroundColor: "#C6E7DE",
    alignItems: "center",
    justifyContent: "center",
  },

  summaryIconText: {
    fontSize: 24,
    color: "#0D9488",
  },

  summaryBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },

  totalText: {
    fontSize: 46,
    lineHeight: 54,
    fontWeight: "900",
    color: "#11675F",
    letterSpacing: -1.5,
  },

  summaryInfo: {
    marginLeft: 12,
  },

  summaryFooter: {
    color: "#36796F",
    fontSize: 14,
    fontWeight: "700",
  },

  summarySmall: {
    color: "#72968F",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 5,
  },

  actionRow: {
    gap: 11,
    marginBottom: 31,
  },

  primaryButton: {
    minHeight: 53,
    flexDirection: "row",
    backgroundColor: "#0D9488",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  actionIcon: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  secondaryButton: {
    minHeight: 51,
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE9E4",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  actionIconSecondary: {
    color: "#0D9488",
    fontSize: 20,
  },

  secondaryButtonText: {
    color: "#287A72",
    fontSize: 14,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.75,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  sectionEyebrow: {
    color: "#0D9488",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.7,
    marginBottom: 5,
  },

  sectionTitle: {
    color: "#173B36",
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: -0.5,
  },

  sectionSubtitle: {
    color: "#899A96",
    fontSize: 12,
    marginTop: 5,
  },

  countBadge: {
    width: 39,
    height: 39,
    borderRadius: 14,
    backgroundColor: "#DDF2ED",
    alignItems: "center",
    justifyContent: "center",
  },

  countBadgeText: {
    color: "#0D9488",
    fontSize: 14,
    fontWeight: "900",
  },

  separator: {
    height: 16,
  },

  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    paddingHorizontal: 24,
    paddingVertical: 36,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EFED",
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 21,
    backgroundColor: "#DDF2ED",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  emptyIconText: {
    color: "#0D9488",
    fontSize: 35,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#173B36",
    textAlign: "center",
  },

  emptyText: {
    color: "#899A96",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
    maxWidth: 280,
  },

  emptyButton: {
    backgroundColor: "#0D9488",
    paddingHorizontal: 21,
    paddingVertical: 15,
    borderRadius: 13,
    marginTop: 21,
  },

  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 15,
    padding: 14,
    marginBottom: 18,
  },

  errorMessageContainer: {
    flex: 1,
  },

  errorTitle: {
    color: "#991B1B",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 3,
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 18,
  },

  retryButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },

  retryButtonText: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "800",
  },
});
