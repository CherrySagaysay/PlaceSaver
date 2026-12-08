
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Modal,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  MapPin,
  Tag,
  FileText,
  Pencil,
  Trash2,
  ArrowLeft,
  X,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from "lucide-react-native";
import { usePlaces } from "../context/PlaceContext";

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { places, deletePlace } = usePlaces();
  const { width } = useWindowDimensions();

  const [showImage, setShowImage] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  const placeId = Array.isArray(id) ? id[0] : id;
  const place = places.find((item) => item.id === placeId);

  const compact = width < 380;

  const confirmDelete = async () => {
    if (!place) return;

    try {
      await deletePlace(place.id);
      setShowDeleteModal(false);
      setShowDeleteSuccess(true);
    } catch (error) {
      console.error("Failed to delete place:", error);
      setShowDeleteModal(false);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete place. Please try again."
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.backLink}
          onPress={() => router.replace("/")}
        >
          <ArrowLeft size={21} color="#0D9488" strokeWidth={2.5} />
          <Text style={styles.backLinkText}>Back to Home</Text>
        </Pressable>

        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.title}>Place Details</Text>
        <Text style={styles.subtitle}>
          View the information about your saved destination.
        </Text>

        {place ? (
          <>
            <View style={styles.card}>
              {place.image ? (
                <Pressable
                  onPress={() => setShowImage(true)}
                  accessibilityLabel="View place photo"
                >
                  <Image
                    source={{ uri: place.image }}
                    style={styles.placeImage}
                    resizeMode="cover"
                  />
                  <View style={styles.imageHint}>
                    <ImageIcon size={15} color="#FFFFFF" />
                    <Text style={styles.imageHintText}>
                      Tap photo to view
                    </Text>
                  </View>
                </Pressable>
              ) : (
                <View style={styles.imagePlaceholder}>
                  <ImageIcon size={38} color="#0D9488" strokeWidth={1.8} />
                  <Text style={styles.placeholderText}>
                    No image available
                  </Text>
                </View>
              )}

              <View style={styles.placeContent}>
                <Text style={styles.placeName}>{place.name}</Text>

                <View style={styles.categoryBadge}>
                  <Tag size={15} color="#0D9488" />
                  <Text style={styles.categoryText}>
                    {place.category}
                  </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoSection}>
                  <View style={styles.infoHeading}>
                    <View style={styles.iconBox}>
                      <MapPin size={19} color="#0D9488" />
                    </View>
                    <Text style={styles.infoLabel}>Address</Text>
                  </View>
                  <Text style={styles.infoText}>{place.address}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoSection}>
                  <View style={styles.infoHeading}>
                    <View style={styles.iconBox}>
                      <FileText size={19} color="#0D9488" />
                    </View>
                    <Text style={styles.infoLabel}>
                      Additional Notes
                    </Text>
                  </View>
                  <Text style={styles.infoText}>
                    {place.notes?.trim() || "No notes added."}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.actions}>
              <Text style={styles.actionHeading}>Manage Place</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.editButton,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/edit",
                    params: { id: String(place.id) },
                  })
                }
              >
                <Pencil size={19} color="#FFFFFF" />
                <Text style={styles.editButtonText}>Edit Place</Text>
                <ChevronRight
                  size={20}
                  color="#FFFFFF"
                  style={styles.actionArrow}
                />
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.deleteButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => setShowDeleteModal(true)}
              >
                <Trash2 size={19} color="#DC4C4C" />
                <Text style={styles.deleteButtonText}>Delete Place</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.notFoundCard}>
            <View style={styles.notFoundIcon}>
              <AlertTriangle size={30} color="#D97706" />
            </View>
            <Text style={styles.notFoundTitle}>Place not found</Text>
            <Text style={styles.notFoundText}>
              This place may have been deleted or is no longer available.
            </Text>
            <Pressable
              style={styles.returnButton}
              onPress={() => router.replace("/")}
            >
              <Text style={styles.returnButtonText}>Return to Home</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footer}>
          Your saved places, all in one place.
        </Text>
      </ScrollView>

      {/* Delete Confirmation */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.deleteIconBox}>
              <Trash2 size={27} color="#DC4C4C" />
            </View>

            <Text style={styles.modalTitle}>Delete Place?</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete "{place?.name}"?
              This action cannot be undone.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.confirmButton}
                onPress={confirmDelete}
              >
                <Trash2 size={16} color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Success */}
      <Modal
        visible={showDeleteSuccess}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowDeleteSuccess(false);
          router.replace("/");
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.successIconBox}>
              <CheckCircle2 size={42} color="#0D9488" />
            </View>

            <Text style={styles.modalTitle}>Place Deleted</Text>
            <Text style={styles.modalText}>
              The place was successfully deleted from your collection.
            </Text>

            <Pressable
              style={styles.successButton}
              onPress={() => {
                setShowDeleteSuccess(false);
                router.replace("/");
              }}
            >
              <Text style={styles.successButtonText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Full-Screen Image */}
      <Modal
        visible={showImage}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImage(false)}
      >
        <View style={styles.imageModal}>
          <Pressable
            style={styles.closeButton}
            onPress={() => setShowImage(false)}
          >
            <X size={25} color="#FFFFFF" />
          </Pressable>

          {place?.image && (
            <Image
              source={{ uri: place.image }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F7FC",
  },
  container: {
    padding: 20,
    paddingBottom: 35,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    marginBottom: 27,
  },
  backLinkText: {
    color: "#0D9488",
    fontSize: 16,
    fontWeight: "700",
  },
  eyebrow: {
    color: "#0D9488",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 9,
  },
  title: {
    color: "#1E2F4D",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 7,
  },
  subtitle: {
    color: "#7A8798",
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 23,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E7EDF0",
    overflow: "hidden",
  },
  placeImage: {
    width: "100%",
    height: 235,
    backgroundColor: "#E2F5F1",
  },
  imageHint: {
    position: "absolute",
    right: 13,
    bottom: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(20, 35, 48, 0.65)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  imageHintText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  imagePlaceholder: {
    width: "100%",
    height: 205,
    backgroundColor: "#E2F5F1",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  placeholderText: {
    color: "#648A85",
    fontSize: 14,
    fontWeight: "600",
  },
  placeContent: {
    padding: 21,
  },
  placeName: {
    color: "#1E2F4D",
    fontSize: 25,
    fontWeight: "800",
    marginBottom: 13,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#E3F5F1",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 22,
  },
  categoryText: {
    color: "#0D9488",
    fontSize: 13,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF1F3",
    marginVertical: 19,
  },
  infoSection: {
    gap: 11,
  },
  infoHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E3F5F1",
    justifyContent: "center",
    alignItems: "center",
  },
  infoLabel: {
    color: "#1E2F4D",
    fontSize: 16,
    fontWeight: "700",
  },
  infoText: {
    color: "#687789",
    fontSize: 15,
    lineHeight: 24,
    paddingLeft: 48,
  },
  actions: {
    marginTop: 25,
    gap: 12,
  },
  actionHeading: {
    color: "#1E2F4D",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 3,
  },
  editButton: {
    minHeight: 58,
    backgroundColor: "#0D9488",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  actionArrow: {
    position: "absolute",
    right: 17,
  },
  deleteButton: {
    minHeight: 56,
    backgroundColor: "#FFF3F2",
    borderWidth: 1,
    borderColor: "#F5D5D2",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  deleteButtonText: {
    color: "#DC4C4C",
    fontSize: 16,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  notFoundCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E7EDF0",
  },
  notFoundIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#FFF5E5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  notFoundTitle: {
    color: "#1E2F4D",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  notFoundText: {
    color: "#7A8798",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  returnButton: {
    marginTop: 20,
    backgroundColor: "#0D9488",
    paddingHorizontal: 23,
    paddingVertical: 13,
    borderRadius: 13,
  },
  returnButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  footer: {
    color: "#9AA5B2",
    fontSize: 13,
    textAlign: "center",
    marginTop: 27,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(20, 35, 48, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    padding: 25,
    alignItems: "center",
  },
  deleteIconBox: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: "#FFF0EF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  successIconBox: {
    marginBottom: 15,
  },
  modalTitle: {
    color: "#1E2F4D",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 9,
  },
  modalText: {
    color: "#788596",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 23,
  },
  modalActions: {
    width: "100%",
    flexDirection: "row",
    gap: 11,
  },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#DCE4E8",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "700",
  },
  confirmButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: "#DC4C4C",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  successButton: {
    width: "100%",
    minHeight: 49,
    borderRadius: 14,
    backgroundColor: "#0D9488",
    justifyContent: "center",
    alignItems: "center",
  },
  successButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  imageModal: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.97)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: "100%",
    height: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 55,
    right: 22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
});
