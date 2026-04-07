'use client';

import { useRef, useMemo, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import ShaderCard from './ShaderCard';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

function useColumns() {
  if (typeof window === 'undefined') return 4;
  const w = window.innerWidth;
  if (w < 640) return 1;
  if (w < 900) return 2;
  if (w < 1200) return 3;
  return 4;
}

export default function MasonryGrid({ shaders }: Props) {
  const parentRef = useRef<HTMLDivElement>(null);
  const columns = useColumns();
  const rowCount = Math.ceil(shaders.length / columns);

  const estimateSize = useCallback(() => 224, []);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan: 2,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  return (
    <div ref={parentRef} className="h-[calc(100vh-200px)] overflow-auto scrollbar-none">
      <div
        className="relative mx-auto w-full max-w-[1280px]"
        style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
      >
        {virtualItems.map((virtualRow) => {
          const startIndex = virtualRow.index * columns;
          const rowShaders = shaders.slice(startIndex, startIndex + columns);
          return (
            <div
              key={virtualRow.key}
              className="absolute left-0 top-0 flex w-full justify-center gap-4 px-4"
              style={{
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
                willChange: 'transform',
              }}
            >
              {rowShaders.map((shader, i) => (
                <ShaderCard key={shader.slug} shader={shader} index={startIndex + i} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
