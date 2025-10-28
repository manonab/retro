export type CartItem = { product_id: string };

export type CartState = {
    items: CartItem[];
    add: (product_id: string) => Promise<void>;
    remove: (product_id: string) => Promise<void>;
    clear: () => Promise<void>;
    count: () => number;
    syncToServer: (opts?: {
        mergeOnSync?: boolean;
        clearLocalAfterSync?: boolean;
    }) => Promise<void>;
};
