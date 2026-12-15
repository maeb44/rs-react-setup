import type { SavedLocation } from '../../App';
import type { weatherProps } from '../components/cityCard/cityCard';

export function onSave(weather: weatherProps): SavedLocation {
  return {
    name: weather.name,
    latitude: weather.latitude,
    longitude: weather.longitude,
    units: weather.units,
    weather: {
      temp: weather.temperature,
      humidity: weather.humidity,
      windSpeed: weather.windSpeed,
      time: weather.time,
    },
    status: 'idle',
    error: undefined,
  };
}
