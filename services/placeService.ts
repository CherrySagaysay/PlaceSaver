
import { apiRequest } from "./api";
import { Place } from "../types/place";

type ApiPlace = {
    id: number;
    name: string;
    address: string;
    category: Place["category"];
    notes: string | null;
    image_path: string | null;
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
        image: place.image_path ?? undefined,
    };
}

export async function getPlaces(): Promise<Place[]> {
    const data: PlacesResponse = await apiRequest("/places");
    return data.places.map(mapApiPlace);
}

export async function createPlace(
    place: Omit<Place, "id" | "image">
): Promise<Place> {
    const data: PlaceResponse = await apiRequest("/places", {
        method: "POST",
        body: JSON.stringify({
            ...place,
            image_path: null,
        }),
    });

    return mapApiPlace(data.place);
}

export async function updatePlace(
    id: string,
    place: Partial<Place>
): Promise<Place> {
    const data: PlaceResponse = await apiRequest(`/places/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            ...place,
            image_path: place.image ?? null,
        }),
    });

    return mapApiPlace(data.place);
}

export async function deletePlace(id: string): Promise<void> {
    await apiRequest(`/places/${id}`, {
        method: "DELETE",
    });
}
