import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SavedCard } from './savedCard';
import * as weatherApi from '../../api/weather/fetchWeather';
import * as parserApi from '../../api/weather/getWeatherByRaw';
import type { SavedLocation } from '../../../App';

vi.mock('../../api/weather/fetchWeather');
vi.mock('../../api/weather/getWeatherByRaw');

const mockLocation: SavedLocation = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.4,
  units: 'metric',
  weather: { temp: 10, humidity: 60, windSpeed: 5, time: '10:00' },
  status: 'success',
};

describe('SavedCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('переводит карточку в статус error при ошибке сети', async () => {
    const onUpdate = vi.fn();
    vi.mocked(weatherApi.fetchWeather).mockRejectedValueOnce(new Error('Network fail'));

    render(<SavedCard location={mockLocation} onRemove={vi.fn()} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: /обновить/i }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Berlin',
          status: 'error',
          error: 'Network fail',
        }),
      );
    });
  });

  it('вызывает onRemove с именем города при клике на кнопку удаления', () => {
    const onRemove = vi.fn();
    render(<SavedCard location={mockLocation} onRemove={onRemove} onUpdate={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /удалить/i }));
    expect(onRemove).toHaveBeenCalledWith('Berlin');
  });

  it('вызывает fetchWeather по клику на кнопку и обновляет данные карточки', async () => {
    const onUpdate = vi.fn();
    const onRemove = vi.fn();

    vi.mocked(weatherApi.fetchWeather).mockResolvedValueOnce({ fake: 'raw' });
    vi.mocked(parserApi.getWeatherbyRaw).mockReturnValueOnce({
      temperature: 18,
      humidity: 55,
      windSpeed: 7,
      time: '11:00',
    });

    render(<SavedCard location={mockLocation} onRemove={onRemove} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: /обновить/i }));

    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Berlin', status: 'loading' }),
    );

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Berlin',
          status: 'success',
          weather: expect.objectContaining({ temp: 18 }),
        }),
      );
    });
  });

  it('отменяет запрос (abort), если карточка размонтирована во время загрузки', () => {
    let capturedSignal: AbortSignal | undefined;

    vi.mocked(weatherApi.fetchWeather).mockImplementationOnce((_lat, _lon, _units, signal) => {
      capturedSignal = signal;
      return new Promise(() => {});
    });

    const onUpdate = vi.fn();
    const { unmount } = render(
      <SavedCard location={mockLocation} onRemove={vi.fn()} onUpdate={onUpdate} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /обновить/i }));

    expect(capturedSignal).toBeDefined();
    expect(capturedSignal?.aborted).toBe(false);

    unmount();

    expect(capturedSignal?.aborted).toBe(true);
  });
});
