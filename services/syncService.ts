import * as Network from "expo-network";
import * as PlaceService from "./placeService";
import {
    getPendingOperations,
    savePendingOperations,
} from "./syncStorage";
import {
    getLocalPlaces,
    saveLocalPlaces,
} from "./placeStorage";

let isSyncing = false;

export async function syncPendingOperations(
    userId: string
): Promise<void> {
    // Prevent multiple synchronization processes at the same time.
    if (isSyncing) return;

    isSyncing = true;

    try {
        const network = await Network.getNetworkStateAsync();

        if (
            !network.isConnected ||
            network.isInternetReachable === false
        ) {
            return;
        }

        let queue = await getPendingOperations(userId);
        let places = await getLocalPlaces(userId);

        while (queue.length > 0) {
            const operation = queue[0];

            try {
                if (operation.type === "create" && operation.data) {
                    const createdPlace = await PlaceService.createPlace({
                        ...operation.data,
                    });

                    // Replace the temporary local ID with the server ID.
                    places = places.map((place) =>
                        place.id === operation.placeId
                            ? createdPlace
                            : place
                    );

                    // Update IDs of remaining operations.
                    queue = queue.map((item) =>
                        item.placeId === operation.placeId
                            ? {
                                ...item,
                                placeId: createdPlace.id,
                            }
                            : item
                    );

                } else if (
                    operation.type === "update" &&
                    operation.data
                ) {
                    const updatedPlace = await PlaceService.updatePlace(
                        operation.placeId,
                        operation.data
                    );

                    places = places.map((place) =>
                        place.id === operation.placeId
                            ? updatedPlace
                            : place
                    );

                } else if (operation.type === "delete") {
                    await PlaceService.deletePlace(operation.placeId);

                    places = places.filter(
                        (place) => place.id !== operation.placeId
                    );
                }

                // Remove only the successfully processed operation.
                queue = queue.slice(1);

                await saveLocalPlaces(userId, places);
                await savePendingOperations(userId, queue);

            } catch (error) {
                console.error(
                    `Failed to sync operation ${operation.id}:`,
                    error
                );

                // Keep failed and remaining operations for retry.
                break;
            }
        }

    } catch (error) {
        console.error("Synchronization failed:", error);
    } finally {
        isSyncing = false;
    }
}
