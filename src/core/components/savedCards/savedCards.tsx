import './savedCards.css';
import type { SavedLocation } from '../../../App';
import { SavedCard } from './savedCard';

interface SavedCardsProps {
  savedLocation: SavedLocation[];
  onRemove: (name: string) => void;
  onUpdate: (updatedLocation: SavedLocation) => void;
}

export function SavedCards({ savedLocation, onRemove, onUpdate }: SavedCardsProps) {
  if (savedLocation.length === 0) return null;

  return (
    <div className="saved-card__wrapper">
      {savedLocation.map((location) => (
        <SavedCard
          key={location.name}
          location={location}
          onRemove={onRemove}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}
