import { useEffect, useState, type ChangeEvent } from 'react';
import './InputCity.css';
import '../../api/country/fetchCounties';
import { fetchCountries } from '../../api/country/fetchCounties';
import { getCountryByRaw } from '../../api/country/getCountryByRaw';
import type { CountryDto } from '../../api/country/country.dbo';
import { UnitsSelector } from './unitsSelector/unitsSelector';
import { type units as Units } from '../../api/weather/weather.dbo';

interface InputCityProps {
  onParamsChange: (params: { city: CountryDto; units: Units } | null) => void;
}

export function InputCity({ onParamsChange }: InputCityProps) {
  const [city, setCity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [units, setUnits] = useState<Units>('metric');

  useEffect(() => {
    if (!city.trim()) {
      onParamsChange(null);
      return;
    }
    const controller = new AbortController();
    const timerId = setTimeout(async () => {
      try {
        setIsLoading(true);
        const countryiesResponse = await fetchCountries(city, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        const data = getCountryByRaw(countryiesResponse);
        if (data.length > 0) {
          onParamsChange({ city: data[0], units });
        }
      } catch (error) {
        console.log(error);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 500);
    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [city, units, onParamsChange]);
  return (
    <div className="city-input-wrapper">
      <input
        type="text"
        value={city}
        className="city-input"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setCity(e.target.value);
          if (e.target.value === '') setIsLoading(false);
        }}
      ></input>
      <UnitsSelector onUnitsChange={(newUnits) => setUnits(newUnits)} />
      {isLoading && <span className="city-loading">Loading City... </span>}
    </div>
  );
}
