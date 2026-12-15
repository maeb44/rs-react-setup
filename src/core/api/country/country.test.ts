import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchCountries } from './fetchCounties';
import { getCountryByRaw } from './getCountryByRaw';

describe('getCountryByRaw', () => {
  it('возвращает массив валидных объектов CountryDto из корректного ответа API', () => {
    const raw = {
      results: [
        { name: 'Берлин', latitude: 52.52, longitude: 13.41, extraField: 'ignored' },
        { name: 'Москва', latitude: 55.75, longitude: 37.61 },
      ],
    };

    expect(getCountryByRaw(raw)).toEqual([
      { name: 'Берлин', latitude: 52.52, longitude: 13.41 },
      { name: 'Москва', latitude: 55.75, longitude: 37.61 },
    ]);
  });

  it('отфильтровывает невалидные элементы (NaN, Infinity, неверные типы, null)', () => {
    const raw = {
      results: [
        null,
        { name: 'Невалидные координаты', latitude: NaN, longitude: Infinity },
        { name: 12345, latitude: 50, longitude: 30 },
        { name: 'Валидный город', latitude: 48.85, longitude: 2.35 },
      ],
    };

    expect(getCountryByRaw(raw)).toEqual([
      { name: 'Валидный город', latitude: 48.85, longitude: 2.35 },
    ]);
  });

  it('возвращает пустой массив для null, примитивов и объектов без массива results', () => {
    expect(getCountryByRaw(null)).toEqual([]);
    expect(getCountryByRaw('строка')).toEqual([]);
    expect(getCountryByRaw(123)).toEqual([]);
    expect(getCountryByRaw({})).toEqual([]);
    expect(getCountryByRaw({ results: 'не массив' })).toEqual([]);
  });
});

describe('fetchCountries', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('формирует правильный URL и возвращает распарсенный JSON при успешном ответе', async () => {
    const mockData = { results: [{ name: 'Париж', latitude: 48.85, longitude: 2.35 }] };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    } as Response);

    const controller = new AbortController();
    const result = await fetchCountries('Париж', controller.signal);

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://geocoding-api.open-meteo.com/v1/search?name=%D0%9F%D0%B0%D1%80%D0%B8%D0%B6&count=1&language=ru',
      { signal: controller.signal },
    );
    expect(result).toEqual(mockData);
  });

  it('выбрасывает ошибку при статусе ответа не ok (например, 500)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    const controller = new AbortController();
    await expect(fetchCountries('Berlin', controller.signal)).rejects.toThrow('HTTP 500');
  });

  it('возвращает null и не выбрасывает ошибку, если запрос отменён через AbortController', async () => {
    const controller = new AbortController();
    controller.abort();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));

    const result = await fetchCountries('Berlin', controller.signal);
    expect(result).toBeNull();
  });
});
