import { useEffect, useState, type ChangeEvent } from 'react';
import './InputCity.css';
import { fetchCountries } from '../../api/country/fetchCounties';
import { getCountryByRaw } from '../../api/country/getCountryByRaw';
import { fetchWeather } from '../../api/weather/fetchWeather';
import { getWeatherbyRaw } from '../../api/weather/getWeatherByRaw';
import type { weatherProps } from '../cityCard/cityCard';
import { UnitsSelector } from './unitsSelector/unitsSelector';
import { type units as Units } from '../../api/weather/weather.dbo';

interface InputCityProps {
  onWeatherChange: (weather: weatherProps | null) => void;
}

export function InputCity({ onWeatherChange }: InputCityProps) {
  const [city, setCity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResult, setIsResult] = useState(false);
  const [units, setUnits] = useState<Units>('metric');

  useEffect(() => {
    if (!city.trim()) return;

    const controller = new AbortController();
    const { signal } = controller;
    const timerId = setTimeout(async () => {
      try {
        setIsResult(false);
        setIsLoading(true);
        const cityResponse = await fetchCountries(city, signal);
        if (signal.aborted) return;

        const [location] = getCountryByRaw(cityResponse);
        if (!location) {
          setIsResult(true);
          onWeatherChange(null);
          return;
        }

        const { latitude, longitude, name } = location;
        const weatherResponse = await fetchWeather(latitude, longitude, units, signal);
        if (signal.aborted) return;

        const data = getWeatherbyRaw(weatherResponse);
        onWeatherChange(data === null ? null : { ...data, name, units });
      } catch (error) {
        if (!signal.aborted) console.error('Ошибка при загрузке погоды:', error);
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }, 500);
    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [city, units, onWeatherChange]);
  return (
    <div className="city-input-wrapper">
      <input
        type="text"
        value={city}
        className="city-input"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setCity(e.target.value);
          if (!e.target.value.trim()) {
            setIsResult(false);
            setIsLoading(false);
            onWeatherChange(null);
          }
        }}
      ></input>
      <UnitsSelector onUnitsChange={(newUnits) => setUnits(newUnits)} />
      {isLoading && <span className="city-loading">Loading weather…</span>}
      {isResult && <span className="city-empty">Таких городов не существует</span>}
    </div>
  );
}
