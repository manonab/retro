"use client";

import { FormEvent, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/TextArea";
import { Button } from "@/components/ui/Button";
import {
  PRODUCT_CONDITIONS,
  PRODUCT_STATUSES,
  PRODUCT_RARITIES,
  type ProductCondition,
  type ProductRarity,
  type ProductStatus,
  type CategoryLite,
  InitialProductFormValues,
  ProductImage,
} from "@/types/products";

type Props = {
  categories: CategoryLite[];
  initialValues: InitialProductFormValues;
  isSubmitting?: boolean;
  mode: "create" | "edit";
  onSubmit: (values: InitialProductFormValues) => Promise<void> | void;
};

export default function ProductForm({
  mode,
  initialValues,
  categories,
  isSubmitting,
  onSubmit,
}: Props) {
  const [title, setTitle] = useState<string>(initialValues.title);
  const [description, setDescription] = useState<string>(
    initialValues.description ?? "",
  );
  const [price, setPrice] = useState<string>(String(initialValues.price ?? ""));
  const [currency, setCurrency] = useState<string>(
    initialValues.currency ?? "EUR",
  );
  const [categoryId, setCategoryId] = useState<number>(
    initialValues.category_id,
  );
  const [rarity, setRarity] = useState<ProductRarity>(initialValues.rarity);
  const [condition, setCondition] = useState<ProductCondition>(
    initialValues.condition,
  );
  const [status, setStatus] = useState<ProductStatus>(initialValues.status);
  const [newFiles, setNewFiles] = useState<File[]>(
    initialValues.new_images ?? [],
  );

  const [existingImages] = useState<ProductImage[] | undefined>(
    initialValues.existing_images,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return alert("Titre requis");
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum)) return alert("Prix invalide");
    if (!PRODUCT_CONDITIONS.includes(condition))
      return alert("Condition invalide");
    if (!PRODUCT_STATUSES.includes(status)) return alert("Statut invalide");
    if (rarity && !PRODUCT_RARITIES.includes(rarity))
      return alert("Rareté invalide");

    await onSubmit({
      title,
      description,
      price: priceNum,
      currency,
      category_id: categoryId,
      rarity: rarity,
      condition,
      status,
      new_images: newFiles,
      existing_images: existingImages,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Titre
        </label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Console rétro..."
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Description
        </label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Décrivez votre produit..."
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label htmlFor="price" className="block text-sm font-medium mb-1">
            Prix
          </label>
          <Input
            id="price"
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="currency" className="block text-sm font-medium mb-1">
            Devise
          </label>
          <Input
            id="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium mb-1">
          Catégorie
        </label>
        <select
          id="category"
          className="w-full border rounded px-3 py-2 bg-background"
          value={categoryId}
          onChange={(e) => setCategoryId(Number(e.target.value))}
        >
          <option value="" disabled>
            — Choisir une catégorie —
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <label htmlFor="condition" className="block text-sm font-medium mb-1">
        État (condition)
      </label>
      <select
        id="condition"
        className="w-full border rounded px-3 py-2 bg-background"
        value={condition}
        onChange={(e) => setCondition(e.target.value as ProductCondition)}
      >
        <option value="" disabled>
          — Choisir la condition —
        </option>
        {PRODUCT_CONDITIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <span className="block text-sm font-medium mb-1">Statut</span>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <Input
            type="radio"
            name="status"
            value="paused"
            checked={status === "paused"}
            onChange={() => setStatus("paused")}
          />
          Brouillon
        </label>
        <label className="flex items-center gap-2">
          <Input
            type="radio"
            name="status"
            value="active"
            checked={status === "active"}
            onChange={() => setStatus("active")}
          />
          Publier
        </label>
      </div>

      <div>
        <label htmlFor="rarity" className="block text-sm font-medium mb-1">
          Rareté
        </label>
        <select
          id="rarity"
          className="w-full border rounded px-3 py-2 bg-background"
          value={rarity ?? ""}
          onChange={(e) => setRarity(e.target.value as ProductRarity)}
        >
          <option value="" disabled>
            — Choisir la rareté —
          </option>
          {PRODUCT_RARITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="images" className="block text-sm font-medium mb-1">
          Images
        </label>
        <Input
          id="images"
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
        />
        <p className="text-xs text-muted-foreground mt-1">
          Ajoute au moins 1 image. La première sera l’aperçu.
        </p>
      </div>

      <Button type="submit" disabled={!!isSubmitting}>
        {isSubmitting
          ? mode === "create"
            ? "Création..."
            : "Enregistrement..."
          : mode === "create"
            ? "Publier l’annonce"
            : "Enregistrer"}
      </Button>
    </form>
  );
}
