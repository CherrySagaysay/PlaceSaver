import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    Image,
    Modal,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { Picker } from "@react-native-picker/picker";
import {
    ArrowLeft,
    Camera,
    MapPin,
    ImagePlus,
    X,
    CheckCircle2,
    Save,
    Tag,
    FileText,
} from "lucide-react-native";
import { CATEGORIES } from "../constants/categories";
import { useRouter } from "expo-router";
import { usePlaces } from "../context/PlaceContext";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { saveImageLocally } from "../services/imageStorage";

export default function AddPlaceScreen() {
    const router = useRouter();
    const { addPlace } = usePlaces();

    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [notes, setNotes] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [image, setImage] = useState<string | undefined>();
    const [imageBase64, setImageBase64] = useState<string | undefined>();
    const [showImage, setShowImage] = useState(false);
    const [showSaveSuccess, setShowSaveSuccess] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isPickingImage, setIsPickingImage] = useState(false);

    const pickImage = async () => {
        if (isPickingImage || isSaving) return;

        setIsPickingImage(true);

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled) {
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
            }
        } catch (error) {
            console.error("Failed to select image:", error);

            Alert.alert(
                "Image Selection Failed",
                "Unable to select or process this image. Please try again."
            );
        } finally {
            setIsPickingImage(false);
        }
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert("Missing Information", "Please enter a place name.");
            return;
        }

        if (!address.trim()) {
            Alert.alert("Missing Information", "Please enter an address.");
            return;
        }

        if (isSaving) return;

        setIsSaving(true);

        try {
            const savedImage = image
                ? await saveImageLocally(image, imageBase64)
                : undefined;

            const newPlace = {
                id: Date.now().toString(),
                name: name.trim(),
                address: address.trim(),
                category,
                notes: notes.trim(),
                image: savedImage?.image,
                imageBase64: savedImage?.imageBase64,
            };

            await addPlace(newPlace);
            setShowSaveSuccess(true);
        } catch (error) {
            console.error("Failed to save place:", error);

            Alert.alert(
                "Save Failed",
                error instanceof Error
                    ? error.message
                    : "Failed to save place. Please try again."
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Pressable
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <ArrowLeft size={20} color="#0D9488" />
                        <Text style={styles.backText}>Back</Text>
                    </Pressable>

                    <View style={styles.header}>
                        <Text style={styles.headerLabel}>YOUR COLLECTION</Text>
                        <Text style={styles.title}>Add New Place</Text>
                        <Text style={styles.subtitle}>
                            Save a place you want to remember.
                        </Text>
                    </View>

                    <View style={styles.formCard}>
                        <View style={styles.sectionHeading}>
                            <View style={styles.sectionIcon}>
                                <MapPin size={19} color="#0D9488" />
                            </View>
                            <View>
                                <Text style={styles.sectionTitle}>Place Information</Text>
                                <Text style={styles.sectionSubtitle}>
                                    Enter the details of your destination.
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.label}>Place Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter place name"
                            placeholderTextColor="#94A3B8"
                            value={name}
                            onChangeText={setName}
                            returnKeyType="next"
                        />

                        <Text style={styles.label}>Address *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter address or location"
                            placeholderTextColor="#94A3B8"
                            value={address}
                            onChangeText={setAddress}
                            returnKeyType="next"
                        />

                        <Text style={styles.label}>Category</Text>
                        <View style={styles.pickerContainer}>
                            <View style={styles.pickerIcon}>
                                <Tag size={18} color="#0D9488" />
                            </View>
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

                        <View style={styles.sectionDivider} />

                        <View style={styles.sectionHeading}>
                            <View style={styles.sectionIcon}>
                                <Camera size={19} color="#0D9488" />
                            </View>
                            <View>
                                <Text style={styles.sectionTitle}>Place Photo</Text>
                                <Text style={styles.sectionSubtitle}>
                                    Add a photo to remember this place.
                                </Text>
                            </View>
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.photoButton,
                                pressed && styles.pressed,
                                isPickingImage && styles.disabledButton,
                            ]}
                            onPress={pickImage}
                            disabled={isPickingImage || isSaving}
                        >
                            {isPickingImage ? (
                                <ActivityIndicator size="small" color="#0D9488" />
                            ) : (
                                <ImagePlus size={21} color="#0D9488" />
                            )}

                            <Text style={styles.photoButtonText}>
                                {isPickingImage
                                    ? "Processing Photo..."
                                    : image
                                        ? "Change Photo"
                                        : "Choose Photo"}
                            </Text>
                        </Pressable>

                        {image && (
                            <View style={styles.previewContainer}>
                                <Pressable onPress={() => setShowImage(true)}>
                                    <Image
                                        source={{ uri: image }}
                                        style={styles.previewImage}
                                    />
                                </Pressable>

                                <View style={styles.previewFooter}>
                                    <Text style={styles.previewText}>
                                        Photo selected
                                    </Text>

                                    <Pressable
                                        onPress={() => {
                                            setImage(undefined);
                                            setImageBase64(undefined);
                                        }}
                                        style={styles.removeImageButton}
                                    >
                                        <X size={16} color="#DC2626" />
                                        <Text style={styles.removeImageText}>Remove</Text>
                                    </Pressable>
                                </View>
                            </View>
                        )}

                        <View style={styles.sectionDivider} />

                        <View style={styles.sectionHeading}>
                            <View style={styles.sectionIcon}>
                                <FileText size={19} color="#0D9488" />
                            </View>
                            <View>
                                <Text style={styles.sectionTitle}>Additional Notes</Text>
                                <Text style={styles.sectionSubtitle}>
                                    Add useful information about this place.
                                </Text>
                            </View>
                        </View>

                        <TextInput
                            style={[styles.input, styles.notesInput]}
                            placeholder="Add some notes about this place..."
                            placeholderTextColor="#94A3B8"
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            textAlignVertical="top"
                        />
                    </View>

                    <Pressable
                        style={({ pressed }) => [
                            styles.saveButton,
                            pressed && styles.pressed,
                            isSaving && styles.disabledButton,
                        ]}
                        onPress={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <>
                                <ActivityIndicator size="small" color="#FFFFFF" />
                                <Text style={styles.saveButtonText}>
                                    Saving Place...
                                </Text>
                            </>
                        ) : (
                            <>
                                <Save size={19} color="#FFFFFF" />
                                <Text style={styles.saveButtonText}>
                                    Save Place
                                </Text>
                            </>
                        )}
                    </Pressable>

                    <Text style={styles.footerText}>
                        Your saved places are organized in your personal collection.
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Full Image Preview */}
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
                        <X size={22} color="#172B4D" />
                    </Pressable>

                    {image && (
                        <Image
                            source={{ uri: image }}
                            style={styles.fullImage}
                        />
                    )}
                </View>
            </Modal>

            {/* Save Success */}
            <Modal
                visible={showSaveSuccess}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    setShowSaveSuccess(false);
                    router.replace("/");
                }}
            >
                <View style={styles.successModalOverlay}>
                    <View style={styles.successModalCard}>
                        <View style={styles.successIconContainer}>
                            <CheckCircle2 size={43} color="#0D9488" />
                        </View>

                        <Text style={styles.successTitle}>
                            Place Saved Successfully!
                        </Text>

                        <Text style={styles.successText}>
                            Your place has been added to your collection.
                        </Text>

                        <Pressable
                            style={styles.successButton}
                            onPress={() => {
                                setShowSaveSuccess(false);
                                router.replace("/");
                            }}
                        >
                            <Text style={styles.successButtonText}>
                                View My Places
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },
    container: {
        padding: 20,
        paddingBottom: 35,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingVertical: 8,
        marginBottom: 15,
    },
    backText: {
        color: "#0D9488",
        fontSize: 14,
        fontWeight: "700",
        marginLeft: 7,
    },
    header: {
        marginBottom: 23,
    },
    headerLabel: {
        color: "#0D9488",
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1.5,
        marginBottom: 8,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#172B4D",
    },
    subtitle: {
        fontSize: 14,
        color: "#718096",
        marginTop: 7,
    },
    formCard: {
        width: "100%",
        padding: 19,
        borderRadius: 19,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E9EFF3",
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
    },
    sectionIcon: {
        width: 39,
        height: 39,
        borderRadius: 12,
        backgroundColor: "#E2F4F1",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 11,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: "800",
        color: "#172B4D",
    },
    sectionSubtitle: {
        fontSize: 11,
        color: "#94A3B8",
        marginTop: 3,
    },
    label: {
        fontSize: 13,
        fontWeight: "700",
        color: "#334155",
        marginBottom: 8,
    },
    input: {
        width: "100%",
        borderWidth: 1,
        borderColor: "#E9EFF3",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 13,
        marginBottom: 18,
        fontSize: 14,
        backgroundColor: "#F8FAFC",
        color: "#172B4D",
    },
    pickerContainer: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E9EFF3",
        borderRadius: 12,
        marginBottom: 19,
        backgroundColor: "#F8FAFC",
        overflow: "hidden",
    },
    pickerIcon: {
        paddingLeft: 13,
    },
    picker: {
        flex: 1,
        height: 52,
        color: "#334155",
    },
    sectionDivider: {
        height: 1,
        backgroundColor: "#EDF1F5",
        marginVertical: 21,
    },
    photoButton: {
        width: "100%",
        minHeight: 50,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#B8E5DE",
        backgroundColor: "#EAF7F4",
        marginBottom: 13,
    },
    photoButtonText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0D9488",
        marginLeft: 9,
    },
    previewContainer: {
        marginBottom: 5,
    },
    previewImage: {
        width: "100%",
        height: 190,
        borderRadius: 13,
    },
    previewFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 9,
    },
    previewText: {
        fontSize: 12,
        color: "#718096",
    },
    removeImageButton: {
        flexDirection: "row",
        alignItems: "center",
        padding: 5,
    },
    removeImageText: {
        color: "#DC2626",
        fontSize: 12,
        fontWeight: "700",
        marginLeft: 4,
    },
    notesInput: {
        height: 110,
        textAlignVertical: "top",
        marginBottom: 0,
    },
    saveButton: {
        width: "100%",
        minHeight: 54,
        borderRadius: 14,
        backgroundColor: "#0D9488",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20,
        gap: 9,
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "800",
    },
    pressed: {
        opacity: 0.75,
    },
    disabledButton: {
        opacity: 0.6,
    },
    footerText: {
        textAlign: "center",
        color: "#94A3B8",
        fontSize: 11,
        lineHeight: 18,
        marginTop: 15,
    },
    imageModal: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.96)",
        justifyContent: "center",
        alignItems: "center",
        padding: 15,
    },
    fullImage: {
        width: "100%",
        height: "75%",
        resizeMode: "contain",
    },
    closeButton: {
        position: "absolute",
        top: 55,
        right: 22,
        width: 43,
        height: 43,
        borderRadius: 22,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10,
    },
    successModalOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    successModalCard: {
        width: "100%",
        maxWidth: 380,
        padding: 25,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
    },
    successIconContainer: {
        width: 75,
        height: 75,
        borderRadius: 25,
        backgroundColor: "#E2F4F1",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 17,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#172B4D",
        textAlign: "center",
        marginBottom: 9,
    },
    successText: {
        fontSize: 13,
        color: "#718096",
        lineHeight: 21,
        textAlign: "center",
        marginBottom: 22,
    },
    successButton: {
        width: "100%",
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: "#0D9488",
        alignItems: "center",
    },
    successButtonText: {
        fontSize: 14,
        fontWeight: "800",
        color: "#FFFFFF",
    },
});
