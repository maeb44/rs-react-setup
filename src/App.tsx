import { useCallback, useState } from 'react';
import { InputCity } from './core/components/input/InputCity';
import './style.css';
import { type CountryDto } from './core/api/country/country.dbo';
import { type units as Units } from './core/api/weather/weather.dbo';
/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
interface SearchParams {
  city: CountryDto;
  units: Units;
}

export function App() {
  const [inputValue, setInputValue] = useState<SearchParams | null>(null);

  const handleParamsChange = useCallback((params: SearchParams | null) => {
    setInputValue(params);
  }, []);

  return (
    <main>
      <InputCity onParamsChange={handleParamsChange} />

      {inputValue && (
        <div>
          Город: {inputValue.city.name} | Единицы: {inputValue.units}
        </div>
      )}
    </main>
  );
}
