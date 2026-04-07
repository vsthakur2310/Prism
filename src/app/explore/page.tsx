'use client';

import { useState, useMemo, useCallback } from 'react';
import { shaders, CATEGORIES, type Category, type Technique, type Complexity, type InteractionType } from '@/data/shaders';
import MasonryGrid from '@/components/gallery/MasonryGrid';
import BentoLayout from '@/components/gallery/BentoLayout';
import CarouselView from '@/components/gallery/CarouselView';
import ListView from '@/components/gallery/ListView';

type ViewMode = 'masonry' | 'bento' | 'carousel' | 'list';
type SortMode = 'newest' | 'complex' | 'alpha' | 'random';

const TECHNIQUES: Technique[] = ['WebGL2', 'Three.js', 'Canvas 2D', 'GLSL Only', 'Hybrid'];
const COMPLEXITIES: Complexity[] = ['beginner', 'intermediate', 'advanced', 'extreme'];
const INTERACTIONS: InteractionType[] = ['mouse', 'touch', 'gyro', 'audio', 'none'];

export default function ExplorePage() {
  const [view, setView] = useState<ViewMode>('masonry');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [techniqueFilter, setTechniqueFilter] = useState<Technique | 'all'>('all');
  const [complexityFilter, setComplexityFilter] = useState<Complexity | 'all'>('all');
  const [interactiveFilter, setInteractiveFilter] = useState<InteractionType | 'all'>('all');
  const [sort, setSort] = useState<SortMode>('newest');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const filtered = useMemo(() => {
    let result = [...shaders];
    if (categoryFilter !== 'all') result = result.filter((s) => s.category === categoryFilter);
    if (techniqueFilter !== 'all') result = result.filter((s) => s.technique.includes(techniqueFilter));
    if (complexityFilter !== 'all') result = result.filter((s) => s.complexity === complexityFilter);
    if (interactiveFilter !== 'all') result = result.filter((s) => s.interactive.includes(interactiveFilter));

    const complexOrder = { extreme: 4, advanced: 3, intermediate: 2, beginner: 1 };
    switch (sort) {
      case 'newest': result.sort((a, b) => b.number - a.number); break;
      case 'complex': result.sort((a, b) => complexOrder[b.complexity] - complexOrder[a.complexity]); break;
      case 'alpha': result.sort((a, b) => a.title.localeCompare(b.title)); break;
      case 'random': result.sort(() => Math.random() - 0.5); break;
    }
    return result;
  }, [categoryFilter, techniqueFilter, complexityFilter, interactiveFilter, sort]);

  const activeFilterCount = [categoryFilter, techniqueFilter, complexityFilter, interactiveFilter].filter(f => f !== 'all').length;

  const clearFilters = useCallback(() => {
    setCategoryFilter('all');
    setTechniqueFilter('all');
    setComplexityFilter('all');
    setInteractiveFilter('all');
    setSort('newest');
  }, []);

  const views: { id: ViewMode; label: string }[] = [
    { id: 'masonry', label: 'Grid' },
    { id: 'bento', label: 'Bento' },
    { id: 'carousel', label: 'Fullscreen' },
    { id: 'list', label: 'List' },
  ];

  return (
    <div className="flex min-h-screen pt-12">
      {sidebarOpen && (
        <aside
          className="sticky top-12 hidden h-[calc(100vh-3rem)] w-52 flex-shrink-0 overflow-y-auto p-4 scrollbar-none lg:block"
          style={{ boxShadow: 'inset -1px 0 0 0 rgba(255,255,255,0.04)' }}
        >
          <FilterSection title="Technique">
            <FilterButton active={techniqueFilter === 'all'} onClick={() => setTechniqueFilter('all')}>All</FilterButton>
            {TECHNIQUES.map((t) => (
              <FilterButton key={t} active={techniqueFilter === t} onClick={() => setTechniqueFilter(t)}>{t}</FilterButton>
            ))}
          </FilterSection>

          <FilterSection title="Category">
            <FilterButton active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')}>All</FilterButton>
            {CATEGORIES.map((c) => (
              <FilterButton key={c} active={categoryFilter === c} onClick={() => setCategoryFilter(c)}>{c}</FilterButton>
            ))}
          </FilterSection>

          <FilterSection title="Complexity">
            <FilterButton active={complexityFilter === 'all'} onClick={() => setComplexityFilter('all')}>All</FilterButton>
            {COMPLEXITIES.map((c) => (
              <FilterButton key={c} active={complexityFilter === c} onClick={() => setComplexityFilter(c)} className="capitalize">{c}</FilterButton>
            ))}
          </FilterSection>

          <FilterSection title="Interactive">
            <FilterButton active={interactiveFilter === 'all'} onClick={() => setInteractiveFilter('all')}>All</FilterButton>
            {INTERACTIONS.map((i) => (
              <FilterButton key={i} active={interactiveFilter === i} onClick={() => setInteractiveFilter(i)} className="capitalize">{i}</FilterButton>
            ))}
          </FilterSection>

          <FilterSection title="Sort">
            {([
              ['newest', 'Newest First'],
              ['complex', 'Most Complex'],
              ['alpha', 'Alphabetical'],
              ['random', 'Shuffle'],
            ] as [SortMode, string][]).map(([s, label]) => (
              <FilterButton key={s} active={sort === s} onClick={() => setSort(s)}>{label}</FilterButton>
            ))}
          </FilterSection>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="mt-3 w-full rounded-lg py-2 text-xs text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]"
              style={{ boxShadow: 'var(--shadow-border)' }}
            >
              Clear {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}
            </button>
          )}
        </aside>
      )}

      <div className="flex-1">
        <div
          className="sticky top-12 z-30 flex items-center justify-between bg-[var(--prism-bg)]/95 px-5 py-2 backdrop-blur-sm"
          style={{ boxShadow: 'inset 0 -1px 0 0 rgba(255,255,255,0.04)' }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden rounded-md p-1.5 text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)] lg:block"
              aria-label="Toggle sidebar"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
            <span className="text-[13px] tabular-nums text-[var(--prism-text-muted)]">
              <span className="text-[var(--prism-text)]">{filtered.length}</span> shaders
            </span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[var(--prism-accent-1)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--prism-accent-1)]">
                {activeFilterCount} active
              </span>
            )}
          </div>

          <div className="flex items-center gap-px rounded-lg bg-[var(--prism-surface)] p-0.5">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`rounded-md px-3 py-1 text-[12px] font-medium transition-[background-color,color] duration-100 ${
                  view === v.id
                    ? 'bg-[var(--prism-surface-raised)] text-[var(--prism-text)]'
                    : 'text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className="py-4">
          {view === 'masonry' && <MasonryGrid shaders={filtered} />}
          {view === 'bento' && <BentoLayout shaders={filtered} />}
          {view === 'carousel' && <CarouselView shaders={filtered} />}
          {view === 'list' && <ListView shaders={filtered} />}
        </div>
      </div>
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50">
        {title}
      </h3>
      <div className="flex flex-col gap-px">{children}</div>
    </div>
  );
}

function FilterButton({
  children,
  active,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md px-2 py-1.5 text-left text-[12px] transition-[background-color,color] duration-100 ${
        active
          ? 'bg-white/[0.06] text-[var(--prism-text)]'
          : 'text-[var(--prism-text-muted)] hover:bg-white/[0.03] hover:text-[var(--prism-text)]'
      } ${className}`}
      style={{ minHeight: '30px' }}
    >
      {children}
    </button>
  );
}
