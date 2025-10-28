"use client";

import { useQuery } from "@tanstack/react-query";
import { checkoutKeys } from "@/features/checkout/key";
import { getOrCreateCartId } from "@/lib/services/cart";
import { getAuthUser } from "@/lib/services/auth";

export function useCartId(userId: string | null) {
    return useQuery({
        queryKey: checkoutKeys.cartId(userId),
        enabled: !!userId,
        queryFn: async () => {
            const user = await getAuthUser();
            if (!user) throw new Error("NO_AUTH");
            return getOrCreateCartId(user.id);
        },
        staleTime: 60_000,
    });
}