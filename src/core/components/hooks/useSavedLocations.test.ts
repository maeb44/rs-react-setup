import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useSavedLocations } from './useSavedLocation';
import type { SavedLocation } from '../../../App';

const mockLondon: SavedLocation = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  weather: { temp: 15, humidity: 80, windSpeed: 10, time: '12:00' },
  status: 'success',
};

describe('useSavedLocations', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('добавляет локацию и игнорирует дубликат с тем же name', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(mockLondon);
      result.current.addLocation({ ...mockLondon, weather: { ...mockLondon.weather, temp: 99 } });
    });

    expect(result.current.savedLocations).toHaveLength(1);
    expect(result.current.savedLocations[0].weather.temp).toBe(15);
  });

  it('обновляет данные локации по name и удаляет её', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(mockLondon);
    });

    act(() => {
      result.current.updateLocation({
        ...mockLondon,
        weather: { ...mockLondon.weather, temp: 22 },
      });
    });

    expect(result.current.savedLocations[0].weather.temp).toBe(22);

    act(() => {
      result.current.removeLocation('London');
    });

    expect(result.current.savedLocations).toHaveLength(0);
  });
});
