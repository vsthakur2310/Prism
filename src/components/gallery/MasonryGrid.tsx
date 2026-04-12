'use client';

import ShaderCard from './ShaderCard';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

export default function MasonryGrid({ shaders }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 px-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {shaders.map((shader, i) => (
        <ShaderCard key={shader.slug} shader={shader} index={i} />
      ))}
    </div>
  );
}
