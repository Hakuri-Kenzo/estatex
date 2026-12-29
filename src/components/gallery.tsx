"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog } from "./ui/dialog";
import { Photo } from "./ui/photo";
import { cx } from "@/lib/utils";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const total = images.length;
  const current = Math.min(index, Math.max(0, total - 1));
  const step = (by: number) => setIndex((i) => (i + by + total) % total);

  useEffect(() => {
    if (!open || total < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % total);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, total]);

  const stage = (sizes: string, className: string) => (
    <div className={cx("relative overflow-hidden bg-wash", className)}>
      <AnimatePresence initial={false}>
        <motion.div key={current} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
          <Photo src={images[current] ?? ""} alt={`${title}, photo ${current + 1} of ${total}`} sizes={sizes} priority className="size-full" />
        </motion.div>
      </AnimatePresence>
      {total > 1 && (
        <div className="absolute bottom-0 right-0 flex bg-white text-ink">
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="grid size-12 cursor-pointer place-items-center hover:bg-wash">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <p className="grid min-w-14 place-items-center text-sm tabular-nums" aria-live="polite">{current + 1} / {total}</p>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} className="grid size-12 cursor-pointer place-items-center hover:bg-wash">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="relative">
        {stage("100vw", "aspect-[4/3] md:aspect-[21/10]")}
        <button type="button" onClick={() => setOpen(true)} className="absolute bottom-0 left-0 flex min-h-12 cursor-pointer items-center gap-2 bg-white px-4 text-sm font-medium hover:bg-wash">
          <Expand className="size-4" aria-hidden /> Enlarge
        </button>
      </div>
      {total > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto p-1">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === current}
                onClick={() => setIndex(i)}
                className={cx("block h-16 w-24 cursor-pointer outline-offset-2", i === current ? "outline-2 outline-accent" : "opacity-75 hover:opacity-100")}
              >
                <Photo src={src} alt="" sizes="96px" className="size-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title={title} wide>
        {stage("(min-width: 800px) 768px, 100vw", "aspect-[4/3]")}
        {total > 1 && <p className="mt-3 hidden text-sm text-muted md:block">Use the left and right arrow keys to move between photos.</p>}
      </Dialog>
    </div>
  );
}
