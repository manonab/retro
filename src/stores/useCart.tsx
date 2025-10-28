"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "@/lib/supabaseClient";
import {getOrCreateCartId} from "@/lib/services/cart";
import {CartItem, CartState} from "@/types/cart";


function mergeUnique(a: CartItem[], b: CartItem[]): CartItem[] {
  const s = new Set<string>(a.map((x) => x.product_id));
  b.forEach((x) => s.add(x.product_id));
  return Array.from(s).map((product_id) => ({ product_id }));
}

async function getUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user ?? null;
}



export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: async (product_id: string) => {
          set({ items: mergeUnique(get().items, [{ product_id }]) });
          const user = await getUser();
        if (!user) return;
        const cartId = await getOrCreateCartId(user.id);
        const { error } = await supabase
          .from("cart_items")
          .upsert([{ cart_id: cartId, product_id }], {
            onConflict: "cart_id,product_id",
            ignoreDuplicates: true,
          });
        if (error) throw error;
      },

      remove: async (product_id: string) => {
          set({
          items: get().items.filter((it) => it.product_id !== product_id),
        });
        const user = await getUser();
        if (!user) return;
        const cartId = await getOrCreateCartId(user.id);

        const { error } = await supabase
          .from("cart_items")
          .delete()
          .match({ cart_id: cartId, product_id });
        if (error) throw error;
      },

      clear: async () => {
          set({ items: [] });
        const user = await getUser();
        if (!user) return;
        const cartId = await getOrCreateCartId(user.id);

        const { error } = await supabase
          .from("cart_items")
          .delete()
          .eq("cart_id", cartId);
        if (error) throw error;
      },

      count: () => get().items.length,

      syncToServer: async ({
        mergeOnSync = false,
        clearLocalAfterSync = false,
      } = {}) => {
        const user = await getUser();
        if (!user) return; // pas connecté => on ne fait rien

        const local = get().items;
        if (!mergeOnSync && local.length === 0) return;

        const cartId = await getOrCreateCartId(user.id);

        let desired: CartItem[] = local;
        if (mergeOnSync) {
          const { data: serverItems, error: e3 } = await supabase
            .from("cart_items")
            .select("product_id")
            .eq("cart_id", cartId);
          if (e3) throw e3;
          desired = mergeUnique((serverItems ?? []) as CartItem[], local);
        }
        if (desired.length) {
          const rows = desired.map((it) => ({
            cart_id: cartId,
            product_id: it.product_id,
          }));
          const { error: upErr } = await supabase
            .from("cart_items")
            .upsert(rows, {
              onConflict: "cart_id,product_id",
              ignoreDuplicates: true,
            });
          if (upErr) throw upErr;
        }
        if (clearLocalAfterSync) {
          set({ items: [] });
        }
      },
    }),
    { name: "cart_v1" },
  ),
);
