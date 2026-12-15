import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SavedCards } from './savedCards';
import type { SavedLocation } from '../../../App';

vi.mock('./savedCard', () => ({
  SavedCard: ({
    location,
    onRemove,
    onUpdate,
  }: {
    location: SavedLocation;
    onRemove: (name: string) => void;
    onUpdate: (loc: SavedLocation) => void;
  }) => (
    <div data-testid="saved-card">
      <span>{location.name}</span>
      <button onClick={() => onRemove(location.name)}>Удалить {location.name}</button>
      <button onClick={() => onUpdate({ ...location, status: 'loading' })}>
        Обновить {location.name}
      </button>
    </div>
  ),
}));

const mockLocations: SavedLocation[] = [
  {
    name: 'Москва',
    latitude: 55.75,
    longitude: 37.61,
    units: 'metric',
    weather: { temp: 10, humidity: 70, windSpeed: 5, time: '12:00' },
    status: 'success',
  },
  {
    name: 'Берлин',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    weather: { temp: 14, humidity: 60, windSpeed: 8, time: '12:00' },
    status: 'success',
  },
];

describe('SavedCards', () => {
  it('ничего не рендерит (возвращает null), если массив savedLocation пуст', () => {
    const { container } = render(
      <SavedCards savedLocation={[]} onRemove={vi.fn()} onUpdate={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('рендерит обёртку .saved-card__wrapper и карточки для всех переданных локаций', () => {
    const { container } = render(
      <SavedCards savedLocation={mockLocations} onRemove={vi.fn()} onUpdate={vi.fn()} />,
    );

    expect(container.querySelector('.saved-card__wrapper')).not.toBeNull();
    expect(screen.getAllByTestId('saved-card')).toHaveLength(2);
    expect(screen.getByText('Москва')).toBeDefined();
    expect(screen.getByText('Берлин')).toBeDefined();
  });

  it('пробрасывает колбэки onRemove и onUpdate в дочерние карточки', () => {
    const onRemove = vi.fn();
    const onUpdate = vi.fn();

    render(<SavedCards savedLocation={mockLocations} onRemove={onRemove} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Удалить Москва' }));
    expect(onRemove).toHaveBeenCalledWith('Москва');

    fireEvent.click(screen.getByRole('button', { name: 'Обновить Берлин' }));
    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Берлин', status: 'loading' }),
    );
  });
});
