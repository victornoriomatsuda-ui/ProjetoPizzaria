"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Plus,
  Upload,
  X,
} from "lucide-react";
import { createProductAction } from "@/actions/products";
import { Category } from "@/lib/types";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface ProductFormProps {
  categories: Category[];
}

export function ProductForm({ categories }: ProductFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [priceValue, setPriceValue] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  async function handleCreateProduct(
    event: React.SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);
      formData.set("price", priceValue.replace(/\D/g, ""));
      if (imageFile) formData.set("file", imageFile);
      const result = await createProductAction(formData);

      if (result.success) {
        setOpen(false);
        form.reset();
        setPriceValue("");
        clearImage();
        router.refresh();
        return;
      }

      setError(result.error || "Não foi possível criar o produto.");
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error && requestError.message
          ? requestError.message
          : "Não foi possível criar o produto.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function formatToBrl(value: string) {
    const numbers = value.replace(/\D/g, "");

    if (!numbers) return "";

    const amount = parseInt(numbers) / 100;

    return amount.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    const formatted = formatToBrl(e.target.value);
    setPriceValue(formatted);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        e.currentTarget.value = "";
        setError("A imagem deve ter no máximo 5 MB.");
        return;
      }

      setError("");
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImagePreview(reader.result);
        }
      };

      reader.readAsDataURL(file);
    }
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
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
      <DialogTrigger className="inline-flex h-9 items-center gap-2 rounded-md bg-[#dc2626] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#b91c1c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        <Plus className="size-4" aria-hidden="true" />
        Novo produto
      </DialogTrigger>

      <DialogContent
        className="flex max-h-[90vh] flex-col gap-0 overflow-y-auto rounded-md border border-[#e5e7eb] bg-white p-0 text-[#18181b] sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-[#e5e7eb] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <DialogTitle className="font-heading text-2xl font-bold tracking-tight text-[#18181b]">
              Criar produto
            </DialogTitle>
            <DialogDescription className="text-sm text-[#52525b]">
              Preencha os dados do novo produto.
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

        <form onSubmit={handleCreateProduct}>
          <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="name"
                className="text-sm font-semibold text-[#18181b]"
              >
                Nome do produto
              </Label>
              <Input
                id="name"
                name="name"
                required
                disabled={isSubmitting}
                className="h-10 rounded-md border-[#e5e7eb] bg-white px-3 text-sm text-[#18181b] placeholder:text-[#71717a] focus-visible:border-[#18181b] focus-visible:ring-0"
                placeholder="Digite o nome do produto"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="price"
                  className="text-sm font-semibold text-[#18181b]"
                >
                  Preço
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="text"
                  inputMode="decimal"
                  required
                  disabled={isSubmitting}
                  className="h-10 rounded-md border-[#e5e7eb] bg-white px-3 font-mono text-sm tabular-nums text-[#18181b] placeholder:font-sans placeholder:text-[#71717a] focus-visible:border-[#18181b] focus-visible:ring-0"
                  placeholder="Ex.: 45,00"
                  value={priceValue}
                  onChange={handlePriceChange}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="category_id"
                  className="text-sm font-semibold text-[#18181b]"
                >
                  Categoria
                </Label>
                <select
                  id="category_id"
                  name="category_id"
                  required
                  disabled={isSubmitting || categories.length === 0}
                  defaultValue=""
                  className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white px-3 text-sm text-[#18181b] outline-none focus-visible:border-[#18181b] focus-visible:ring-3 focus-visible:ring-[#18181b]/10 disabled:cursor-not-allowed disabled:bg-[#f3f4f6] disabled:text-[#71717a]"
                >
                  <option value="" disabled>
                    Selecione uma categoria
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="description"
                className="text-sm font-semibold text-[#18181b]"
              >
                Descrição
              </Label>
              <Input
                id="description"
                name="description"
                required
                disabled={isSubmitting}
                className="h-10 rounded-md border-[#e5e7eb] bg-white px-3 text-sm text-[#18181b] placeholder:text-[#71717a] focus-visible:border-[#18181b] focus-visible:ring-0"
                placeholder="Descreva o produto"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="file"
                className="text-sm font-semibold text-[#18181b]"
              >
                Imagem do produto (JPG ou PNG, até 5 MB)
              </Label>
              {imagePreview ? (
                <div className="relative overflow-hidden rounded-md border border-[#e5e7eb]">
                  <img
                    src={imagePreview}
                    alt="Pré-visualização do produto"
                    className="max-h-56 w-full object-contain"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearImage}
                    disabled={isSubmitting}
                    className="absolute right-2 top-2 bg-destructive"
                  >
                    Remover imagem
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor="file"
                  className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#e5e7eb] bg-[#f3f4f6] px-4 py-6 text-center transition-colors hover:border-[#a1a1aa] focus-within:border-[#18181b] focus-within:ring-3 focus-within:ring-[#18181b]/10"
                >
                  <Upload
                    className="size-7 text-[#52525b]"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-[#27272a]">
                    Clique para selecionar uma imagem
                  </span>
                  <span className="text-xs text-[#71717a]">
                    Arquivos JPG ou PNG de até 5 MB
                  </span>
                  <Input
                    id="file"
                    name="file"
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleImageChange}
                    required
                    disabled={isSubmitting}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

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

            {categories.length === 0 && (
              <p
                role="status"
                className="rounded-md border border-[#e5e7eb] bg-[#f3f4f6] p-3 text-sm text-[#52525b]"
              >
                Cadastre uma categoria antes de criar um produto.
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
              disabled={isSubmitting || categories.length === 0}
              className="gap-2 bg-[#3c6e50] text-[#ffffff] hover:bg-[#3b8551]"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Criando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Criar produto
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
