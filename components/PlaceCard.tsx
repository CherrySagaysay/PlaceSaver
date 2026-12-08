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
              Your next favorite place
            </Text>
          </View>
        )}

        <View style={styles.imageOverlay} />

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
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8EFED",
    marginTop: 2,
    shadowColor: "#183B36",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },

  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },

  imageContainer: {
    width: "100%",
    height: 205,
    backgroundColor: "#DDF3EE",
    position: "relative",
  },

  placeImage: {
    width: "100%",
    height: "100%",
  },

  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.04)",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E2F4F1",
  },

  placeholderIcon: {
    fontSize: 43,
    color: "#0D9488",
    marginBottom: 7,
  },

  placeholderText: {
    color: "#56817B",
    fontSize: 13,
    fontWeight: "600",
  },

  categoryBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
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
    paddingHorizontal: 19,
    paddingVertical: 19,
  },

  details: {
    flex: 1,
    paddingRight: 12,
  },

  placeName: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B4D",
    letterSpacing: -0.3,
    marginBottom: 9,
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  locationIcon: {
    color: "#0D9488",
    fontSize: 17,
    marginRight: 7,
  },

  addressText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: "#788797",
  },

  arrowContainer: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#E2F4F1",
    alignItems: "center",
    justifyContent: "center",
  },

  arrow: {
    fontSize: 28,
    lineHeight: 31,
    color: "#0D9488",
  },
});
