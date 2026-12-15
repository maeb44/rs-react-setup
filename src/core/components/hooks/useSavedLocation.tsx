import { useCallback } from 'react';
import type { SavedLocation } from '../../../App';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'saved_locations';

export function useSavedLocations() {
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);

  const addLocation = useCallback(
    (newLocation: SavedLocation) => {
      setSavedLocations((prev) => {
        const exists = prev.some((item) => item.name === newLocation.name);
        if (exists) return prev;
        return [...prev, newLocation];
      });
    },
    [setSavedLocations],
  );

  const removeLocation = useCallback(
    (name: string) => {
      setSavedLocations((prev) => prev.filter((item) => item.name !== name));
    },
    [setSavedLocations],
  );

  const updateLocation = useCallback(
    (updatedLocation: SavedLocation) => {
      setSavedLocations((prev) =>
        prev.map((item) => (item.name === updatedLocation.name ? updatedLocation : item)),
      );
    },
    [setSavedLocations],
  );

  return {
    savedLocations,
    addLocation,
    removeLocation,
    updateLocation,
  };
}
