export async function fetchCountries(country: string): Promise<unknown> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(country)}&count=1&language=ru`;
  const response = await fetch(url);
  const httpStatus = response.status;
  if (httpStatus !== 200) {
    throw new Error(`HTTP ${httpStatus}`);
  }
  const data: unknown = response.json();
  return data;
}
