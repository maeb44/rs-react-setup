import { useState } from 'react';
import './InputCity.css';
import type { weatherProps } from '../cityCard/cityCard';
import { UnitsSelector } from './unitsSelector/unitsSelector';
import { type units as Units } from '../../api/weather/weather.dbo';
import { useWeatherSearch } from '../hooks/useWeatherSearch';

interface InputCityProps {
  onWeatherChange: (weather: weatherProps | null) => void;
}
export function InputCity({ onWeatherChange }: InputCityProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const { submitSearch, isLoading, isCityNotFound, resetSearchStatus } =
    useWeatherSearch(onWeatherChange);

  return (
    <div className="city-input-wrapper">
      <form
        className="city-form"
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch({ city, units });
        }}
      >
        <input
          type="text"
          value={city}
          className="city-input"
          onChange={(event) => {
            const value = event.target.value;
            setCity(value);
            if (!value.trim()) resetSearchStatus();
          }}
        ></input>
        <button className="city-btn">search</button>
      </form>
      <UnitsSelector onUnitsChange={(newUnits) => setUnits(newUnits)} />
      {isLoading && <span className="city-loading">Loading weather…</span>}
      {isCityNotFound && <span className="city-empty">Таких городов не существует</span>}
    </div>
  );
}
