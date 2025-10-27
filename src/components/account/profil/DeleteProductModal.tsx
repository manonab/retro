"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useDeleteProduct } from "@/mutations/products/useProduct";
import { DeleteProductModalProps } from "@/types/products";

export default function DeleteProductModal({
  productId,
  userId,
  productTitle,
  trigger,
  onDeletedAction,
}: DeleteProductModalProps) {
  const [open, setOpen] = useState<boolean>(false);

  const { mutate, isPending } = useDeleteProduct({
    productId,
    userId,
    productTitle,
    onDeletedAction: () => {
      setOpen(false);
      onDeletedAction?.();
    },
  });

  const handleDelete = () => {
    if (isPending) return;
    mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer cette annonce ?</DialogTitle>
          <DialogDescription>
            {productTitle
              ? `« ${productTitle} » sera définitivement supprimée. Cette action est irréversible.`
              : "Cette annonce sera définitivement supprimée. Cette action est irréversible."}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            disabled={isPending}
            onClick={() => setOpen(false)}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? "Suppression..." : "Supprimer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
