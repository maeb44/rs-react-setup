import { type weatherResponse } from '../../api/weather/weather.dbo';
import type { units } from '../../api/weather/weather.dbo';
import './cityCard.css';

export interface weatherProps extends weatherResponse {
  name: string;
  units: units;
}

interface CityCardProps {
  weather: weatherProps;
}

export function CityCard({ weather }: CityCardProps) {
  const units = weather.units;
  return (
    <div className="city-card">
      <div className="city-card__header">
        <h2 className="city-card__name">{weather.name}</h2>
        <span className="city-card__time">{weather.time}</span>
      </div>

      <div className="city-card__temperature">
        {Math.round(weather.temperature)}
        {units === 'metric' ? '°C' : '°F'}
      </div>

      <div className="city-card__details">
        <span>Влажность: {weather.humidity}%</span>
        <span>
          Ветер: {weather.windSpeed} {units === 'metric' ? 'km/h' : 'mph'}
        </span>
      </div>
    </div>
  );
}
