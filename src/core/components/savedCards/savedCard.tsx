import { useEffect, useState } from 'react';
import type { SavedLocation } from '../../../App';
import { fetchWeather } from '../../api/weather/fetchWeather';
import { getWeatherbyRaw } from '../../api/weather/getWeatherByRaw';
import { onSave } from '../../utils/onSave';

interface RefetchParams {
  name: string;
  latitude: number;
  longitude: number;
  units: 'metric' | 'imperial';
  trigger: number;
}

interface SavedCardProps {
  location: SavedLocation;
  onRemove: (name: string) => void;
  onUpdate: (updatedLocation: SavedLocation) => void;
}

export function SavedCard({ location, onRemove, onUpdate }: SavedCardProps) {
  const [refetchParams, setRefetchParams] = useState<RefetchParams | null>(null);

  const handleRefetchClick = () => {
    onUpdate({ ...location, status: 'loading', error: undefined });
    setRefetchParams({
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      units: location.units,
      trigger: Date.now(),
    });
  };
  useEffect(() => {
    if (!refetchParams) return;
    const controller = new AbortController();
    const { name, latitude, longitude, units } = refetchParams;
    fetchWeather(latitude, longitude, units, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        const updated = getWeatherbyRaw(raw);
        if (!updated) throw new Error('Некорректный формат данных погоды');
        const fresh = onSave({
          ...updated,
          name,
          latitude,
          longitude,
          units,
        });

        onUpdate({ ...fresh, name, status: 'success', error: undefined });
      })
      .catch((error) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }
        onUpdate({
          name,
          latitude,
          longitude,
          units,
          weather: location.weather,
          status: 'error',
          error: error instanceof Error ? error.message : 'Ошибка обновления',
        });
      });
    return () => {
      controller.abort();
    };
  }, [refetchParams]);

  const isLoading = location.status === 'loading';

  return (
    <div className="city-card saved-card">
      <div className="city-card__header">
        <h2 className="city-card__name">{location.name}</h2>
        <span className="city-card__time">{location.weather.time}</span>
      </div>

      <div className="city-card__temperature">
        {Math.round(location.weather.temp)}
        {location.units === 'metric' ? '°C' : '°F'}
      </div>

      <div className="city-card__details">
        <span>Влажность: {location.weather.humidity}%</span>
        <span>
          Ветер: {location.weather.windSpeed} {location.units === 'metric' ? 'km/h' : 'mph'}
        </span>
      </div>

      {location.status === 'error' && <p className="city-card__error">{location.error}</p>}

      <div className="btn-wrapper">
        <button className="fetch-btn" disabled={isLoading} onClick={handleRefetchClick}>
          {isLoading ? 'Обновление...' : 'Обновить'}
        </button>

        <button className="remove-btn" onClick={() => onRemove(location.name)}>
          Удалить
        </button>
      </div>
    </div>
  );
}
