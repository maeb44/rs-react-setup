import { useState } from 'react';
import { type units as Units } from '../../../api/weather/weather.dbo';

interface UnitsSelectorProps {
  onUnitsChange: (units: Units) => void;
}

export function UnitsSelector({ onUnitsChange }: UnitsSelectorProps) {
  const [units, setUnits] = useState<Units>('metric');

  const handleSelect = (newUnits: Units) => {
    setUnits(newUnits);
    onUnitsChange(newUnits);
  };

  return (
    <div className="units-group">
      <label>
        <input
          type="radio"
          name="units"
          value="metric"
          checked={units === 'metric'}
          onChange={() => handleSelect('metric')}
        />
        °C (Metric)
      </label>

      <label>
        <input
          type="radio"
          name="units"
          value="imperial"
          checked={units === 'imperial'}
          onChange={() => handleSelect('imperial')}
        />
        °F (Imperial)
      </label>
    </div>
  );
}
