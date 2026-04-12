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

  const views: { id: ViewMode; label: string; icon: string }[] = [
    { id: 'masonry', label: 'Grid', icon: 'M3 3h4v4H3V3zm6 0h4v4H9V3zm6 0h4v4h-4V3zM3 9h4v4H3V9zm6 0h4v4H9V9zm6 0h4v4h-4V9z' },
    { id: 'bento', label: 'Bento', icon: 'M3 3h8v8H3V3zm10 0h6v4h-6V3zm0 6h6v8h-6V6zM3 13h8v4H3v-4z' },
    { id: 'carousel', label: 'Full', icon: 'M2 4h16v12H2V4zm4 2v8m8-8v8' },
    { id: 'list', label: 'List', icon: 'M3 5h14M3 10h14M3 15h14' },
  ];

  return (
    <div className="flex min-h-screen pt-14">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 flex-shrink-0 overflow-y-auto border-r border-[var(--prism-border)] bg-[var(--prism-bg)] scrollbar-none lg:block">
          <div className="p-5">
            <FilterSection title="Technique">
              <FilterChip active={techniqueFilter === 'all'} onClick={() => setTechniqueFilter('all')}>All</FilterChip>
              {TECHNIQUES.map((t) => (
                <FilterChip key={t} active={techniqueFilter === t} onClick={() => setTechniqueFilter(t)}>{t}</FilterChip>
              ))}
            </FilterSection>

            <FilterSection title="Category">
              <FilterChip active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')}>All</FilterChip>
              {CATEGORIES.map((c) => (
                <FilterChip key={c} active={categoryFilter === c} onClick={() => setCategoryFilter(c)}>{c}</FilterChip>
              ))}
            </FilterSection>

            <FilterSection title="Complexity">
              <FilterChip active={complexityFilter === 'all'} onClick={() => setComplexityFilter('all')}>All</FilterChip>
              {COMPLEXITIES.map((c) => (
                <FilterChip key={c} active={complexityFilter === c} onClick={() => setComplexityFilter(c)} className="capitalize">{c}</FilterChip>
              ))}
            </FilterSection>

            <FilterSection title="Interactive">
              <FilterChip active={interactiveFilter === 'all'} onClick={() => setInteractiveFilter('all')}>All</FilterChip>
              {INTERACTIONS.map((i) => (
                <FilterChip key={i} active={interactiveFilter === i} onClick={() => setInteractiveFilter(i)} className="capitalize">{i}</FilterChip>
              ))}
            </FilterSection>

            <FilterSection title="Sort">
              {([
                ['newest', 'Newest'],
                ['complex', 'Complex'],
                ['alpha', 'A → Z'],
                ['random', 'Shuffle'],
              ] as [SortMode, string][]).map(([s, label]) => (
                <FilterChip key={s} active={sort === s} onClick={() => setSort(s)}>{label}</FilterChip>
              ))}
            </FilterSection>

            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="mt-2 w-full rounded-lg py-2 text-xs text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
              >
                Clear {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Main content */}
      <div className="flex-1">
        {/* Toolbar */}
        <div className="sticky top-14 z-30 flex items-center justify-between border-b border-[var(--prism-border)] bg-[var(--prism-bg)]/95 px-5 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden rounded-md p-1.5 text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)] lg:block"
              aria-label="Toggle filters"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
            <span className="text-sm text-[var(--prism-text-muted)]">
              <span className="font-medium text-[var(--prism-text)]">{filtered.length}</span> shaders
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[var(--prism-surface)] p-1">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                title={v.label}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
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

        {/* Content */}
        <div className="py-5">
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
    <div className="mb-5">
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--prism-text-muted)]/70">
        {title}
      </h3>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

function FilterChip({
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
      className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
        active
          ? 'bg-[var(--prism-text)] font-medium text-[var(--prism-bg)]'
          : 'bg-[var(--prism-surface)] text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]'
      } ${className}`}
    >
      {children}
    </button>
  );
}
