import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";

import { Place } from "../types/place";
import { useAuth } from "./AuthContext";
import * as PlaceService from "../services/placeService";
import {
  getLocalPlaces,
  saveLocalPlaces,
} from "../services/placeStorage";
import {
  addPendingOperation,
  getPendingOperations,
} from "../services/syncStorage";
import { syncPendingOperations } from "../services/syncService";
import * as Network from "expo-network";
import { createReverbConnection } from "../services/reverb";

type PlaceContextType = {
  places: Place[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refreshPlaces: () => Promise<void>;
  addPlace: (place: Place) => Promise<Place>;
  updatePlace: (updatedPlace: Place) => Promise<Place>;
  deletePlace: (id: string) => Promise<void>;
};

const PlaceContext = createContext<PlaceContextType | undefined>(undefined);

export function PlaceProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = user ? String(user.id) : null;
  const syncLock = useRef(false);

  // Save the latest places to local storage.
  const updateLocalPlaces = async (updatedPlaces: Place[]) => {
    if (!userId) return;

    setPlaces(updatedPlaces);
    await saveLocalPlaces(userId, updatedPlaces);
  };

  const synchronizeAndRefresh = async () => {
    if (!userId || syncLock.current) return;

    syncLock.current = true;

    try {
      await syncPendingOperations(userId);

      // Reload local data after sync, including permanent Laravel IDs.
      const latestLocalPlaces = await getLocalPlaces(userId);
      setPlaces(latestLocalPlaces);

      const pending = await getPendingOperations(userId);

      // Refresh from Laravel only when all pending operations are complete.
      if (pending.length === 0) {
        const fetchedPlaces = await PlaceService.getPlaces();

        await saveLocalPlaces(userId, fetchedPlaces);
        setPlaces(fetchedPlaces);
      }
    } catch (error) {
      console.error("Failed to synchronize and refresh places:", error);
      throw error;
    } finally {
      syncLock.current = false;
    }
  };

  const refreshPlaces = async () => {
    if (!userId) return;

    if (syncLock.current) {
      return;
    }

    setIsRefreshing(true);
    setError(null);

    try {
      await synchronizeAndRefresh();

      const pending = await getPendingOperations(userId);

      if (pending.length === 0) {
        const fetchedPlaces = await PlaceService.getPlaces();

        await saveLocalPlaces(userId, fetchedPlaces);
        setPlaces(fetchedPlaces);
      } else {
        const latestLocalPlaces = await getLocalPlaces(userId);
        setPlaces(latestLocalPlaces);
      }
    } catch (err) {
      console.error("Failed to refresh places:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh places. Please try again."
      );

      throw err;
    } finally {
      setIsRefreshing(false);
    }
  };

  // Load local places first, then synchronize pending changes.
  useEffect(() => {
    let isActive = true;

    const loadPlaces = async () => {
      if (authLoading) return;

      if (!isAuthenticated || !userId) {
        setPlaces([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const localPlaces = await getLocalPlaces(userId);

        if (isActive) {
          setPlaces(localPlaces);
        }

        // Process pending operations before fetching server records.
        await syncPendingOperations(userId);

        const pending = await getPendingOperations(userId);

        // Only refresh from Laravel if there are no pending changes.
        if (pending.length === 0) {
          const fetchedPlaces = await PlaceService.getPlaces();

          if (isActive) {
            setPlaces(fetchedPlaces);
            await saveLocalPlaces(userId, fetchedPlaces);
          }
        } else {
          const latestLocalPlaces = await getLocalPlaces(userId);

          if (isActive) {
            setPlaces(latestLocalPlaces);
          }
        }
      }
      catch (err) {
        console.error("Failed to load places:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your places. Please try again."
        );
      }
      finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadPlaces();

    return () => {
      isActive = false;
    };
  }, [userId, isAuthenticated, authLoading]);

  // Monitor internet connection and synchronize pending changes.
  useEffect(() => {
    if (!userId || !isAuthenticated) return;

    let isActive = true;

    const synchronize = async () => {
      await synchronizeAndRefresh();
    };

    const subscription = Network.addNetworkStateListener((state) => {
      if (
        state.isConnected &&
        state.isInternetReachable !== false
      ) {
        synchronize();
      }
    });

    // Also check connection when the listener is first mounted.
    synchronize();

    return () => {
      isActive = false;
      subscription.remove();
    };
  }, [userId, isAuthenticated]);

  // Listen for real-time place changes through Laravel Reverb.
  useEffect(() => {
    if (!userId || !isAuthenticated || authLoading) return;

    let isActive = true;
    let echo: Awaited<ReturnType<typeof createReverbConnection>> | null = null;

    const connectToReverb = async () => {
      try {
        echo = await createReverbConnection();

        if (!isActive) {
          echo.disconnect();
          return;
        }

        echo.private(`users.${userId}.places`)
          .listen(".place.changed", async (event: {
            action: string;
            placeId: number;
            place: Record<string, unknown> | null;
          }) => {
            console.log("Real-time place event:", event.action, event.placeId);

            try {
              const pending = await getPendingOperations(userId);

              // Do not overwrite local changes waiting to sync.
              if (pending.length > 0 || !isActive) return;

              const fetchedPlaces = await PlaceService.getPlaces();

              if (isActive) {
                await saveLocalPlaces(userId, fetchedPlaces);
                setPlaces(fetchedPlaces);
              }
            } catch (error) {
              console.error("Failed to refresh places after Reverb event:", error);
            }
          });

        console.log("Connected to PlaceSaver Reverb channel.");
      } catch (error) {
        console.error("Reverb connection failed:", error);
      }
    };

    connectToReverb();

    return () => {
      isActive = false;

      if (echo) {
        echo.leave(`users.${userId}.places`);
        echo.disconnect();
      }
    };
  }, [userId, isAuthenticated, authLoading]);

  // Create a place locally and queue it for synchronization.
  const addPlace = async (place: Place): Promise<Place> => {
    if (!userId) {
      throw new Error("Please log in before adding a place.");
    }

    const temporaryPlace: Place = {
      ...place,
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };

    const updatedPlaces = [...places, temporaryPlace];

    await updateLocalPlaces(updatedPlaces);

    await addPendingOperation(userId, {
      id: `create-${temporaryPlace.id}`,
      type: "create",
      placeId: temporaryPlace.id,
      data: {
        name: temporaryPlace.name,
        address: temporaryPlace.address,
        category: temporaryPlace.category,
        notes: temporaryPlace.notes,
        image: temporaryPlace.image,
        imageBase64: temporaryPlace.imageBase64,
      },
    });

    // Try immediately if internet is available.
    void synchronizeAndRefresh();

    return temporaryPlace;
  };

  // Update a place locally and queue the change.
  const updatePlace = async (
    updatedPlace: Place
  ): Promise<Place> => {
    if (!userId) {
      throw new Error("Please log in before updating a place.");
    }

    const updatedPlaces = places.map((place) =>
      place.id === updatedPlace.id ? updatedPlace : place
    );

    await updateLocalPlaces(updatedPlaces);

    await addPendingOperation(userId, {
      id: `update-${updatedPlace.id}-${Date.now()}`,
      type: "update",
      placeId: updatedPlace.id,
      data: {
        name: updatedPlace.name,
        address: updatedPlace.address,
        category: updatedPlace.category,
        notes: updatedPlace.notes,
        image: updatedPlace.image,
        imageBase64: updatedPlace.imageBase64,
      },
    });

    void synchronizeAndRefresh();

    return updatedPlace;
  };

  // Delete a place locally and queue the deletion.
  const deletePlace = async (id: string): Promise<void> => {
    if (!userId) {
      throw new Error("Please log in before deleting a place.");
    }

    const updatedPlaces = places.filter(
      (place) => place.id !== id
    );

    await updateLocalPlaces(updatedPlaces);

    await addPendingOperation(userId, {
      id: `delete-${id}-${Date.now()}`,
      type: "delete",
      placeId: id,
    });

    void synchronizeAndRefresh();
  };

  return (
    <PlaceContext.Provider
      value={{
        places,
        isLoading,
        isRefreshing,
        error,
        refreshPlaces,
        addPlace,
        updatePlace,
        deletePlace,
      }}
    >
      {children}
    </PlaceContext.Provider>
  );
}

export function usePlaces() {
  const context = useContext(PlaceContext);

  if (!context) {
    throw new Error("usePlaces must be used inside PlaceProvider");
  }

  return context;
}
