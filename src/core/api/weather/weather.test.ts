import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchWeather } from './fetchWeather';
import { getWeatherbyRaw } from './getWeatherByRaw';

describe('getWeatherbyRaw', () => {
  it('возвращает объект weatherResponse при корректных данных от API', () => {
    const raw = {
      current: {
        time: '2026-12-15T16:00',
        temperature_2m: 21.5,
        relative_humidity_2m: 65,
        wind_speed_10m: 12.3,
        weather_code: 1,
      },
    };

    expect(getWeatherbyRaw(raw)).toEqual({
      time: '2026-12-15T16:00',
      temperature: 21.5,
      humidity: 65,
      windSpeed: 12.3,
    });
  });

  it('возвращает null, если отсутствует объект current или обязательные поля', () => {
    expect(getWeatherbyRaw(null)).toBeNull();
    expect(getWeatherbyRaw('invalid')).toBeNull();
    expect(getWeatherbyRaw({})).toBeNull();
    expect(getWeatherbyRaw({ current: null })).toBeNull();
    expect(getWeatherbyRaw({ current: { time: '12:00' } })).toBeNull();
  });

  it('возвращает null при невалидных типах значений (NaN, Infinity, не строка в time)', () => {
    expect(
      getWeatherbyRaw({
        current: {
          time: 12345,
          temperature_2m: 20,
          relative_humidity_2m: 50,
          wind_speed_10m: 5,
        },
      }),
    ).toBeNull();

    expect(
      getWeatherbyRaw({
        current: {
          time: '2026-12-15T16:00',
          temperature_2m: NaN,
          relative_humidity_2m: 50,
          wind_speed_10m: Infinity,
        },
      }),
    ).toBeNull();
  });
});

describe('fetchWeather', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('формирует URL без параметров имперских единиц для metric', async () => {
    const mockData = { current: { temperature_2m: 15 } };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      status: 200,
      json: async () => mockData,
    } as Response);

    const controller = new AbortController();
    const result = await fetchWeather(52.52, 13.41, 'metric', controller.signal);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const calledUrl = new URL(fetchSpy.mock.calls[0][0] as string);

    expect(calledUrl.origin + calledUrl.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(calledUrl.searchParams.get('latitude')).toBe('52.52');
    expect(calledUrl.searchParams.get('longitude')).toBe('13.41');
    expect(calledUrl.searchParams.get('forecast_days')).toBe('1');
    expect(calledUrl.searchParams.get('current')).toBe(
      'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    );
    expect(calledUrl.searchParams.has('temperature_unit')).toBe(false);
    expect(calledUrl.searchParams.has('wind_speed_unit')).toBe(false);

    expect(result).toEqual(mockData);
  });

  it('добавляет query-параметры единиц измерения для imperial', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      status: 200,
      json: async () => ({}),
    } as Response);

    const controller = new AbortController();
    await fetchWeather(40.71, -74.0, 'imperial', controller.signal);

    const calledUrl = new URL(fetchSpy.mock.calls[0][0] as string);

    expect(calledUrl.searchParams.get('wind_speed_unit')).toBe('mph');
    expect(calledUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(calledUrl.searchParams.get('precipitation_unit')).toBe('inch');
  });

  it('выбрасывает ошибку, если HTTP-статус не равен 200', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      status: 404,
    } as Response);

    const controller = new AbortController();
    await expect(fetchWeather(52.52, 13.41, 'metric', controller.signal)).rejects.toThrow(
      'HTTP 404',
    );
  });

  it('возвращает null при отмене запроса через AbortController', async () => {
    const controller = new AbortController();
    controller.abort();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));

    const result = await fetchWeather(52.52, 13.41, 'metric', controller.signal);
    expect(result).toBeNull();
  });
});
