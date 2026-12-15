export type units = 'metric' | 'imperial';

export interface weatherResponse {
  time: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
}
