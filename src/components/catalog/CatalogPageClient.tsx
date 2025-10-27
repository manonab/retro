"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCategoryCatalog } from "@/queries/useCatalog";
import type {
  CatalogData,
  ProductDetailWithSeller,
  ProductImageLite,
} from "@/types/products";
import CategoryHeroVHS from "@/components/categories/CategoryHeroSection";
import ProductCardVHS from "@/components/product/ProductCardVHS";
import { Button } from "@/components/ui/Button";

const normalizeString = (s: string) =>
  (s ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function isCatalogData(x: unknown): x is CatalogData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  const cat = o.category as Record<string, unknown> | undefined;
  const products = o.products as unknown;
  const total = o.total;
  const pageSize = o.pageSize;

  const categoryOk =
    !!cat &&
    typeof cat.id === "number" &&
    typeof cat.name === "string" &&
    typeof cat.slug === "string";

  const productsOk = Array.isArray(products);

  const numbersOk =
    typeof total === "number" &&
    Number.isFinite(total) &&
    typeof pageSize === "number" &&
    Number.isFinite(pageSize);

  return categoryOk && productsOk && numbersOk;
}

function getCoverUrl(product: ProductDetailWithSeller): string | undefined {
  const images =
    (product as unknown as { product_images?: ProductImageLite[] })
      .product_images ?? [];
  if (!Array.isArray(images) || images.length === 0) return undefined;

  const sorted = [...images].sort(
    (imgA, imgB) => (imgA?.position ?? 0) - (imgB?.position ?? 0),
  );

  return sorted[0]?.url ?? undefined;
}

type CatalogPageClientProps = {
  slug: string;
};

export default function CatalogPageClient({ slug }: CatalogPageClientProps) {
  const [page, setPage] = useState<number>(1);
  const [searchQuery] = useState<string>("");

  const { data, isLoading, error } = useCategoryCatalog(slug);

  const category = isCatalogData(data) ? data.category : null;

  const allProducts = useMemo<ProductDetailWithSeller[]>(
    () =>
      isCatalogData(data) ? (data.products as ProductDetailWithSeller[]) : [],
    [data],
  );

  const safePageSize =
    isCatalogData(data) && data.pageSize > 0 ? data.pageSize : 24;

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeString(searchQuery.trim());
    if (!normalizedQuery) return allProducts;

    return allProducts.filter((p) => {
      const title = normalizeString(String(p?.title ?? ""));
      const slugNormalized = normalizeString(p?.slug ?? "");
      return (
        title.includes(normalizedQuery) ||
        slugNormalized.includes(normalizedQuery)
      );
    });
  }, [allProducts, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / safePageSize),
  );
  const startIndex = (page - 1) * safePageSize;
  const currentPageItems = filteredProducts.slice(
    startIndex,
    startIndex + safePageSize,
  );
  const hasProducts = currentPageItems.length > 0;

  if (isLoading) {
    return <div className="container mx-auto px-4 py-10">Chargement…</div>;
  }
  if (error || !category) {
    return (
      <div className="container mx-auto px-4 py-10">Catégorie introuvable</div>
    );
  }

  return (
    <div className="min-h-screen bg-retro relative">
      <div
        className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 -rotate-2 -z-10 h-14 w-[120%] opacity-70"
        style={{ background: "var(--retro-gradient)" }}
        aria-hidden="true"
      />

      <CategoryHeroVHS category={category} total={filteredProducts.length} />

      <div className="container mx-auto px-4 pt-4 pb-2">
        <div className="rounded-2xl border border-border bg-card/80 backdrop-blur p-3 md:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_8px_22px_rgba(0,0,0,.06)]">
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
            <div className="md:ml-auto text-sm text-muted-foreground">
              {filteredProducts.length} article
              {filteredProducts.length > 1 ? "s" : ""} • Page {page}/
              {totalPages}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-14">
        {!hasProducts ? (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">Aucun produit trouvé.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {currentPageItems.map((product) => (
              <ProductCardVHS
                key={product.id}
                product={product}
                cover={getCoverUrl(product)}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            className="mt-10 flex items-center justify-center gap-3"
            aria-label="Pagination"
          >
            <Button
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-border hover:bg-[hsl(var(--background-alt))] disabled:opacity-50 transition-colors"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              type="button"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Précédent
            </Button>

            <span className="inline-flex items-center px-3 py-2 rounded-lg bg-white border border-border text-sm">
              {page} / {totalPages}
            </span>

            <Button
              className="btn-sticker"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              type="button"
            >
              Suivant{" "}
              <ChevronRight className="ml-1 w-4 h-4" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>

      <div
        className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 rotate-1 -z-10 h-14 w-[115%] opacity-70"
        style={{ background: "var(--retro-gradient-alt)" }}
        aria-hidden="true"
      />
    </div>
  );
}
