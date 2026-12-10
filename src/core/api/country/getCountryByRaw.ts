import type { CountryDto, GeocodingResponse } from './country.dbo';

export function getCountryByRaw(raw: unknown): CountryDto[] {
  if (typeof raw !== 'object') return [];

  if (!raw) return [];

  const { results } = raw as GeocodingResponse;

  if (!Array.isArray(results)) return [];

  const array: CountryDto[] = results.flatMap((e) => {
    if (!e) return [];

    if (!Number.isFinite(e.latitude) || !Number.isFinite(e.longitude)) return [];
    if (
      typeof e.name === 'string' &&
      typeof e.latitude === 'number' &&
      typeof e.longitude === 'number'
    ) {
      return [
        {
          name: e.name,
          latitude: e.latitude,
          longitude: e.longitude,
        },
      ];
    }
    return [];
  });
  return array;
}
