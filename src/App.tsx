import { useState } from 'react';
import { CityCard, type weatherProps } from './core/components/cityCard/cityCard';
import { InputCity } from './core/components/input/InputCity';
import { ErrorBoundary } from './core/components/ErrorBoundary';
import { CrushButton } from './core/components/CrushButton';
import { SavedCards } from './core/components/savedCards/savedCards';
import { useSavedLocations } from './core/components/hooks/useSavedLocation';

type Units = 'metric' | 'imperial';
type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: { temp: number; humidity: number; windSpeed: number; time: string };
  status: Status;
  error?: string;
}

export function App() {
  const [weather, setWeather] = useState<weatherProps | null>(null);

  const { savedLocations, addLocation, removeLocation, updateLocation } = useSavedLocations();
  return (
    <main>
      <ErrorBoundary fallback={<p>Ошибка при отрисовке погоды</p>}>
        <InputCity onWeatherChange={setWeather} />

        {weather && <CityCard weather={weather} setSavedLocation={addLocation} />}

        {savedLocations.length > 0 && (
          <SavedCards
            savedLocation={savedLocations}
            onRemove={removeLocation}
            onUpdate={updateLocation}
          />
        )}
        <CrushButton />
      </ErrorBoundary>
    </main>
  );
}
