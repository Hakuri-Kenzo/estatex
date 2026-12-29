import Link from "next/link";
import { seedProperties } from "@/lib/seed";
import { priceLabel, propertyHref } from "@/lib/search";
import type { Property } from "@/lib/types";
import { cx } from "@/lib/utils";
import { FavouriteButton } from "./favourite-button";
import { Photo } from "./ui/photo";

export const seededIds = new Set(seedProperties.map((p) => p.id));

export function PropertyTile({ property: p, large }: { property: Property; large?: boolean }) {
  return (
    <article className={cx("group relative", large && "sm:col-span-2")}>
      <div className={cx("relative overflow-hidden", large ? "aspect-[16/10]" : "aspect-[4/3] sm:aspect-[4/5]")}>
        <Photo
          src={p.images[0] ?? ""}
          alt={`${p.title}, ${p.city}`}
          sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
          className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        {p.status !== "Available" && (
          <p className="absolute bottom-0 left-0 bg-ink px-3 py-1.5 text-sm font-medium text-white">{p.status}</p>
        )}
      </div>
      <div className="flex items-start justify-between gap-6 pt-4">
        <div>
          <h3 className="text-2xl">
            <Link href={propertyHref(p.id, seededIds)} className="after:absolute after:inset-0">
              {p.title}
            </Link>
          </h3>
          <p className="mt-1 text-muted">
            {p.city}, {p.country}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-medium tabular-nums">{priceLabel(p)}</p>
          <p className="mt-1 text-muted">
            {p.beds} bed, {p.areaSqm} m²
          </p>
        </div>
      </div>
      <FavouriteButton id={p.id} title={p.title} className="absolute right-0 top-0" />
    </article>
  );
}
