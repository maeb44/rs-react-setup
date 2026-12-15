export interface GeocodingResponse {
  results?: Array<CountryDto>;
}
export interface CountryDto {
  latitude: number;
  longitude: number;
  name: string;
}
