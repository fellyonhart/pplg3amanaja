"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, FolderOpen, Loader2, X } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { AdminLink } from "@/components/ui/AdminLink";
import { useApiList } from "@/lib/use-api-list";

interface KaryaItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  author: string;
  link: string | null;
}

export function KaryaClient() {
  const { data: items, isLoading, error } = useApiList<KaryaItem>("/api/karya");
  const [selected, setSelected] = useState<KaryaItem | null>(null);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Karya Siswa"
          description="Showcase proyek dan karya siswa PPLG X-3."
          action={<AdminLink tab="karya" label="Kelola karya" />}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="flex items-center gap-2 text-sm text-text-secondary" role="status">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat karya...
          </p>
        ) : items.length === 0 ? (
          <Card variant="bordered">
            <CardContent className="flex flex-col items-center gap-2 py-16 text-text-muted">
              <FolderOpen size={36} />
              <p className="text-sm">Belum ada karya.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card
                key={item.id}
                variant="hover"
                padding="none"
                className="cursor-pointer overflow-hidden"
                onClick={() => setSelected(item)}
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
                <CardContent className="space-y-2 p-4">
                  <h3 className="line-clamp-1 font-semibold text-text-primary">{item.title}</h3>
                  {item.description && (
                    <p className="line-clamp-2 text-sm text-text-secondary">{item.description}</p>
                  )}
                  <p className="border-t border-border pt-2 text-sm text-text-muted">Oleh {item.author}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Modal isOpen={!!selected} onClose={() => setSelected(null)} size="lg" showCloseButton={false}>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-text-primary">{selected.title}</h2>
                  <p className="text-sm text-text-secondary">Oleh {selected.author}</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-2 text-text-muted transition-colors hover:bg-background hover:text-text-primary"
                  aria-label="Tutup"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="relative aspect-video overflow-hidden rounded-xl bg-background">
                <Image src={selected.imageUrl} alt={selected.title} fill unoptimized className="object-cover" />
              </div>

              {selected.description && <p className="text-text-secondary">{selected.description}</p>}

              {selected.link && (
                <a
                  href={selected.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  <ExternalLink size={16} />
                  Buka karya
                </a>
              )}
            </div>
          )}
        </Modal>
      </div>
    </AppLayout>
  );
}
