"use client";

import { supabase } from "@/lib/supabaseClient";
import type { ProductRow } from "@/types/products";

export async function getOrCreateCartId(userId: string): Promise<string> {
    const { data: existing, error: e1 } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

    if (e1) throw e1;
    if (existing?.id) return existing.id as string;

    const { data: created, error: e2 } = await supabase
        .from("carts")
        .insert({ user_id: userId })
        .select("id")
        .single();

    if (e2) throw e2;
    return created.id as string;
}


export async function fetchCartProductIds(cartId: string): Promise<string[]> {
    const { data, error } = await supabase
        .from("cart_items")
        .select("product_id")
        .eq("cart_id", cartId);

    if (error) throw error;

    return (data ?? [])
        .map((r: { product_id: string | null }) => r.product_id)
        .filter((v): v is string => Boolean(v));
}

export async function fetchProductsByIds(ids: string[]): Promise<ProductRow[]> {
    if (!ids.length) return [];

    const { data, error } = await supabase
        .from("products")
        .select(
            `
      id, slug, title, price, currency, status,
      product_images ( url, position )
    `
        )
        .in("id", ids);

    if (error) throw error;

    return (data ?? []) as unknown as ProductRow[];
}
