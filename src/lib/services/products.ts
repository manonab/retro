import { supabase } from "@/lib/supabaseClient";
import {
  CategoryLite,
  ProductDetail,
  ProductDetailWithSeller,
  ProductImage,
  SellerLite,
} from "@/types/products";

type RawProductDetail = Omit<ProductDetail, "category" | "product_images"> & {
  category: CategoryLite | CategoryLite[] | null;
  product_images: ProductImage[] | null;
};

export async function fetchProductDetailWithSeller(
  slug: string,
): Promise<ProductDetailWithSeller> {
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id, seller_id, title, slug, description, price, currency, condition,
      category_id, rarity, status, created_at, updated_at,
      category:categories ( id, name, slug, icon_key, image_url, banner_url, gradient ),
      product_images ( id, product_id, url, position )
    `,
    )
    .eq("slug", slug)
    .eq("status", "active")
    .order("position", { referencedTable: "product_images", ascending: true })
    .single<RawProductDetail>();

  if (error) throw error;
  if (!data) throw new Error("Not found");

  const category = Array.isArray(data.category)
    ? data.category[0]
    : data.category;

  const { data: seller, error: sellerErr } = await supabase
    .from("profiles")
    .select("user_id, display_name, avatar_url, is_pro")
    .eq("user_id", data.seller_id)
    .single<SellerLite>();

  if (sellerErr && sellerErr.code !== "PGRST116") throw sellerErr;

  return {
    ...data,
    category: category!,
    product_images: data.product_images ?? [],
    seller: seller ?? null,
  };
}
