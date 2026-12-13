import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Ruler, ShoppingBag, X } from 'lucide-react';
import { ColorSwatch, Product, Size } from '../types';

interface QuickViewModalProps {
  product: Product | null;
  initialColor?: ColorSwatch;
  onClose: () => void;
  onAddToBag: (product: Product, size: Size, color: ColorSwatch) => void;
  onOpenBag: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  initialColor,
  onClose,
  onAddToBag,
  onOpenBag,
}) => {
  const [selectedSize, setSelectedSize] = useState<Size>('M');
  const [selectedColor, setSelectedColor] = useState<ColorSwatch | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize('M');
      setSelectedColor(initialColor || product.colors[0]);
      setJustAdded(false);
    }
  }, [product, initialColor]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0];

  const handleAdd = () => {
    onAddToBag(product, selectedSize, activeColor);
    setJustAdded(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#141413]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FAFAF8] border border-[#E5E3DD] rounded-t-2xl sm:rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-10 w-10 h-10 flex items-center justify-center rounded-lg bg-[#FAFAF8]/90 border border-[#E5E3DD] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Studio Product Photograph */}
        <div className="bg-[#EAE8E3] relative aspect-[4/4] md:aspect-auto md:min-h-[460px]">
          <img
            src={product.image}
            alt={`${product.name} in ${activeColor.name}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 bg-[#FAFAF8]/92 backdrop-blur-sm border border-[#E5E3DD] px-2.5 py-1 rounded-md text-xs font-mono text-[#141413]">
            {product.fabricSpec}
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {/* Category & Explicit Stock Status */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6A6760] pr-10">
              <span className="font-medium text-[#141413]">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  product.stockStatus === 'In Stock'
                    ? 'text-[#1E5631]'
                    : 'text-[#9A5B13]'
                }`}
              >
                {product.stockStatus === 'In Stock' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {product.stockNote}
              </span>
            </div>

            {/* Title & Tabular Price */}
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="quick-view-title"
                className="font-display text-2xl font-bold text-[#141413] leading-tight"
              >
                {product.name}
              </h2>
              <span className="text-xl font-semibold text-[#141413] tabular-nums shrink-0">
                ${product.price}
              </span>
            </div>

            <p className="text-sm text-[#5C5A55] leading-relaxed">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#141413]">Color</span>
                <span className="text-[#6A6760]">{activeColor.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => {
                  const isSelected = activeColor.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        setJustAdded(false);
                      }}
                      aria-label={`Color ${color.name}`}
                      aria-pressed={isSelected}
                      className={`w-8 h-8 rounded-full border transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#141413] ring-offset-2 border-[#141413]/40'
                          : 'border-[#141413]/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#141413]">Select Size</span>
                <span className="font-mono text-[#6A6760] inline-flex items-center gap-1">
                  <Ruler className="w-3 h-3" aria-hidden="true" />
                  {product.measurements[selectedSize]}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setJustAdded(false);
                      }}
                      className={`h-11 rounded-lg text-sm font-medium border transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#141413] text-[#FAFAF8] border-[#141413]'
                          : 'bg-white text-[#141413] border-[#E5E3DD] hover:border-[#141413]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fit Notes */}
            <div className="p-3.5 bg-[#F2F1EE] border border-[#E5E3DD] rounded-lg space-y-1">
              <div className="text-xs font-semibold text-[#141413]">
                Fit &amp; Drape Notes
              </div>
              <p className="text-xs text-[#5C5A55] leading-relaxed">
                {product.fitNotes}
              </p>
            </div>
          </div>

          {/* Primary Action */}
          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full h-12 px-5 bg-[#141413] text-[#FAFAF8] text-sm font-semibold rounded-lg hover:bg-[#2B2B29] active:scale-[0.99] transition-all duration-150 inline-flex items-center justify-center gap-2"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Added to Bag — ${product.price}
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  Add to Bag — ${product.price}
                </>
              )}
            </button>

            {justAdded && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBag();
                }}
                className="w-full h-10 px-4 bg-white text-[#141413] border border-[#E5E3DD] hover:border-[#141413] text-xs font-semibold rounded-lg transition-colors"
              >
                Review Shopping Bag &amp; Checkout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
