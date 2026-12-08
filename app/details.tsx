
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Modal,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePlaces } from "../context/PlaceContext";

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { places, deletePlace } = usePlaces();

  const [showImage, setShowImage] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const place = places.find((item) => String(item.id) === String(id));

  const confirmDelete = async () => {
    if (!place || isDeleting) return;

    try {
      setIsDeleting(true);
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
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
          <Text style={styles.title}>Place Details</Text>
          <Text style={styles.subtitle}>
            Everything about this saved place in one view.
          </Text>
        </View>

        {place && !showDeleteSuccess ? (
          <>
            <View style={styles.card}>
              {place.image ? (
                <Pressable
                  onPress={() => setShowImage(true)}
                  style={styles.imageContainer}
                >
                  <Image
                    source={{ uri: place.image }}
                    style={styles.placeImage}
                  />
                  <View style={styles.imageOverlay}>
                    <Text style={styles.imageOverlayText}>
                      View full photo
                    </Text>
                  </View>
                </Pressable>
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderIcon}>📍</Text>
                  <Text style={styles.placeholderText}>
                    No photo available
                  </Text>
                </View>
              )}

              <View style={styles.placeContent}>
                <View style={styles.nameRow}>
                  <View style={styles.nameContainer}>
                    <Text style={styles.name}>{place.name}</Text>
                    <Text style={styles.locationLabel}>
                      SAVED PLACE
                    </Text>
                  </View>

                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>
                      {place.category}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoSection}>
                  <View style={styles.infoIcon}>
                    <Text>📍</Text>
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>ADDRESS</Text>
                    <Text style={styles.infoText}>
                      {place.address || "No address provided."}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoSection}>
                  <View style={styles.infoIcon}>
                    <Text>🏷️</Text>
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>CATEGORY</Text>
                    <Text style={styles.infoText}>
                      {place.category}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoSection}>
                  <View style={styles.infoIcon}>
                    <Text>📝</Text>
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>PERSONAL NOTES</Text>
                    <Text style={styles.infoText}>
                      {place.notes || "No notes added for this place."}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.actionsSection}>
              <Text style={styles.actionsTitle}>Manage Place</Text>
              <Text style={styles.actionsSubtitle}>
                Update your saved information or remove this place.
              </Text>

              <Pressable
                style={styles.editButton}
                onPress={() =>
                  router.push({
                    pathname: "/edit",
                    params: { id: String(id) },
                  })
                }
              >
                <Text style={styles.editButtonText}>Edit Place</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={() => setShowDeleteModal(true)}
              >
                <Text style={styles.deleteButtonText}>Delete Place</Text>
              </Pressable>

              <Pressable
                style={styles.backButton}
                onPress={() => router.replace("/")}
              >
                <Text style={styles.backButtonText}>Back to Home</Text>
              </Pressable>
            </View>
          </>
        ) : !showDeleteSuccess ? (
          <View style={styles.notFoundCard}>
            <Text style={styles.notFoundIcon}>📍</Text>
            <Text style={styles.notFoundTitle}>Place not found</Text>
            <Text style={styles.notFoundText}>
              This place may have been deleted or is no longer available.
            </Text>
            <Pressable
              style={styles.editButton}
              onPress={() => router.replace("/")}
            >
              <Text style={styles.editButtonText}>Back to Home</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Delete Confirmation Modal */}
        <Modal
          visible={showDeleteModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDeleteModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalIconContainer}>
                <Text style={styles.modalIcon}>!</Text>
              </View>

              <Text style={styles.modalTitle}>Delete Place?</Text>
              <Text style={styles.modalText}>
                Are you sure you want to delete "{place?.name}"? This action
                cannot be undone.
              </Text>

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={styles.confirmDeleteButton}
                  onPress={confirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.confirmDeleteText}>Delete</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Delete Success Modal */}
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
              <View style={styles.successIconContainer}>
                <Text style={styles.successIcon}>✓</Text>
              </View>

              <Text style={styles.modalTitle}>Place Deleted</Text>
              <Text style={styles.modalText}>
                The place was successfully removed from your collection.
              </Text>

              <Pressable
                style={styles.successButton}
                onPress={() => {
                  setShowDeleteSuccess(false);
                  router.replace("/");
                }}
              >
                <Text style={styles.successButtonText}>Back to Home</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Full Image Modal */}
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
              <Text style={styles.closeButtonText}>×</Text>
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
    padding: 20,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: "#0D9488",
    marginBottom: 7,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5EEEB",
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
  },
  placeImage: {
    width: "100%",
    height: 230,
    backgroundColor: "#E2E8F0",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  imageOverlayText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  imagePlaceholder: {
    height: 190,
    backgroundColor: "#E8F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    fontSize: 38,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 13,
    color: "#64748B",
  },
  placeContent: {
    padding: 18,
  },
  nameRow: {
    gap: 12,
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontSize: 23,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 5,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: "#94A3B8",
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E0F2EF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0D9488",
  },
  divider: {
    height: 1,
    backgroundColor: "#E9EFED",
    marginVertical: 20,
  },
  infoSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
    gap: 12,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E8F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: {
    flex: 1,
    paddingTop: 2,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#94A3B8",
    marginBottom: 5,
  },
  infoText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#334155",
  },
  actionsSection: {
    marginTop: 24,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 5,
  },
  actionsSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64748B",
    marginBottom: 16,
  },
  editButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 13,
    backgroundColor: "#0D9488",
    alignItems: "center",
    marginBottom: 10,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  deleteButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FFF7F7",
    alignItems: "center",
    marginBottom: 10,
  },
  deleteButtonText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "700",
  },
  backButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#D5E3DF",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  backButtonText: {
    color: "#475569",
    fontSize: 15,
    fontWeight: "700",
  },
  notFoundCard: {
    padding: 25,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5EEEB",
    alignItems: "center",
  },
  notFoundIcon: {
    fontSize: 38,
    marginBottom: 12,
  },
  notFoundTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 7,
  },
  notFoundText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  modalIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalIcon: {
    fontSize: 27,
    fontWeight: "800",
    color: "#DC2626",
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 8,
    textAlign: "center",
  },
  modalText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 22,
  },
  modalActions: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D5E3DF",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  confirmDeleteButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },
  confirmDeleteText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  successIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E0F2EF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  successIcon: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0D9488",
  },
  successButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#0D9488",
    alignItems: "center",
  },
  successButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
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
    top: 50,
    right: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 27,
    color: "#1E293B",
    lineHeight: 30,
  },
});
