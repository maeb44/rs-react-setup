import { useState } from 'react';

export function CrushButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Cбой по кнопке');
  }

  return (
    <button type="button" onClick={() => setShouldCrash(true)}>
      Сломать
    </button>
  );
}
