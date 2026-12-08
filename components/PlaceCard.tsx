import {
  Pressable,
  Text,
  StyleSheet,
  Image,
  View,
} from "react-native";
import { Place } from "../types/place";

type PlaceCardProps = {
  place: Place;
  onPress: () => void;
};

export default function PlaceCard({
  place,
  onPress,
}: PlaceCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${place.name}`}
    >
      <View style={styles.imageContainer}>
        {place.image ? (
          <Image
            source={{ uri: place.image }}
            style={styles.placeImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderIcon}>⌖</Text>
            <Text style={styles.placeholderText}>
              No image available
            </Text>
          </View>
        )}

        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>
            {place.category}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.details}>
          <Text style={styles.placeName} numberOfLines={1}>
            {place.name}
          </Text>

          <View style={styles.addressRow}>
            <Text style={styles.locationIcon}>⌖</Text>
            <Text style={styles.addressText} numberOfLines={2}>
              {place.address}
            </Text>
          </View>
        </View>

        <View style={styles.arrowContainer}>
          <Text style={styles.arrow}>›</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E9EFF3",
    overflow: "hidden",
    marginTop: 2,
  },

  pressed: {
    opacity: 0.85,
  },

  imageContainer: {
    width: "100%",
    height: 185,
    backgroundColor: "#E2F4F1",
    position: "relative",
  },

  placeImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E2F4F1",
  },

  placeholderIcon: {
    fontSize: 42,
    color: "#0D9488",
    marginBottom: 5,
  },

  placeholderText: {
    color: "#56817B",
    fontSize: 12,
    fontWeight: "600",
  },

  categoryBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  categoryText: {
    color: "#0D9488",
    fontSize: 12,
    fontWeight: "800",
  },

  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },

  details: {
    flex: 1,
    paddingRight: 10,
  },

  placeName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 7,
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  locationIcon: {
    color: "#0D9488",
    fontSize: 17,
    marginRight: 6,
  },

  addressText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: "#718096",
  },

  arrowContainer: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#E2F4F1",
    alignItems: "center",
    justifyContent: "center",
  },

  arrow: {
    fontSize: 25,
    lineHeight: 29,
    color: "#0D9488",
  },
});
