"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu } from "lucide-react";
import { useState } from "react";
import { favourites } from "@/lib/data";
import { usePersisted } from "@/lib/persisted";
import { cx } from "@/lib/utils";
import { Dialog } from "./ui/dialog";

const links = [
  { href: "/properties/?listing=sale", label: "Buy" },
  { href: "/properties/?listing=rent", label: "Rent" },
  { href: "/properties/", label: "All homes" },
  { href: "/admin/", label: "Agent workspace" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const saved = usePersisted(favourites).length;
  const overHero = pathname === "/";

  return (
    <header
      className={cx(
        "z-30 w-full",
        overHero ? "absolute inset-x-0 top-0 text-white" : "relative border-b border-line bg-paper",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between px-5 md:px-10">
        <Link href="/" className="font-display text-2xl tracking-tight">
          EstateX
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 md:gap-7">
          <ul className="hidden gap-7 md:flex">
            {links.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="py-3 text-[0.95rem] underline-offset-8 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/favourites/"
            aria-label={`Saved homes: ${saved}`}
            className="flex min-h-11 items-center gap-2 px-2 text-[0.95rem] underline-offset-8 hover:underline"
          >
            <Heart className="size-[1.15rem]" aria-hidden />
            <span className="tabular-nums">{saved}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="grid size-11 cursor-pointer place-items-center md:hidden"
          >
            <Menu className="size-6" aria-hidden />
          </button>
        </nav>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Menu" side>
        <ul className="font-display text-3xl">
          {[...links, { href: "/favourites/", label: "Saved homes" }].map((l) => (
            <li key={l.label} className="border-b border-line">
              <Link href={l.href} onClick={() => setOpen(false)} className="block py-4">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </Dialog>
    </header>
  );
}
