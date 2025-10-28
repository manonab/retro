export const checkoutKeys = {
    cartId: (userId: string | null) => ["cart","id", userId ?? "nil"] as const,
    productIds: (cartId: string | null) => ["cart","productIds", cartId ?? "nil"] as const,
    products: (ids: string[]) => ["cart","products", ...ids.slice().sort()] as const,
};
