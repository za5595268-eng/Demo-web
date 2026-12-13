/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Check, Ruler, Search, SlidersHorizontal, X } from 'lucide-react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { ShoppingBagDrawer } from './components/ShoppingBagDrawer';
import { StyleAssistantWidget } from './components/StyleAssistantWidget';
import { PRODUCTS } from './data/products';
import { CartItem, Category, ColorSwatch, Product, Size } from './types';

const CATEGORIES: Category[] = ['All', 'Tops', 'Bottoms', 'Outerwear'];
const CART_STORAGE_KEY = 'verve_threads_bag_v1';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [quickViewState, setQuickViewState] = useState<{
    product: Product | null;
    color?: ColorSwatch;
  }>({ product: null });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed storage
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  };

  const handleSelectCategory = (cat: Category) => {
    setActiveCategory(cat);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetHome = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setSortBy('featured');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = (product: Product, size: Size, color: ColorSwatch) => {
    const key = `${product.id}__${size}__${color.name}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, product, size, color, quantity: 1 }];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const categoryCounts = useMemo(() => {
    return {
      All: PRODUCTS.length,
      Tops: PRODUCTS.filter((p) => p.category === 'Tops').length,
      Bottoms: PRODUCTS.filter((p) => p.category === 'Bottoms').length,
      Outerwear: PRODUCTS.filter((p) => p.category === 'Outerwear').length,
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCat =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.fabricSpec.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.colors.some((c) => c.name.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const heroFeatureJacket = PRODUCTS[4]; // Cropped Workwear Jacket
  const heroFeatureTee = PRODUCTS[0]; // Heavyweight Oversized Tee

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141413]">
      <Header
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setIsBagOpen(true)}
        onResetHome={handleResetHome}
      />

      <main className="flex-1">
        {/* Section 1: Editorial Storefront Hero */}
        <section className="border-b border-[#E5E3DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Column: Campaign Copy & Primary Actions */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <div className="text-xs font-medium text-[#6A6760]">
                    Autumn / Winter Edit <span aria-hidden="true">·</span>{' '}
                    Architectural Streetwear
                  </div>

                  <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold tracking-tight text-[#141413] leading-[1.05] text-balance">
                    Heavyweight silhouettes built for everyday drape.
                  </h1>

                  <p className="text-base text-[#5C5A55] leading-relaxed max-w-xl">
                    Verve Threads pairs 310gsm combed organic jersey, 480gsm
                    French terry, and washed canvas outerwear with relaxed
                    proportions engineered to hold structure without stiffness.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        catalogRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        })
                      }
                      className="h-11 px-6 bg-[#141413] text-[#FAFAF8] text-sm font-semibold rounded-lg hover:bg-[#2B2B29] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      Explore Collection
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAssistantOpen(true)}
                      className="h-11 px-5 bg-white text-[#141413] border border-[#E5E3DD] hover:border-[#141413] text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Ruler className="w-4 h-4 text-[#5C5A55]" aria-hidden="true" />
                      Find Your Fit
                    </button>
                  </div>
                </div>

                {/* Grounded Spec Strip */}
                <div className="pt-6 border-t border-[#E5E3DD] grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm font-semibold text-[#141413] tabular-nums">
                      310–480gsm
                    </div>
                    <div className="text-xs text-[#6A6760] mt-0.5">
                      Custom-milled fabrics
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#141413]">
                      Pre-Shrunk
                    </div>
                    <div className="text-xs text-[#6A6760] mt-0.5">
                      Consistent wash fit
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#141413]">
                      S — XL
                    </div>
                    <div className="text-xs text-[#6A6760] mt-0.5">
                      Boxy &amp; relaxed blocks
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Dual Lookbook Product Showcase */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch">
                <button
                  type="button"
                  onClick={() =>
                    setQuickViewState({
                      product: heroFeatureJacket,
                      color: heroFeatureJacket.colors[0],
                    })
                  }
                  className="group relative rounded-xl overflow-hidden bg-[#EAE8E3] border border-[#E5E3DD] text-left aspect-[3/4] lg:aspect-auto lg:h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]"
                >
                  <img
                    src={heroFeatureJacket.image}
                    alt={heroFeatureJacket.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#141413]/80 via-[#141413]/35 to-transparent text-[#FAFAF8]">
                    <div className="text-[11px] text-[#E5E3DD]">
                      Outerwear · 12oz Canvas
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="text-sm font-semibold truncate">
                        {heroFeatureJacket.name}
                      </span>
                      <span className="text-sm font-semibold tabular-nums shrink-0 inline-flex items-center gap-0.5">
                        ${heroFeatureJacket.price}
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setQuickViewState({
                      product: heroFeatureTee,
                      color: heroFeatureTee.colors[0],
                    })
                  }
                  className="group relative rounded-xl overflow-hidden bg-[#EAE8E3] border border-[#E5E3DD] text-left aspect-[3/4] lg:aspect-auto lg:h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]"
                >
                  <img
                    src={heroFeatureTee.image}
                    alt={heroFeatureTee.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#141413]/80 via-[#141413]/35 to-transparent text-[#FAFAF8]">
                    <div className="text-[11px] text-[#E5E3DD]">
                      Tops · 310gsm Jersey
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="text-sm font-semibold truncate">
                        {heroFeatureTee.name}
                      </span>
                      <span className="text-sm font-semibold tabular-nums shrink-0 inline-flex items-center gap-0.5">
                        ${heroFeatureTee.price}
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Product Catalog Grid */}
        <section
          ref={catalogRef}
          id="catalog"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
        >
          {/* Catalog Controls Header */}
          <div className="flex flex-col gap-5 pb-8 border-b border-[#E5E3DD]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
                  Collection Catalog
                </h2>
                <p className="text-sm text-[#6A6760] mt-1">
                  Showing {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'piece' : 'pieces'}
                  {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
                  {searchQuery.trim()
                    ? ` matching "${searchQuery.trim()}"`
                    : ''}
                </p>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <SlidersHorizontal
                  className="w-4 h-4 text-[#6A6760]"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 pl-3 pr-8 text-sm bg-white border border-[#E5E3DD] rounded-lg text-[#141413] focus:border-[#141413] outline-none cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category Tabs & Mobile Search Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Interactive Category Filter Segmented Control */}
              <div
                className="flex items-center gap-1 p-1 bg-[#F2F1EE] border border-[#E5E3DD] rounded-xl overflow-x-auto"
                role="tablist"
                aria-label="Filter catalog by category"
              >
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat)}
                      className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                        isActive
                          ? 'bg-white text-[#141413] shadow-sm'
                          : 'text-[#6A6760] hover:text-[#141413]'
                      }`}
                    >
                      {cat}{' '}
                      <span className="text-[11px] text-[#8A867E] tabular-nums ml-0.5">
                        ({categoryCounts[cat]})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Search Input */}
              <div className="sm:hidden relative">
                <Search
                  className="w-4 h-4 text-[#6A6760] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tees, cargos, linen..."
                  aria-label="Search catalog on mobile"
                  className="w-full h-11 pl-9 pr-9 text-sm bg-white border border-[#E5E3DD] focus:border-[#141413] rounded-xl text-[#141413] placeholder:text-[#78746C] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear mobile search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6A6760]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Product Grid or Empty Search State */}
          {filteredProducts.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(prod, col) =>
                    setQuickViewState({ product: prod, color: col })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 py-16 px-6 bg-white border border-[#E5E3DD] rounded-2xl text-center space-y-3">
              <p className="text-base font-semibold text-[#141413]">
                No pieces matched your current filter
              </p>
              <p className="text-sm text-[#6A6760] max-w-md mx-auto">
                Try clearing your search term or switching back to all
                categories to view the full Verve Threads lineup.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="mt-2 h-10 px-5 bg-[#141413] text-[#FAFAF8] text-sm font-medium rounded-lg hover:bg-[#2B2B29] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Section 3: Craft & Storefront Standards */}
        <section className="border-t border-[#E5E3DD] bg-[#F4F3EF]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#6A6760]">01. Fabrics</div>
                <h3 className="font-display text-base font-semibold text-[#141413]">
                  Dense, Purpose-Milled Textiles
                </h3>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  From 310gsm organic jersey to 12oz washed duck canvas, every
                  fabric weight is calibrated for structured daily wear.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#6A6760]">02. Sizing</div>
                <h3 className="font-display text-base font-semibold text-[#141413]">
                  Guided Architectural Fit
                </h3>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  Unsure between relaxed or true-to-size? Use our Style &amp;
                  Size Assistant for instant height and weight pairing.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#6A6760]">03. Checkout</div>
                <h3 className="font-display text-base font-semibold text-[#141413]">
                  Client-Configured Fulfillment
                </h3>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  Payment gateway, tax rules, and regional shipping rates are
                  configured per client storefront deployment.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E3DD] bg-[#FAFAF8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-base font-bold text-[#141413]">
              Verve Threads
            </div>
            <p className="text-xs text-[#6A6760]">
              Contemporary Streetwear &amp; Everyday Uniforms
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#5C5A55]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className="hover:text-[#141413] transition-colors"
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsAssistantOpen(true)}
              className="hover:text-[#141413] transition-colors"
            >
              Fit Assistant
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle Add-to-Bag Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 sm:bottom-6 z-40 h-10 px-4 bg-[#141413] text-[#FAFAF8] text-xs font-medium rounded-lg shadow-lg inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 text-[#86EFAC]" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="ml-1 underline underline-offset-2 text-[#E5E3DD] hover:text-white"
          >
            View Bag
          </button>
        </div>
      )}

      {/* Quick-View Product Detail Modal */}
      <QuickViewModal
        product={quickViewState.product}
        initialColor={quickViewState.color}
        onClose={() => setQuickViewState({ product: null })}
        onAddToBag={handleAddToBag}
        onOpenBag={() => setIsBagOpen(true)}
      />

      {/* Slide-Over Shopping Bag & Checkout Drawer */}
      <ShoppingBagDrawer
        isOpen={isBagOpen}
        items={cartItems}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* AI Style & Size Assistant Floating Chat Widget */}
      <StyleAssistantWidget
        isOpen={isAssistantOpen}
        onToggle={setIsAssistantOpen}
        onAddToBag={handleAddToBag}
      />
    </div>
  );
}
