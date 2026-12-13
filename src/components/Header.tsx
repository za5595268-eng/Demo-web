import React from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';
import { Category } from '../types';

interface HeaderProps {
  categories: Category[];
  activeCategory: Category;
  onSelectCategory: (category: Category) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onResetHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onResetHome,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#E5E3DD]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onResetHome}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] rounded-sm"
        >
          Verve Threads
        </button>

        {/* Zone 2: Category Filter Tabs (Desktop) */}
        <nav
          aria-label="Product categories"
          className="hidden md:flex items-center gap-6"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] rounded-sm ${
                  isActive
                    ? 'text-[#141413]'
                    : 'text-[#6A6760] hover:text-[#141413]'
                }`}
              >
                {cat}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#141413]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search Input & Shopping Bag Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center relative w-44 lg:w-56">
            <Search
              className="w-4 h-4 text-[#6A6760] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search pieces..."
              aria-label="Search clothing catalog"
              className="w-full h-9 pl-9 pr-7 text-sm bg-[#F2F1EE] text-[#141413] placeholder:text-[#78746C] border border-transparent focus:border-[#141413] focus:bg-white rounded-lg outline-none transition-colors duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 p-0.5 text-[#6A6760] hover:text-[#141413]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="relative inline-flex items-center gap-2 h-10 px-3.5 bg-[#141413] text-[#FAFAF8] text-sm font-medium rounded-lg hover:bg-[#2B2B29] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#141413]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-medium tabular-nums bg-[#FAFAF8] text-[#141413] rounded-md"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
