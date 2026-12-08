
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import { Place } from "../types/place";
import { useAuth } from "./AuthContext";
import * as PlaceService from "../services/placeService";

type PlaceContextType = {
  places: Place[];
  isLoading: boolean;
  addPlace: (place: Place) => Promise<Place>;
  updatePlace: (updatedPlace: Place) => Promise<Place>;
  deletePlace: (id: string) => Promise<void>;
};

const PlaceContext = createContext<PlaceContextType | undefined>(undefined);

export function PlaceProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch places whenever the authenticated user changes.
  useEffect(() => {
    let isActive = true;

    const loadPlaces = async () => {
      if (authLoading) return;

      if (!isAuthenticated || !user) {
        setPlaces([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const fetchedPlaces = await PlaceService.getPlaces();

        if (isActive) {
          setPlaces(fetchedPlaces);
        }
      } catch (error) {
        console.error("Failed to load places:", error);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadPlaces();

    return () => {
      isActive = false;
    };
  }, [user?.id, isAuthenticated, authLoading]);

  // Create a new place through Laravel.
  const addPlace = async (place: Place): Promise<Place> => {
    const { id, image, ...placeData } = place;

    const newPlace = await PlaceService.createPlace(placeData);

    setPlaces((currentPlaces) => [...currentPlaces, newPlace]);

    return newPlace;
  };

  // Update an existing place through Laravel.
  const updatePlace = async (
    updatedPlace: Place
  ): Promise<Place> => {
    const savedPlace = await PlaceService.updatePlace(
      updatedPlace.id,
      updatedPlace
    );

    setPlaces((currentPlaces) =>
      currentPlaces.map((place) =>
        place.id === savedPlace.id ? savedPlace : place
      )
    );

    return savedPlace;
  };

  // Delete a place through Laravel.
  const deletePlace = async (id: string): Promise<void> => {
    await PlaceService.deletePlace(id);

    setPlaces((currentPlaces) =>
      currentPlaces.filter((place) => place.id !== id)
    );
  };

  return (
    <PlaceContext.Provider
      value={{
        places,
        isLoading,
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
