import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useWeatherSearch } from './useWeatherSearch';
import * as countryApi from '../../api/country/fetchCounties';
import * as countryParser from '../../api/country/getCountryByRaw';
import * as weatherApi from '../../api/weather/fetchWeather';
import * as weatherParser from '../../api/weather/getWeatherByRaw';

vi.mock('../../api/country/fetchCounties');
vi.mock('../../api/country/getCountryByRaw');
vi.mock('../../api/weather/fetchWeather');
vi.mock('../../api/weather/getWeatherByRaw');

describe('useWeatherSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('не запускает поиск при пустой строке (или только пробелах)', () => {
    const onWeatherChange = vi.fn();
    const { result } = renderHook(() => useWeatherSearch(onWeatherChange));

    act(() => {
      result.current.submitSearch({ city: '   ', units: 'metric' });
    });

    expect(onWeatherChange).toHaveBeenCalledWith(null);
    expect(result.current.isLoading).toBe(false);

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(countryApi.fetchCountries).not.toHaveBeenCalled();
  });

  it('успешно находит город, запрашивает погоду после дебаунса 500мс и передаёт результат', async () => {
    const onWeatherChange = vi.fn();
    vi.mocked(countryApi.fetchCountries).mockResolvedValueOnce({ results: [] });
    vi.mocked(countryParser.getCountryByRaw).mockReturnValueOnce([
      { name: 'Москва', latitude: 55.75, longitude: 37.61 },
    ]);
    vi.mocked(weatherApi.fetchWeather).mockResolvedValueOnce({ current: {} });
    vi.mocked(weatherParser.getWeatherbyRaw).mockReturnValueOnce({
      time: '2026-12-15T16:00',
      temperature: 15,
      humidity: 70,
      windSpeed: 5,
    });

    const { result } = renderHook(() => useWeatherSearch(onWeatherChange));

    act(() => {
      result.current.submitSearch({ city: 'Москва', units: 'metric' });
    });

    expect(result.current.isLoading).toBe(true);
    expect(countryApi.fetchCountries).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(countryApi.fetchCountries).toHaveBeenCalledWith('Москва', expect.any(AbortSignal));
    expect(weatherApi.fetchWeather).toHaveBeenCalledWith(
      55.75,
      37.61,
      'metric',
      expect.any(AbortSignal),
    );
    expect(onWeatherChange).toHaveBeenLastCalledWith({
      name: 'Москва',
      latitude: 55.75,
      longitude: 37.61,
      units: 'metric',
      time: '2026-12-15T16:00',
      temperature: 15,
      humidity: 70,
      windSpeed: 5,
    });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isCityNotFound).toBe(false);
  });

  it('устанавливает isCityNotFound = true, если город не найден, и сбрасывает статус через resetSearchStatus', async () => {
    const onWeatherChange = vi.fn();
    vi.mocked(countryApi.fetchCountries).mockResolvedValueOnce({});
    vi.mocked(countryParser.getCountryByRaw).mockReturnValueOnce([]); // пустой массив — город не найден

    const { result } = renderHook(() => useWeatherSearch(onWeatherChange));

    act(() => {
      result.current.submitSearch({ city: 'НесуществующийГород', units: 'metric' });
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.isCityNotFound).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(weatherApi.fetchWeather).not.toHaveBeenCalled();

    // Проверяем сброс статуса
    act(() => {
      result.current.resetSearchStatus();
    });

    expect(result.current.isCityNotFound).toBe(false);
  });

  it('обрабатывает ошибку сети без падения и выключает isLoading', async () => {
    const onWeatherChange = vi.fn();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(countryApi.fetchCountries).mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useWeatherSearch(onWeatherChange));

    act(() => {
      result.current.submitSearch({ city: 'Берлин', units: 'metric' });
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(consoleSpy).toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
    consoleSpy.mockRestore();
  });

  it('отменяет таймер и запрос (abort) при размонтировании или новом поиске', async () => {
    const onWeatherChange = vi.fn();
    let capturedSignal: AbortSignal | undefined;

    vi.mocked(countryApi.fetchCountries).mockImplementationOnce((_city, signal) => {
      capturedSignal = signal;
      return new Promise(() => {});
    });

    const { result, unmount } = renderHook(() => useWeatherSearch(onWeatherChange));

    act(() => {
      result.current.submitSearch({ city: 'Париж', units: 'metric' });
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});
