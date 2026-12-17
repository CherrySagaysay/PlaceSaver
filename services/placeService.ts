import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { apiRequest, API_URL } from "./api";
import { getToken } from "./tokenStorage";
import { Place } from "../types/place";

type ApiPlace = {
    id: number;
    name: string;
    address: string;
    category: Place["category"];
    notes: string | null;
    image_path: string | null;
    image_url: string | null;
};

type PlacesResponse = {
    message: string;
    places: ApiPlace[];
};

type PlaceResponse = {
    message: string;
    place: ApiPlace;
};

function mapApiPlace(place: ApiPlace): Place {
    return {
        id: String(place.id),
        name: place.name,
        address: place.address,
        category: place.category,
        notes: place.notes ?? "",
        image: place.image_url ?? undefined,
    };
}

async function uploadAndroidPlace(
    place: Omit<Place, "id">
): Promise<Place> {
    const token = await getToken();

    if (!token) {
        throw new Error("You are not authenticated. Please log in again.");
    }

    if (!place.image || !API_URL) {
        throw new Error("Image or API URL is missing.");
    }

    const result = await FileSystem.uploadAsync(
        `${API_URL}/places`,
        place.image,
        {
            httpMethod: "POST",
            uploadType: FileSystem.FileSystemUploadType.MULTIPART,
            fieldName: "image",
            mimeType: "image/jpeg",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            parameters: {
                name: place.name,
                address: place.address,
                category: place.category,
                notes: place.notes ?? "",
            },
        }
    );

    let data: PlaceResponse;

    try {
        data = JSON.parse(result.body);
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (result.status < 200 || result.status >= 300) {
        throw new Error(data.message || "Failed to upload place.");
    }

    return mapApiPlace(data.place);
}

function appendPlaceFields(
    formData: FormData,
    place: Partial<Place>
) {
    if (place.name !== undefined) {
        formData.append("name", place.name);
    }

    if (place.address !== undefined) {
        formData.append("address", place.address);
    }

    if (place.category !== undefined) {
        formData.append("category", place.category);
    }

    if (place.notes !== undefined) {
        formData.append("notes", place.notes ?? "");
    }
}

function appendImage(
    formData: FormData,
    image?: string,
    imageBase64?: string
) {
    if (Platform.OS === "web") {
        if (!imageBase64) return;

        const match = imageBase64.match(
            /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/
        );

        if (!match) {
            throw new Error("Invalid image format. Please select the photo again.");
        }

        const mimeType = match[1] === "jpg" ? "jpeg" : match[1];
        const extension = mimeType === "jpeg" ? "jpg" : mimeType;

        const binary = atob(match[2]);
        const bytes = Uint8Array.from(
            binary,
            (character) => character.charCodeAt(0)
        );

        const blob = new Blob([bytes], {
            type: `image/${mimeType}`,
        });

        formData.append("image", blob, `place.${extension}`);
        return;
    }

    if (image && !image.startsWith("http")) {
        formData.append(
            "image",
            {
                uri: image,
                name: "place.jpg",
                type: "image/jpeg",
            } as unknown as Blob
        );
    }
}

export async function getPlaces(): Promise<Place[]> {
    const data: PlacesResponse = await apiRequest("/places");
    return data.places.map(mapApiPlace);
}

export async function createPlace(
    place: Omit<Place, "id">
): Promise<Place> {
    // Android: upload the image only when an image is available.
    if (
        Platform.OS === "android" &&
        place.image &&
        !place.image.startsWith("http")
    ) {
        return uploadAndroidPlace(place);
    }

    // Android: create a place without an image.
    if (Platform.OS === "android") {
        const data: PlaceResponse = await apiRequest("/places", {
            method: "POST",
            body: JSON.stringify({
                name: place.name,
                address: place.address,
                category: place.category,
                notes: place.notes ?? "",
            }),
        });

        return mapApiPlace(data.place);
    }

    // Web: use multipart FormData.
    const formData = new FormData();

    appendPlaceFields(formData, place);
    appendImage(formData, place.image, place.imageBase64);

    const data: PlaceResponse = await apiRequest("/places", {
        method: "POST",
        body: formData,
    });

    return mapApiPlace(data.place);
}

export async function updatePlace(
    id: string,
    place: Partial<Place>
): Promise<Place> {
    if (
        Platform.OS === "android" &&
        place.image &&
        !place.image.startsWith("http")
    ) {
        const token = await getToken();

        if (!token || !API_URL) {
            throw new Error("Authentication or API URL is missing.");
        }

        const result = await FileSystem.uploadAsync(
            `${API_URL}/places/${id}`,
            place.image,
            {
                httpMethod: "POST",
                uploadType: FileSystem.FileSystemUploadType.MULTIPART,
                fieldName: "image",
                mimeType: "image/jpeg",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                parameters: {
                    _method: "PUT",
                    ...(place.name !== undefined && { name: place.name }),
                    ...(place.address !== undefined && { address: place.address }),
                    ...(place.category !== undefined && { category: place.category }),
                    ...(place.notes !== undefined && { notes: place.notes ?? "", }),
                },
            }
        );

        if (result.status < 200 || result.status >= 300) {
            throw new Error("Failed to update place.");
        }

        const data: PlaceResponse = JSON.parse(result.body);
        return mapApiPlace(data.place);
    }

    if (Platform.OS === "android") {
        const data: PlaceResponse = await apiRequest(`/places/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                name: place.name,
                address: place.address,
                category: place.category,
                notes: place.notes ?? "",
            }),
        });

        return mapApiPlace(data.place);
    }

    const formData = new FormData();

    appendPlaceFields(formData, place);
    appendImage(formData, place.image, place.imageBase64);
    formData.append("_method", "PUT");

    const data: PlaceResponse = await apiRequest(`/places/${id}`, {
        method: "POST",
        body: formData,
    });

    return mapApiPlace(data.place);
}

export async function deletePlace(id: string): Promise<void> {
    await apiRequest(`/places/${id}`, {
        method: "DELETE",
    });
}
