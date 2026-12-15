import { useEffect, useState } from 'react';
import { fetchCountries } from '../../api/country/fetchCounties';
import { getCountryByRaw } from '../../api/country/getCountryByRaw';
import { fetchWeather } from '../../api/weather/fetchWeather';
import { getWeatherbyRaw } from '../../api/weather/getWeatherByRaw';
import type { units as Units } from '../../api/weather/weather.dbo';
import type { weatherProps } from '../cityCard/cityCard';

export interface SubmittedSearch {
  city: string;
  units: Units;
}

export function useWeatherSearch(onWeatherChange: (weather: weatherProps | null) => void) {
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCityNotFound, setIsCityNotFound] = useState(false);
  function submitSearch(newSearch: SubmittedSearch) {
    onWeatherChange(null);
    setIsCityNotFound(false);
    setSubmittedSearch(newSearch);
    setIsLoading(Boolean(newSearch.city.trim()));
  }
  useEffect(() => {
    if (!submittedSearch?.city.trim()) return;
    const controller = new AbortController();
    const { signal } = controller;
    const { city, units } = submittedSearch;
    const timerId = setTimeout(async () => {
      try {
        const cityResponse = await fetchCountries(city, signal);
        if (signal.aborted) return;
        const [location] = getCountryByRaw(cityResponse);
        if (!location) {
          setIsCityNotFound(true);
          onWeatherChange(null);
          return;
        }
        const { latitude, longitude, name } = location;
        const weatherResponse = await fetchWeather(latitude, longitude, units, signal);
        if (signal.aborted) return;
        const data = getWeatherbyRaw(weatherResponse);
        onWeatherChange(data === null ? null : { ...data, name, units, longitude, latitude });
      } catch (error) {
        if (!signal.aborted) console.error('Ошибка при загрузке погоды:', error);
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 500);
    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [submittedSearch, onWeatherChange]);
  function resetSearchStatus() {
    setIsCityNotFound(false);
    setIsLoading(false);
  }
  return { submitSearch, isLoading, isCityNotFound, resetSearchStatus };
}
