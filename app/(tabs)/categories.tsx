
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CATEGORIES } from "../../constants/categories";
import { useState, useRef, useEffect } from "react";
import { usePlaces } from "../../context/PlaceContext";
import { useRouter } from "expo-router";

export default function CategoriesScreen() {
  const router = useRouter();
  const { places, isLoading } = usePlaces();

  const [selectedCategory, setSelectedCategory] =
    useState<string | null>(null);

  const [resultsY, setResultsY] = useState<number | null>(null);

  const scrollRef = useRef<ScrollView>(null);

  const filteredPlaces = selectedCategory
    ? places.filter((place) => place.category === selectedCategory)
    : [];

  // Automatically scroll only when the selected category has saved places.
  useEffect(() => {
    if (
      selectedCategory &&
      filteredPlaces.length > 0 &&
      !isLoading &&
      resultsY !== null
    ) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, resultsY - 15),
          animated: true,
        });
      });
    }
  }, [
    selectedCategory,
    filteredPlaces.length,
    isLoading,
    resultsY,
  ]);

  const handleCategoryPress = (category: string) => {
    setSelectedCategory((current) =>
      current === category ? null : category
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>EXPLORE YOUR COLLECTION</Text>
          <Text style={styles.title}>Find your kind of place.</Text>
          <Text style={styles.subtitle}>
            Explore your favorite destinations, one category at a time.
          </Text>
        </View>

        {/* Collection Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>YOUR CATEGORIES</Text>
              <Text style={styles.summaryDescription}>
                Every place has its own story.
              </Text>
            </View>

            <View style={styles.summaryIcon}>
              <Text style={styles.summaryIconText}>✦</Text>
            </View>
          </View>

          <View style={styles.summaryBottom}>
            <Text style={styles.summaryNumber}>
              {CATEGORIES.length}
            </Text>
            <View>
              <Text style={styles.summaryCountLabel}>
                categories
              </Text>
              <Text style={styles.summaryCaption}>
                ORGANIZE YOUR MEMORIES
              </Text>
            </View>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>BROWSE BY TYPE</Text>
              <Text style={styles.sectionTitle}>Your Categories</Text>
            </View>

            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {CATEGORIES.length}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionDescription}>
            Select a category to see your saved places.
          </Text>

          {CATEGORIES.map((category, index) => {
            const isSelected = selectedCategory === category;

            const count = places.filter(
              (place) => place.category === category
            ).length;

            return (
              <Pressable
                key={category}
                style={({ pressed }) => [
                  styles.categoryButton,
                  isSelected && styles.selectedCategoryButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => handleCategoryPress(category)}
              >
                <View
                  style={[
                    styles.categoryNumber,
                    isSelected && styles.selectedCategoryNumber,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryNumberText,
                      isSelected && styles.selectedCategoryNumberText,
                    ]}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </Text>
                </View>

                <View style={styles.categoryInfo}>
                  <Text
                    style={[
                      styles.categoryButtonText,
                      isSelected && styles.selectedCategoryText,
                    ]}
                  >
                    {category}
                  </Text>

                  <Text
                    style={[
                      styles.categoryCount,
                      isSelected && styles.selectedCategorySubtext,
                    ]}
                  >
                    {count} {count === 1 ? "place saved" : "places saved"}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.categoryArrow,
                    isSelected && styles.selectedCategoryText,
                  ]}
                >
                  {isSelected ? "✓" : "›"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Selected Category Results */}
        {selectedCategory && (
          <View
            style={styles.results}
            onLayout={(event) => {
              setResultsY(event.nativeEvent.layout.y);
            }}
          >
            <View style={styles.resultHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.resultEyebrow}>
                  YOUR COLLECTION
                </Text>
                <Text style={styles.resultTitle}>
                  {selectedCategory}
                </Text>
              </View>

              <View style={styles.resultCountBadge}>
                <Text style={styles.resultCount}>
                  {filteredPlaces.length}
                </Text>
              </View>
            </View>

            {isLoading ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>
                  Loading places...
                </Text>
                <Text style={styles.emptyText}>
                  Please wait while your collection loads.
                </Text>
              </View>
            ) : filteredPlaces.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>⌖</Text>
                <Text style={styles.emptyTitle}>
                  No places found
                </Text>
                <Text style={styles.emptyText}>
                  You haven't saved any places in this category yet.
                </Text>
              </View>
            ) : (
              filteredPlaces.map((place) => (
                <Pressable
                  key={place.id}
                  style={({ pressed }) => [
                    styles.placeItem,
                    pressed && styles.pressed,
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: "/details",
                      params: { id: String(place.id) },
                    })
                  }
                >
                  <View style={styles.placeInfo}>
                    <Text style={styles.placeName}>
                      {place.name}
                    </Text>

                    <Text
                      style={styles.placeAddress}
                      numberOfLines={2}
                    >
                      {place.address}
                    </Text>

                    <View style={styles.categoryBadge}>
                      <Text style={styles.placeCategory}>
                        {place.category}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.placeArrow}>›</Text>
                </Pressable>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8F7",
  },
  container: {
    padding: 22,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 25,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2.2,
    color: "#0D9488",
    marginBottom: 13,
  },
  title: {
    fontSize: 32,
    lineHeight: 39,
    fontWeight: "900",
    color: "#153D35",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: "#788984",
  },
  summaryCard: {
    backgroundColor: "#DDF2EC",
    borderRadius: 25,
    padding: 23,
    marginBottom: 32,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 23,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2,
    color: "#28796D",
    marginBottom: 8,
  },
  summaryDescription: {
    fontSize: 14,
    color: "#64877E",
  },
  summaryIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: "#C7E9DF",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryIconText: {
    fontSize: 30,
    color: "#0D9488",
  },
  summaryBottom: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 58,
    lineHeight: 65,
    fontWeight: "900",
    color: "#176F63",
    marginRight: 15,
  },
  summaryCountLabel: {
    fontSize: 18,
    fontWeight: "800",
    color: "#28796D",
    marginBottom: 5,
  },
  summaryCaption: {
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: "700",
    color: "#7A9A91",
  },
  section: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#0D9488",
    marginBottom: 7,
  },
  sectionTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: "#153D35",
  },
  countBadge: {
    minWidth: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#DDF2EC",
    alignItems: "center",
    justifyContent: "center",
  },
  countBadgeText: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0D9488",
  },
  sectionDescription: {
    fontSize: 13,
    color: "#82918C",
    marginBottom: 17,
  },
  categoryButton: {
    width: "100%",
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E3ECE8",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },
  selectedCategoryButton: {
    backgroundColor: "#0D9488",
    borderColor: "#0D9488",
  },
  categoryNumber: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#E5F4EF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  selectedCategoryNumber: {
    backgroundColor: "#FFFFFF",
  },
  categoryNumberText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0D9488",
  },
  selectedCategoryNumberText: {
    color: "#0D9488",
  },
  categoryInfo: {
    flex: 1,
  },
  categoryButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#24483F",
    marginBottom: 4,
  },
  selectedCategoryText: {
    color: "#FFFFFF",
  },
  categoryCount: {
    fontSize: 12,
    color: "#8A9993",
  },
  selectedCategorySubtext: {
    color: "#D5F4EC",
  },
  categoryArrow: {
    fontSize: 25,
    fontWeight: "700",
    color: "#0D9488",
    marginLeft: 10,
  },
  results: {
    marginTop: 23,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  resultEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
    color: "#0D9488",
    marginBottom: 5,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#153D35",
  },
  resultCountBadge: {
    minWidth: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#DDF2EC",
    alignItems: "center",
    justifyContent: "center",
  },
  resultCount: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0D9488",
  },
  placeItem: {
    width: "100%",
    padding: 17,
    borderWidth: 1,
    borderColor: "#E3ECE8",
    borderRadius: 18,
    marginBottom: 11,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },
  placeInfo: {
    flex: 1,
    paddingRight: 10,
  },
  placeName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#153D35",
    marginBottom: 5,
  },
  placeAddress: {
    fontSize: 13,
    lineHeight: 19,
    color: "#82918C",
    marginBottom: 11,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#E2F4EF",
  },
  placeCategory: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0D9488",
  },
  placeArrow: {
    fontSize: 26,
    color: "#0D9488",
  },
  emptyCard: {
    padding: 25,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3ECE8",
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 38,
    color: "#0D9488",
    marginBottom: 9,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#153D35",
    marginBottom: 7,
  },
  emptyText: {
    fontSize: 13,
    color: "#82918C",
    lineHeight: 20,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.75,
  },
});
