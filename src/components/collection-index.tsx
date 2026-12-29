"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { priceLabel, propertyHref } from "@/lib/search";
import { seededIds } from "./property-tile";
import { Photo } from "./ui/photo";

/** A register of homes: pointing at a line brings up its photograph. */
export function CollectionIndex() {
  const { rows } = useCollection(properties);
  const list = [...rows].filter((p) => p.status !== "Sold").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const [activeId, setActiveId] = useState("");
  const active = list.find((p) => p.id === activeId) ?? list[0];

  return (
    <section className="mx-auto max-w-[90rem] px-5 pt-28 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-4xl md:text-5xl">New to the market</h2>
        <Link href="/properties/" className="py-2 font-medium text-accent underline underline-offset-4 hover:text-accent-strong">
          See all {rows.length} homes
        </Link>
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.35fr_1fr]">
        <ul className="border-t border-ink">
          {list.map((p) => (
            <li key={p.id} className="border-b border-line">
              <Link
                href={propertyHref(p.id, seededIds)}
                onMouseEnter={() => setActiveId(p.id)}
                onFocus={() => setActiveId(p.id)}
                className="group grid grid-cols-[5.5rem_1fr] items-center gap-x-5 gap-y-1 py-4 sm:grid-cols-[5.5rem_1.3fr_1fr_8.5rem] lg:grid-cols-[1.3fr_1fr_8.5rem] lg:py-5"
              >
                <Photo src={p.images[0] ?? ""} alt="" sizes="90px" className="row-span-3 h-[4.6rem] w-full sm:row-span-1 lg:hidden" />
                <span className="font-display text-2xl underline-offset-[6px] group-hover:underline">{p.title}</span>
                <span className="text-muted">
                  {p.city}, {p.country}
                </span>
                <span className="font-medium tabular-nums sm:text-right">{priceLabel(p)}</span>
              </Link>
            </li>
          ))}
        </ul>
        {active && (
          <div className="relative hidden overflow-hidden lg:block" aria-hidden>
            <AnimatePresence initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
              >
                <Photo src={active.images[0] ?? ""} alt="" sizes="40vw" className="size-full" />
                <p className="absolute inset-x-0 bottom-0 bg-ink/80 p-5 text-white">{active.summary}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
