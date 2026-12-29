"use client";

import { ArrowLeft, Check, House } from "lucide-react";
import Link from "next/link";
import { properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { priceLabel } from "@/lib/search";
import { EnquiryForm } from "./enquiry-form";
import { FavouriteButton } from "./favourite-button";
import { Gallery } from "./gallery";
import { PropertyTile } from "./property-tile";
import { ButtonLink } from "./ui/button";
import { Empty, LoadError, Skeleton } from "./ui/states";

export function PropertyDetail({ id }: { id: string }) {
  const { status, rows, error } = useCollection(properties);
  const p = rows.find((x) => x.id === id);

  if (!p) {
    return (
      <div className="mx-auto max-w-[90rem] px-5 pt-12 md:px-10">
        {status === "loading" && <Skeleton className="aspect-[21/10]" />}
        {status === "error" && <LoadError what="this home" detail={error} onRetry={() => properties.reload()} />}
        {status === "ready" && (
          <Empty icon={House} title="This home is no longer listed" body="It may have been sold, let or withdrawn by the agent.">
            <ButtonLink href="/properties/">See all homes</ButtonLink>
          </Empty>
        )}
      </div>
    );
  }

  const similar = rows
    .filter((x) => x.id !== p.id && x.listing === p.listing && x.status !== "Sold")
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 3);

  const facts = [
    ["Bedrooms", p.beds],
    ["Bathrooms", p.baths],
    ["Floor area", `${p.areaSqm} m²`],
    ["Built", p.yearBuilt],
    ["Type", p.type],
    ["Status", p.status],
  ];

  return (
    <article className="mx-auto max-w-[90rem] px-5 pt-6 md:px-10">
      <Link href="/properties/" className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All homes
      </Link>
      <div className="mb-8 mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 className="text-5xl md:text-7xl">{p.title}</h1>
          <p className="mt-3 text-lg text-muted">{p.city}, {p.country}</p>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-2xl font-medium tabular-nums">{priceLabel(p)}</p>
          <FavouriteButton id={p.id} title={p.title} className="border border-line-strong" />
        </div>
      </div>

      <Gallery images={p.images} title={p.title} />

      <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_24rem] xl:gap-24">
        <div>
          <p className="max-w-2xl font-display text-3xl leading-snug">{p.summary}</p>
          <div className="mt-6 max-w-[65ch] space-y-4 text-lg leading-relaxed text-muted">
            {p.description.split(/\n+/).map((para) => <p key={para}>{para}</p>)}
          </div>
          <dl className="mt-12 grid grid-cols-2 border-t border-ink sm:grid-cols-3">
            {facts.map(([term, value]) => (
              <div key={term} className="border-b border-line py-4 pr-4">
                <dt className="text-sm text-muted">{term}</dt>
                <dd className="mt-0.5 font-display text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          {p.features.length > 0 && (
            <>
              <h2 className="mt-12 text-3xl">What it has</h2>
              <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {p.features.map((x) => (
                  <li key={x} className="flex items-center gap-3"><Check className="size-4 text-accent" aria-hidden /> {x}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <aside className="border-t-4 border-accent bg-surface p-6 lg:sticky lg:top-6 lg:self-start">
          {p.status === "Sold" ? (
            <>
              <h2 className="text-3xl">This home has sold</h2>
              <p className="mt-3 text-muted">Similar homes are listed below.</p>
            </>
          ) : (
            <EnquiryForm property={p} />
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-4xl">Near this price</h2>
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((x) => <PropertyTile key={x.id} property={x} />)}
          </div>
        </section>
      )}
    </article>
  );
}
