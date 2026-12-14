import { useState } from 'react';
import { CityCard, type weatherProps } from './core/components/cityCard/cityCard';
import { InputCity } from './core/components/input/InputCity';

export function App() {
  const [weather, setWeather] = useState<weatherProps | null>(null);

  return (
    <main>
      <InputCity onWeatherChange={setWeather} />
      {weather && <CityCard weather={weather} />}
    </main>
  );
}
