import type { weatherResponse } from './weather.dbo';

export function getWeatherbyRaw(raw: unknown): weatherResponse | null {
  if (!raw || typeof raw !== 'object') return null;
  if (!('current' in raw)) return null;

  const current = raw.current;

  if (current === null || typeof current !== 'object') return null;

  if (
    !('time' in current) ||
    !('temperature_2m' in current) ||
    !('relative_humidity_2m' in current) ||
    !('wind_speed_10m' in current)
  )
    return null;
  const { time, temperature_2m, relative_humidity_2m, wind_speed_10m } = current;
  if (
    typeof time !== 'string' ||
    !Number.isFinite(temperature_2m) ||
    !Number.isFinite(relative_humidity_2m) ||
    !Number.isFinite(wind_speed_10m)
  )
    return null;

  return {
    time: time,
    temperature: Number(temperature_2m),
    humidity: Number(relative_humidity_2m),
    windSpeed: Number(wind_speed_10m),
  };
}
