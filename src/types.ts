export type Category = 'All' | 'Tops' | 'Bottoms' | 'Outerwear';

export type ProductCategory = Exclude<Category, 'All'>;

export type Size = 'S' | 'M' | 'L' | 'XL';

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  image: string;
  fabricSpec: string;
  stockStatus: 'In Stock' | 'Low Stock';
  stockNote: string;
  tag?: string;
  description: string;
  fitNotes: string;
  measurements: Record<Size, string>;
  sizes: Size[];
  colors: ColorSwatch[];
  weatherTags: ('warm' | 'mild' | 'cool')[];
  occasionTags: ('everyday' | 'smart' | 'utility' | 'layering')[];
}

export interface CartItem {
  key: string;
  product: Product;
  size: Size;
  color: ColorSwatch;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: CartItem[];
  subtotal: number;
  createdAt: string;
}

export interface AssistantRecommendation {
  product: Product;
  recommendedSize: Size;
  recommendedColor: ColorSwatch;
  reason: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  recommendedSizeSummary?: string;
  recommendations?: AssistantRecommendation[];
}
