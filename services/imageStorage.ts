import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

type SavedImage = {
    image: string;
    imageBase64?: string;
};

export async function saveImageLocally(
    uri: string,
    imageBase64?: string
): Promise<SavedImage> {
    // Web: Preserve the Base64 data instead of a temporary Blob URL.
    if (Platform.OS === "web") {
        if (!imageBase64) {
            throw new Error("Image data is missing.");
        }

        return {
            image: imageBase64,
            imageBase64,
        };
    }

    // Native: Keep existing remote images unchanged.
    if (uri.startsWith("http")) {
        return { image: uri };
    }

    // Native: Copy the selected image into permanent app storage.
    const directory = FileSystem.documentDirectory;

    if (!directory) {
        throw new Error("App storage directory is unavailable.");
    }

    const destination =
        `${directory}placesaver-${Date.now()}.jpg`;

    await FileSystem.copyAsync({
        from: uri,
        to: destination,
    });

    return {
        image: destination,
    };
}
