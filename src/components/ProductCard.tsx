import React, { useState } from 'react';
import { Eye, Shirt } from 'lucide-react';
import { ColorSwatch, Product } from '../types';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product, selectedColor: ColorSwatch) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
}) => {
  const [selectedColor, setSelectedColor] = useState<ColorSwatch>(
    product.colors[0]
  );
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group flex flex-col bg-white border border-[#E5E3DD] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-15px_rgba(20,20,19,0.16)]">
      {/* Studio Image Container */}
      <div className="relative aspect-[3/4] bg-[#EAE8E3] overflow-hidden">
        {!imgError ? (
          <img
            src={product.image}
            alt={`${product.name} in ${selectedColor.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            onClick={() => onQuickView(product, selectedColor)}
            className="w-full h-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            onClick={() => onQuickView(product, selectedColor)}
            className="w-full h-full flex flex-col items-center justify-center p-6 text-center cursor-pointer bg-gradient-to-br from-[#F2F1EE] to-[#E3E1DB]"
          >
            <Shirt className="w-10 h-10 text-[#6A6760] mb-3" strokeWidth={1.5} />
            <span className="text-sm font-medium text-[#141413]">
              {product.name}
            </span>
            <span className="text-xs text-[#6A6760] mt-1">
              {product.fabricSpec}
            </span>
          </div>
        )}

        {/* Quick View Overlay Action */}
        <div className="absolute inset-x-3 bottom-3 flex justify-end sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={() => onQuickView(product, selectedColor)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#FAFAF8]/95 backdrop-blur-sm text-[#141413] text-xs font-semibold border border-[#E5E3DD] rounded-lg shadow-sm hover:bg-[#141413] hover:text-[#FAFAF8] hover:border-[#141413] transition-colors duration-150 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Quick View
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed Metadata Kicker */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#6A6760] mb-1.5">
            <span className="truncate">
              {product.category} <span aria-hidden="true">·</span>{' '}
              {product.fabricSpec}
            </span>
            {product.tag && (
              <span className="shrink-0 font-medium text-[#141413]">
                {product.tag}
              </span>
            )}
          </div>

          {/* Product Name & Tabular Price */}
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-base font-semibold text-[#141413] leading-snug">
              <button
                type="button"
                onClick={() => onQuickView(product, selectedColor)}
                className="text-left hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] rounded-sm"
              >
                {product.name}
              </button>
            </h3>
            <span className="text-[15px] font-semibold text-[#141413] tabular-nums shrink-0">
              ${product.price}
            </span>
          </div>
        </div>

        {/* Swatches & Available Sizes Footer */}
        <div className="pt-3 border-t border-[#F0EFEA] flex items-center justify-between gap-3">
          {/* Interactive Color Swatches */}
          <div className="flex items-center gap-2" role="group" aria-label={`Color options for ${product.name}`}>
            {product.colors.map((color) => {
              const isSelected = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={isSelected}
                  className={`w-5 h-5 rounded-full border transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#141413] ${
                    isSelected
                      ? 'ring-1.5 ring-[#141413] ring-offset-2 border-[#141413]/30 scale-105'
                      : 'border-[#141413]/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>

          {/* Clean Inline Sizes */}
          <div
            className="text-xs text-[#6A6760] font-mono tabular-nums tracking-tight whitespace-nowrap"
            aria-label={`Available sizes: ${product.sizes.join(', ')}`}
          >
            {product.sizes.join(' / ')}
          </div>
        </div>
      </div>
    </article>
  );
};
