"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { ToastType, useToast } from "@/components/ui/Toast";
import { NewProductInput } from "@/types/products";

const slugify = (slug: string) =>
  slug
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function extFromMime(mime: string): string {
  const m = (mime || "").toLowerCase();
  if (m.includes("jpeg") || m.includes("jpg")) return "jpg";
  if (m.includes("png")) return "png";
  if (m.includes("webp")) return "webp";
  if (m.includes("gif")) return "gif";
  return "bin";
}

function sanitizeSegment(s: string) {
  return (s || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "") // pas de -/. au bord
    .slice(0, 64);
}

function safeUUID() {
  try {
    return crypto.randomUUID();
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productInput: NewProductInput) => {
      const {
        data: { user },
        error: uErr,
      } = await supabase.auth.getUser();
      if (uErr) throw uErr;
      if (!user) throw new Error("Vous devez être connecté·e.");

      const slug = `${slugify(productInput.title)}-${Math.random().toString(36).slice(2, 7)}`;

      const { data: product, error: iErr } = await supabase
        .from("products")
        .insert({
          seller_id: user.id,
          title: productInput.title,
          slug,
          description: productInput.description ?? null,
          price: productInput.price,
          currency: productInput.currency,
          condition: productInput.condition,
          category_id: productInput.category_id,
          rarity: productInput.rarity,
          status: productInput.status,
        })
        .select("*")
        .single();
      if (iErr) throw iErr;

      const bucket = "product-images";
      const uploadedKeys: string[] = [];

      try {
        if (productInput.images?.length) {
          const rows: { product_id: string; url: string; position: number }[] =
            [];

          let pos = 1;
          for (const file of productInput.images) {
            const dir = sanitizeSegment(product.id);
            const ext = extFromMime(file.type);
            const name = sanitizeSegment(`${Date.now()}_${safeUUID()}.${ext}`);
            if (!dir || !name)
              throw new Error("Impossible de générer une clé d’upload sûre");

            const key = `${dir}/${name}`;

            const { data: upData, error: upErr } = await supabase.storage
              .from(bucket)
              .upload(key, file, {
                upsert: false,
                contentType: file.type || "application/octet-stream",
                cacheControl: "3600",
              });
            if (upErr) throw upErr;

            uploadedKeys.push(key);

            const { data: pub } = supabase.storage
              .from(bucket)
              .getPublicUrl(upData.path);
            rows.push({
              product_id: product.id,
              url: pub.publicUrl,
              position: pos++,
            });
          }

          const { error: imgErr } = await supabase
            .from("product_images")
            .insert(rows);
          if (imgErr) throw imgErr;
        }

        return product;
      } catch (err) {
        if (uploadedKeys.length) {
          await supabase.storage
            .from(bucket)
            .remove(uploadedKeys)
            .catch(() => {});
        }
        throw err;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct({
  productId,
  userId,
  productTitle,
  onDeletedAction,
}: {
  productId: string;
  userId: string;
  productTitle?: string;
  onDeletedAction: () => void;
}) {
  const { openToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["delete-product", productId],
    mutationFn: async () => {
      if (!productId) throw new Error("productId manquant");
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["my-products", userId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["productById", productId],
      });
      openToast({
        type: ToastType.SUCCESS,
        description: productTitle
          ? `"${productTitle}" a été supprimée.`
          : `Annonce supprimée.`,
      });
      onDeletedAction?.();
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      openToast({
        type: ToastType.ERROR,
        description: `Erreur de suppression : ${message}`,
      });
    },
  });
}
