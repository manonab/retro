import { ReactNode } from "react";

export const PRODUCT_CONDITIONS = [
  "Mint",
  "Très bon",
  "Bon",
  "Correct",
] as const;
export const PRODUCT_STATUSES = [
  "active",
  "sold",
  "paused",
  "deleted",
] as const;
export const PRODUCT_RARITIES = [
  "COMMON",
  "RARE",
  "EPIC",
  "LEGENDARY",
] as const;

export type ProductCondition = (typeof PRODUCT_CONDITIONS)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export type ProductRarity = (typeof PRODUCT_RARITIES)[number];

export type CategoryLite = {
  banner_url: string | null;
  gradient: string | null;
  icon_key: string | null;
  id: number;
  image_url: string | null;
  name: string;
  slug: string;
};

export type SellerLite = {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  is_pro: boolean;
};

export type ProductImage = {
  id: string;
  product_id: string;
  url: string;
  position: number;
};

export type ProductBase = {
  id: string;
  seller_id: string;
  title: string;
  slug: string | null;
  description?: string | null;
  price: number;
  currency: string;
  condition: ProductCondition;
  category_id: number;
  rarity: ProductRarity;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
  product_images: { id: string; url: string; position: number }[];
};

export type ProductDetail = ProductBase & {
  category: CategoryLite;
  product_images: ProductImage[];
};

export type ProductDetailWithSeller = ProductDetail & {
  seller: SellerLite | null;
};

export type EditProductInput = {
  id: string;
  title?: string;
  description?: string | null;
  price?: number;
  currency?: string;
  condition?: ProductCondition;
  category_id?: number;
  rarity?: ProductRarity;
  status?: ProductStatus;
  newImages?: File[];
  deletedImageIds?: string[];
};

export type CartItems = {
  cart_id: string;
  created_at: string;
  id: string;
  product_id: string;
};

export type ProductCard = {
  id: string;
  slug: string;
  title: string;
  price: number | null;
  currency: string | null;
  product_images: { url: string | null; position: number | null }[] | null;
};

export type DeleteProductModalProps = {
  productId: string;
  userId: string;
  productTitle?: string;
  trigger: ReactNode;
  onDeletedAction: () => void;
};

export type ProductImageLite = {
  url: string | null;
  position: number | null;
};

export type CatalogData = {
  category: CategoryLite;
  products: ProductDetailWithSeller[];
  total: number;
  pageSize: number;
};

export type InitialProductFormValues = {
  title: string;
  description?: string;
  price: number;
  currency: string;
  category_id: number;
  rarity: ProductRarity;
  condition: ProductCondition;
  status: ProductStatus;
  new_images: File[];
  existing_images?: ProductImage[];
};

export type NewProductInput = {
  title: string;
  description?: string;
  price: number;
  currency: string;
  condition: ProductCondition;
  category_id: number;
  rarity: ProductRarity;
  status: ProductStatus;
  images?: File[];
  seller_id?: string;
};

export type ProductRow = {
    id: string;
    slug: string;
    title: string;
    price: number | null;
    currency: string | null;
    status?: ProductStatus;
    product_images: { url: string | null; position: number | null }[] | null;
};

