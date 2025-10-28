"use client";

import { useQuery } from "@tanstack/react-query";
import { checkoutKeys } from "@/features/checkout/key";
import { fetchCartProductIds } from "@/lib/services/cart";

export function useCartProductIds(cartId: string | null) {
    return useQuery({
        queryKey: checkoutKeys.productIds(cartId),
        enabled: !!cartId,
        queryFn: () => fetchCartProductIds(cartId!),
    });
}