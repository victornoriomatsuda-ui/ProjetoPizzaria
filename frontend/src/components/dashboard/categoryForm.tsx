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
} from "../ui/dialog";
import { AlertCircle, LoaderCircle, Plus, X } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { createCategoryAction } from "@/actions/categories";
import { useRouter } from "next/navigation";

export function CategoryForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  async function handleCreateCategory(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const result = await createCategoryAction(formData);

      if (result.success) {
        setOpen(false);
        form.reset();
        router.refresh();
        return;
      }

      setError(result.error || "Não foi possível criar a categoria.");
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error && requestError.message
          ? requestError.message
          : "Não foi possível criar a categoria.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting && !nextOpen) return;
        setOpen(nextOpen);
        if (nextOpen) setError("");
      }}
    >
      <DialogTrigger className="inline-flex h-9 items-center gap-2 rounded-md bg-[#dc2626] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#b91c1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        <Plus className="size-4" aria-hidden="true" />
        Nova categoria
      </DialogTrigger>

      <DialogContent
        className="max-h-[90vh] gap-0 overflow-y-auto rounded-md border border-[#e5e7eb] bg-white p-0 text-[#18181b] sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-[#e5e7eb] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-1">
            <DialogTitle className="font-heading text-lg font-bold text-[#18181b]">
              Nova categoria
            </DialogTitle>
            <DialogDescription className="text-sm text-[#52525b]">
              Adicione uma categoria para organizar o cardápio.
            </DialogDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Fechar"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
            className="shrink-0 text-[#52525b] hover:bg-[#f3f4f6] hover:text-[#18181b]"
          >
            <X className="size-5" />
          </Button>
        </DialogHeader>

        <form onSubmit={handleCreateCategory}>
          <div className="flex flex-col gap-2 px-5 py-5 sm:px-6">
            <Label
              htmlFor="category-name"
              className="text-sm font-semibold text-[#18181b]"
            >
              Nome da categoria
            </Label>
            <Input
              id="category-name"
              name="name"
              required
              maxLength={60}
              disabled={isSubmitting}
              className="border-[#d4d4d8] bg-white text-[#18181b] placeholder:text-[#71717a] focus-visible:ring-[#dc2626]/30"
              placeholder="Ex.: Sobremesas"
            />
            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                {error}
              </p>
            )}
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row justify-end rounded-b-md border-[#e5e7eb] bg-[#f3f4f6] px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
              className="border-[#e5e7eb] bg-white text-[#27272a] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-2 bg-[#3c6e50] text-[#ffffff] hover:bg-[#3b8551]"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Salvando...
                </>
              ) : (
                "Salvar categoria"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
