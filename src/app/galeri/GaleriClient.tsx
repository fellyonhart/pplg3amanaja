"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, Loader2, X } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { AdminLink } from "@/components/ui/AdminLink";
import { useApiList } from "@/lib/use-api-list";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  description: string | null;
  createdAt: string;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export function GaleriClient() {
  const { data: items, isLoading, error } = useApiList<GalleryItem>("/api/gallery");
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  const selected = currentIndex === null ? null : items[currentIndex] ?? null;

  const navigate = (direction: "prev" | "next") => {
    if (currentIndex === null || items.length === 0) return;
    const step = direction === "prev" ? -1 : 1;
    setCurrentIndex((currentIndex + step + items.length) % items.length);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Galeri Kegiatan"
          description="Kumpulan dokumentasi kegiatan kelas PPLG X-3."
          action={<AdminLink tab="galeri" label="Kelola galeri" />}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="flex items-center gap-2 text-sm text-text-secondary" role="status">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat galeri...
          </p>
        ) : items.length === 0 ? (
          <Card variant="bordered">
            <CardContent className="flex flex-col items-center gap-2 py-16 text-text-muted">
              <Images size={36} />
              <p className="text-sm">Belum ada foto di galeri.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <Card
                key={item.id}
                variant="hover"
                padding="none"
                className="cursor-pointer overflow-hidden"
                onClick={() => setCurrentIndex(index)}
              >
                <div className="relative aspect-video overflow-hidden bg-background">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <CardContent className="space-y-1.5 p-4">
                  <h3 className="line-clamp-1 font-semibold text-text-primary">{item.title}</h3>
                  {item.description && (
                    <p className="line-clamp-2 text-sm text-text-secondary">{item.description}</p>
                  )}
                  <p className="text-xs text-text-muted">{formatDate(item.createdAt)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Modal isOpen={!!selected} onClose={() => setCurrentIndex(null)} size="full" showCloseButton={false}>
          {selected && (
            <div className="relative flex h-[80vh] items-center justify-center">
              <button
                onClick={() => navigate("prev")}
                className={cn(
                  "absolute left-2 z-10 rounded-full bg-white/90 p-2 text-slate-900 hover:bg-white",
                  items.length <= 1 && "hidden"
                )}
                aria-label="Gambar sebelumnya"
              >
                <ChevronLeft size={24} />
              </button>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="max-h-[70vh] max-w-full rounded-lg object-contain shadow-2xl"
              />

              <button
                onClick={() => navigate("next")}
                className={cn(
                  "absolute right-2 z-10 rounded-full bg-white/90 p-2 text-slate-900 hover:bg-white",
                  items.length <= 1 && "hidden"
                )}
                aria-label="Gambar selanjutnya"
              >
                <ChevronRight size={24} />
              </button>

              <button
                onClick={() => setCurrentIndex(null)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-2 text-slate-900 hover:bg-white"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>

              <div className="absolute bottom-2 left-1/2 max-w-md -translate-x-1/2 rounded-lg bg-black/70 px-4 py-2 text-center text-white">
                <p className="font-medium">{selected.title}</p>
                {selected.description && <p className="text-sm text-white/80">{selected.description}</p>}
                <p className="text-xs text-white/60">
                  {(currentIndex ?? 0) + 1} / {items.length}
                </p>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AppLayout>
  );
}
