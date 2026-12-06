"use client";

import Image from "next/image";
import { ChevronRight } from "lucide-react";

interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  description?: string;
}

export function RecentGallery() {
  // Mock data - will be replaced with real data from API
  const items: GalleryItem[] = [
    {
      id: "1",
      title: "Kegiatan Belajar Mengajar",
      imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop",
      description: "Dokumentasi kegiatan belajar mengajar di kelas",
    },
    {
      id: "2",
      title: "Praktik Laboratorium Komputer",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop",
      description: "Siswa sedang praktik pemrograman di lab komputer",
    },
    {
      id: "3",
      title: "Kunjungan Industri",
      imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=300&fit=crop",
      description: "Kunjungan ke perusahaan teknologi terkemuka",
    },
  ];

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text-primary">Galeri Terbaru</h3>
        <a href="/galeri" className="text-sm text-primary hover:text-primary-hover font-medium flex items-center gap-1">
          Lihat semua <ChevronRight size={14} />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 p-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative aspect-video rounded-xl overflow-hidden"
          >
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <h4 className="font-medium">{item.title}</h4>
              <p className="text-xs text-white/80 line-clamp-1">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
