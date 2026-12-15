import type { units } from './weather.dbo';

export async function fetchWeather(
  latitude: number,
  longitude: number,
  unit: units,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    forecast_days: '1',
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
  });
  if (unit === 'imperial') {
    params.set('wind_speed_unit', 'mph');
    params.set('temperature_unit', 'fahrenheit');
    params.set('precipitation_unit', 'inch');
  }
  try {
    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    const response = await fetch(url, { signal });
    const httpStatus = response.status;
    if (httpStatus !== 200) {
      throw new Error(`HTTP ${httpStatus}`);
    }
    const data: unknown = await response.json();
    return data;
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return null;
    }

    throw error;
  }
}
