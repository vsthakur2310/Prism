'use client';

import { usePaletteStore, type PaletteColors } from '@/store/paletteStore';

interface Props {
  colors: PaletteColors;
}

export default function PaletteSwatch({ colors }: Props) {
  const { setPalette, setMode } = usePaletteStore();

  const handleClick = (index: number) => {
    const reordered: PaletteColors = [...colors];
    const selected = reordered.splice(index, 1)[0];
    reordered.unshift(selected);
    setPalette(reordered as PaletteColors);
    setMode('brand');
  };

  return (
    <div className="flex items-center gap-1">
      {colors.map((color, i) => (
        <button
          key={i}
          onClick={() => handleClick(i)}
          className="h-6 w-6 rounded-full border border-white/10 transition-transform hover:scale-125"
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  );
}
