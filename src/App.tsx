import { useState } from 'react';
import { CityCard, type weatherProps } from './core/components/cityCard/cityCard';
import { InputCity } from './core/components/input/InputCity';
import { ErrorBoundary } from './core/components/ErrorBoundary';
import { CrushButton } from './core/components/CrushButton';

export function App() {
  const [weather, setWeather] = useState<weatherProps | null>(null);

  return (
    <main>
      <ErrorBoundary fallback={<p>Ошибка при отрисовке погоды</p>}>
        <InputCity onWeatherChange={setWeather} />
        {weather && <CityCard weather={weather} />}
        <CrushButton />
      </ErrorBoundary>{' '}
    </main>
  );
}
