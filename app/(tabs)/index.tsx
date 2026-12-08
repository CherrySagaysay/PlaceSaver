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
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void refreshPlaces().catch(() => {});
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
              <View>
                <Text style={styles.greeting}>YOUR PERSONAL COLLECTION</Text>
                <Text style={styles.title}>Discover your places.</Text>
                <Text style={styles.subtitle}>
                  Keep the places that matter to you, all in one place.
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
                placeholder="Search places, addresses, categories..."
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
                  <Text style={styles.errorTitle}>Couldn't refresh places</Text>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
            
                <Pressable
                  style={styles.retryButton}
                  onPress={() => {
                    void refreshPlaces().catch(() => {});
                  }}
                  disabled={isRefreshing}
                >
                  {isRefreshing ? (
                    <ActivityIndicator size="small" color="#0D9488" />
                  ) : (
                    <Text style={styles.retryButtonText}>Retry</Text>
                  )}
                </Pressable>
              </View>
            )}

            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryLabel}>SAVED PLACES</Text>
                  <Text style={styles.summaryDescription}>
                    Your personal collection
                  </Text>
                </View>

                <View style={styles.summaryIcon}>
                  <Text style={styles.summaryIconText}>✦</Text>
                </View>
              </View>

              <View style={styles.summaryBottom}>
                <Text style={styles.totalText}>{places.length}</Text>
                <Text style={styles.summaryFooter}>
                  {places.length === 1 ? "place saved" : "places saved"}
                </Text>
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
                <Text style={styles.primaryButtonText}>＋ Add a Place</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/categories")}
              >
                <Text style={styles.secondaryButtonText}>
                  Browse Categories
                </Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Your Places</Text>
                <Text style={styles.sectionSubtitle}>
                  {search.trim()
                    ? `${filteredPlaces.length} matching results`
                    : "All your saved destinations"}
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
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
                    : "Your collection starts here"}
            </Text>

            <Text style={styles.emptyText}>
              {isLoading
                ? "Please wait while your places are being loaded."
                : error && places.length === 0
                  ? "Please check your connection and try again."
                  : search.trim()
                    ? "Try another search term or clear your search."
                    : "Save your favorite destinations and keep your memories organized."}
            </Text>

            {!isLoading && !search.trim() && (
              <Pressable
                style={styles.emptyButton}
                onPress={() => router.push("/add")}
              >
                <Text style={styles.primaryButtonText}>＋ Save Your First Place</Text>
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
    backgroundColor: "#F7F9FC",
  },
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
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
    marginBottom: 24,
  },
  greeting: {
    color: "#0D9488",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    color: "#172B4D",
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: "#718096",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    maxWidth: 290,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#DDF5F1",
    justifyContent: "center",
    alignItems: "center",
  },
  logoIcon: {
    fontSize: 29,
    color: "#0D9488",
    fontWeight: "700",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7EDF3",
    borderRadius: 15,
    paddingHorizontal: 14,
    height: 54,
    marginBottom: 20,
  },
  searchIcon: {
    color: "#0D9488",
    fontSize: 27,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#172B4D",
    paddingVertical: 10,
  },
  clearText: {
    color: "#0D9488",
    fontWeight: "700",
    fontSize: 12,
    paddingLeft: 8,
  },
  summaryCard: {
    backgroundColor: "#E2F4F1",
    borderRadius: 20,
    padding: 21,
    marginBottom: 18,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    color: "#287A72",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  summaryDescription: {
    color: "#668B86",
    fontSize: 12,
    marginTop: 5,
  },
  summaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#C6EAE4",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryIconText: {
    fontSize: 23,
    color: "#0D9488",
  },
  summaryBottom: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 12,
  },
  totalText: {
    fontSize: 39,
    fontWeight: "800",
    color: "#11675F",
  },
  summaryFooter: {
    color: "#56817B",
    fontSize: 13,
    marginLeft: 9,
  },
  actionRow: {
    gap: 10,
    marginBottom: 29,
  },
  primaryButton: {
    minHeight: 51,
    backgroundColor: "#0D9488",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 49,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE7EB",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#287A72",
    fontSize: 14,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#172B4D",
    fontSize: 21,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: "#8996A8",
    fontSize: 12,
    marginTop: 4,
  },
  separator: {
    height: 13,
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingVertical: 35,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EDF1F5",
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: "#E2F4F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  emptyIconText: {
    color: "#0D9488",
    fontSize: 35,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#172B4D",
    textAlign: "center",
  },
  emptyText: {
    color: "#8996A8",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 280,
  },
  emptyButton: {
    backgroundColor: "#0D9488",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
  },

  errorBanner: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  backgroundColor: "#FEF2F2",
  borderWidth: 1,
  borderColor: "#FECACA",
  borderRadius: 14,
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
