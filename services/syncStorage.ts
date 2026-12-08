import AsyncStorage from "@react-native-async-storage/async-storage";
import { PlaceCategory } from "../types/place";

export type PendingOperation = {
    id: string;
    type: "create" | "update" | "delete";
    placeId: string;
    data?: {
        name: string;
        address: string;
        category: PlaceCategory;
        notes: string;
        image?: string;
        imageBase64?: string;
    };
};

const getQueueKey = (userId: string) =>
    `placesaver_sync_queue_${userId}`;

export async function getPendingOperations(
    userId: string
): Promise<PendingOperation[]> {
    try {
        const storedQueue = await AsyncStorage.getItem(
            getQueueKey(userId)
        );

        if (!storedQueue) return [];

        return JSON.parse(storedQueue) as PendingOperation[];
    } catch (error) {
        console.error("Failed to load sync queue:", error);
        return [];
    }
}

export async function savePendingOperations(
    userId: string,
    operations: PendingOperation[]
): Promise<void> {
    await AsyncStorage.setItem(
        getQueueKey(userId),
        JSON.stringify(operations)
    );
}

export async function addPendingOperation(
    userId: string,
    operation: PendingOperation
): Promise<void> {
    const operations = await getPendingOperations(userId);

    operations.push(operation);

    await savePendingOperations(userId, operations);
}

export async function clearPendingOperations(
    userId: string
): Promise<void> {
    await AsyncStorage.removeItem(getQueueKey(userId));
}
