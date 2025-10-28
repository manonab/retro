"use client";

import { useQuery } from "@tanstack/react-query";
import { checkoutKeys } from "@/features/checkout/key";
import { fetchProductsByIds } from "@/lib/services/cart";
import type { ProductRow } from "@/types/products";

export function useCartProducts(ids: string[]) {
    return useQuery({
        queryKey: checkoutKeys.products(ids),
        enabled: ids.length > 0,
        queryFn: () => fetchProductsByIds(ids),
        select: (rows: ProductRow[]) =>
            rows.slice().sort((a, b) => (a.title || "").localeCompare(b.title || "")),
    });
}