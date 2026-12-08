import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  ImagePlus,
  MapPin,
  Tag,
  FileText,
  Save,
  X,
  PencilLine,
} from "lucide-react-native";

import { CATEGORIES } from "../constants/categories";
import { usePlaces } from "../context/PlaceContext";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { saveImageLocally } from "../services/imageStorage";

export default function EditPlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { places, updatePlace } = usePlaces();

  const placeId = Array.isArray(id) ? id[0] : id;
  const place = places.find((item) => item.id === placeId);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [notes, setNotes] = useState("");
  const [image, setImage] = useState<string | undefined>();
  const [imageBase64, setImageBase64] = useState<string | undefined>();

  const [showImage, setShowImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (place) {
      setName(place.name);
      setAddress(place.address);
      setCategory(place.category);
      setNotes(place.notes ?? "");
      setImage(place.image);
      setImageBase64(undefined);
    }
  }, [place?.id]);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      const optimizedImage = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 800 } }],
        {
          compress: 0.6,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        }
      );

      setImage(optimizedImage.uri);

      if (optimizedImage.base64) {
        setImageBase64(
          `data:image/jpeg;base64,${optimizedImage.base64}`
        );
      }
    } catch (error) {
      console.error("Image selection failed:", error);
      Alert.alert("Error", "Unable to select the photo. Please try again.");
    }
  };

  const handleUpdate = async () => {
    if (!place) return;

    if (!name.trim() || !address.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter both the place name and address."
      );
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      const savedImage =
        image && !image.startsWith("http")
          ? await saveImageLocally(image, imageBase64)
          : { image, imageBase64 };

      const updatedPlace = {
        ...place,
        name: name.trim(),
        address: address.trim(),
        category,
        notes: notes.trim(),
        image: savedImage.image,
        imageBase64: savedImage.imageBase64,
      };

      await updatePlace(updatedPlace);

      router.replace({
        pathname: "/details",
        params: { id: place.id },
      });
    } catch (error) {
      console.error("Failed to update place:", error);

      Alert.alert(
        "Update Failed",
        error instanceof Error
          ? error.message
          : "Failed to update place. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!place) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFoundContainer}>
          <View style={styles.notFoundIcon}>
            <MapPin size={30} color="#0D9488" />
          </View>

          <Text style={styles.notFoundTitle}>Place Not Found</Text>

          <Text style={styles.notFoundText}>
            This place may have been deleted or is no longer available.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => router.replace("/")}
          >
            <ArrowLeft size={18} color="#FFFFFF" />
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.backLink}
          onPress={() => router.replace({
            pathname: "/details",
            params: { id: place.id },
          })}
        >
          <ArrowLeft size={19} color="#0D9488" />
          <Text style={styles.backLinkText}>Back to Details</Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <PencilLine size={25} color="#0D9488" />
          </View>

          <Text style={styles.title}>Edit Place</Text>

          <Text style={styles.subtitle}>
            Update the information about your saved place.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Place Information</Text>

          <Text style={styles.label}>Place Name</Text>
          <View style={styles.inputContainer}>
            <MapPin size={19} color="#94A3B8" />
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter place name"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <Text style={styles.label}>Address</Text>
          <View style={styles.inputContainer}>
            <MapPin size={19} color="#94A3B8" />
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Enter address or location"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.pickerContainer}>
            <Tag size={19} color="#94A3B8" />
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={styles.picker}
              >
                {CATEGORIES.map((item) => (
                  <Picker.Item
                    key={item}
                    label={item}
                    value={item}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.sectionDivider} />

          <Text style={styles.sectionTitle}>Place Photo</Text>

          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              pressed && styles.pressed,
            ]}
            onPress={pickImage}
          >
            <ImagePlus size={20} color="#0D9488" />
            <Text style={styles.photoButtonText}>
              {image ? "Change Photo" : "Choose Photo"}
            </Text>
          </Pressable>

          {image ? (
            <Pressable onPress={() => setShowImage(true)}>
              <Image
                source={{ uri: image }}
                style={styles.previewImage}
              />
              <Text style={styles.previewText}>
                Tap the photo to view it
              </Text>
            </Pressable>
          ) : (
            <View style={styles.imagePlaceholder}>
              <ImagePlus size={30} color="#94A3B8" />
              <Text style={styles.placeholderText}>
                No photo selected
              </Text>
            </View>
          )}

          <View style={styles.sectionDivider} />

          <Text style={styles.sectionTitle}>Additional Notes</Text>

          <View style={[styles.inputContainer, styles.notesContainer]}>
            <FileText
              size={19}
              color="#94A3B8"
              style={styles.notesIcon}
            />
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add some notes about this place..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
            />
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            (pressed || isSaving) && styles.pressed,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleUpdate}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Save size={19} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </Pressable>

        <Pressable
          style={styles.cancelButton}
          onPress={() => router.replace({
            pathname: "/details",
            params: { id: place.id },
          })}
          disabled={isSaving}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </ScrollView>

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
            <X size={23} color="#172B4D" />
          </Pressable>

          {image && (
            <Image
              source={{ uri: image }}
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
    backgroundColor: "#F7F9FC",
  },
  container: {
    padding: 20,
    paddingBottom: 35,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  backLinkText: {
    color: "#0D9488",
    fontSize: 14,
    fontWeight: "700",
  },
  header: {
    marginBottom: 22,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#CCFBF1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
  },
  formCard: {
    width: "100%",
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EFF3",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 17,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 13,
    paddingHorizontal: 13,
    backgroundColor: "#F8FAFC",
    marginBottom: 17,
    minHeight: 52,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#172B4D",
    paddingVertical: 12,
  },
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 13,
    paddingLeft: 13,
    backgroundColor: "#F8FAFC",
    marginBottom: 17,
    gap: 10,
  },
  pickerWrapper: {
    flex: 1,
  },
  picker: {
    width: "100%",
    color: "#172B4D",
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "#E9EFF3",
    marginVertical: 20,
  },
  photoButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: "#99F6E4",
    borderRadius: 13,
    backgroundColor: "#F0FDFA",
    paddingVertical: 14,
    marginBottom: 14,
  },
  photoButtonText: {
    color: "#0D9488",
    fontSize: 14,
    fontWeight: "700",
  },
  previewImage: {
    width: "100%",
    height: 205,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
  },
  previewText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
  },
  imagePlaceholder: {
    height: 145,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    gap: 9,
  },
  placeholderText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  notesContainer: {
    alignItems: "flex-start",
    minHeight: 115,
    paddingTop: 12,
  },
  notesIcon: {
    marginTop: 2,
  },
  notesInput: {
    minHeight: 90,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#0D9488",
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 20,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.75,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    marginTop: 8,
  },
  cancelButtonText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700",
  },
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  notFoundIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#CCFBF1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  notFoundTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#172B4D",
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 22,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#0D9488",
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  imageModal: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.96)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  fullImage: {
    width: "100%",
    height: "75%",
  },
  closeButton: {
    position: "absolute",
    top: 55,
    right: 22,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
});
