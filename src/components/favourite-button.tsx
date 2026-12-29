"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { favourites } from "@/lib/data";
import { toggleId, usePersisted } from "@/lib/persisted";
import { cx } from "@/lib/utils";
import { toast } from "./ui/toast";

export function FavouriteButton({ id, title, className }: { id: string; title: string; className?: string }) {
  const saved = usePersisted(favourites).includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      onClick={() => toast(toggleId(favourites, id) ? `${title} saved` : `${title} removed from saved homes`)}
      className={cx("grid size-11 cursor-pointer place-items-center bg-white text-ink hover:bg-wash", className)}
    >
      <motion.span key={String(saved)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
        <Heart className={cx("size-5", saved && "fill-accent text-accent")} aria-hidden />
      </motion.span>
    </button>
  );
}
