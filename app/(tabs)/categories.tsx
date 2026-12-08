
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CATEGORIES } from "../../constants/categories";
import { useState } from "react";
import { usePlaces } from "../../context/PlaceContext";
import { useRouter } from "expo-router";

export default function CategoriesScreen() {
  const router = useRouter();
  const { places, isLoading } = usePlaces();

  const [selectedCategory, setSelectedCategory] =
    useState<string | null>(null);

  const filteredPlaces = selectedCategory
    ? places.filter((place) => place.category === selectedCategory)
    : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Explore Categories</Text>
          <Text style={styles.subtitle}>
            Discover your saved places by category.
          </Text>
        </View>

        <View style={styles.categoryCard}>
          <Text style={styles.categoryTitle}>Your Categories</Text>
          <Text style={styles.categoryDescription}>
            Select a category to explore your collection.
          </Text>

          <View style={styles.categoryList}>
            {CATEGORIES.map((category) => {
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
                  onPress={() => setSelectedCategory(category)}
                >
                  <View style={styles.categoryInfo}>
                    <Text
                      style={[
                        styles.categoryButtonText,
                        isSelected && styles.selectedCategoryButtonText,
                      ]}
                    >
                      {category}
                    </Text>
                    <Text
                      style={[
                        styles.categoryCount,
                        isSelected && styles.selectedCategoryButtonText,
                      ]}
                    >
                      {count} {count === 1 ? "place" : "places"}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.categoryArrow,
                      isSelected && styles.selectedCategoryButtonText,
                    ]}
                  >
                    ›
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {selectedCategory && (
          <View style={styles.results}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>
                {selectedCategory} Places
              </Text>
              <Text style={styles.resultCount}>
                {filteredPlaces.length} found
              </Text>
            </View>

            {isLoading ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Loading places...</Text>
                <Text style={styles.emptyText}>
                  Please wait while your places are being loaded.
                </Text>
              </View>
            ) : filteredPlaces.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>⌖</Text>
                <Text style={styles.emptyTitle}>No places found</Text>
                <Text style={styles.emptyText}>
                  No places have been saved in this category yet.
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
                      params: { id: place.id },
                    })
                  }
                >
                  <View style={styles.placeInfo}>
                    <Text style={styles.placeName}>{place.name}</Text>
                    <Text style={styles.placeAddress} numberOfLines={2}>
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
    backgroundColor: "#F4F8FC",
  },
  container: {
    padding: 20,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 14,
    color: "#718096",
    lineHeight: 21,
  },
  categoryCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EFF3",
  },
  categoryTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 5,
  },
  categoryDescription: {
    fontSize: 13,
    color: "#718096",
    marginBottom: 17,
  },
  categoryList: {
    width: "100%",
  },
  categoryButton: {
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E2EDEB",
    backgroundColor: "#F7FBFA",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  selectedCategoryButton: {
    backgroundColor: "#0D9488",
    borderColor: "#0D9488",
  },
  categoryInfo: {
    flex: 1,
  },
  categoryButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 3,
  },
  categoryCount: {
    fontSize: 12,
    color: "#718096",
  },
  selectedCategoryButtonText: {
    color: "#FFFFFF",
  },
  categoryArrow: {
    fontSize: 25,
    color: "#0D9488",
  },
  results: {
    marginTop: 25,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B4D",
    flex: 1,
  },
  resultCount: {
    fontSize: 12,
    color: "#0D9488",
    fontWeight: "700",
  },
  placeItem: {
    width: "100%",
    padding: 16,
    borderWidth: 1,
    borderColor: "#E9EFF3",
    borderRadius: 16,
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
    color: "#172B4D",
    marginBottom: 5,
  },
  placeAddress: {
    fontSize: 13,
    lineHeight: 19,
    color: "#718096",
    marginBottom: 10,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#E2F4F1",
  },
  placeCategory: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0D9488",
  },
  placeArrow: {
    fontSize: 26,
    color: "#0D9488",
  },
  emptyCard: {
    padding: 22,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EFF3",
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 35,
    color: "#0D9488",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    color: "#718096",
    lineHeight: 20,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.8,
  },
});
