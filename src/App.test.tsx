import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { App } from './App';
import type { weatherProps } from './core/components/cityCard/cityCard';

vi.mock('./core/components/input/InputCity', () => ({
  InputCity: ({ onWeatherChange }: { onWeatherChange: (w: weatherProps | null) => void }) => (
    <button
      onClick={() =>
        onWeatherChange({
          name: 'Токио',
          latitude: 35.68,
          longitude: 139.69,
          units: 'metric',
          temperature: 22,
          humidity: 50,
          windSpeed: 12,
          time: '2026-12-15T17:00',
        })
      }
    >
      Найти Токио
    </button>
  ),
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('рендерит форму поиска и скрывает карточки, пока ничего не найдено и не сохранено', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Найти Токио' })).toBeDefined();
    expect(screen.queryByText('Токио')).toBeNull();
  });

  it('отображает CityCard после поиска, сохраняет город в SavedCards и удаляет его', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Найти Токио' }));
    expect(screen.getByRole('heading', { name: 'Токио' })).toBeDefined();

    const saveButton = screen.getByRole('button', { name: /save|сохранить/i });
    fireEvent.click(saveButton);

    expect(screen.getAllByRole('heading', { name: 'Токио' })).toHaveLength(2);

    const removeButton = screen.getByRole('button', { name: /remove|удалить/i });
    fireEvent.click(removeButton);

    expect(screen.getAllByRole('heading', { name: 'Токио' })).toHaveLength(1);
  });

  it('перехватывает ошибку через ErrorBoundary при нажатии на CrushButton', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);

    const crushButton = screen.getByRole('button', { name: /crush|error|сломать/i });
    fireEvent.click(crushButton);

    expect(screen.getByText('Ошибка при отрисовке погоды')).toBeDefined();
  });
});
