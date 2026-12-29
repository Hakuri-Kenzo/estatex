"use client";

import { Heart } from "lucide-react";
import { favourites, properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { PropertyTile } from "./property-tile";
import { ButtonLink } from "./ui/button";
import { Empty, LoadError, LoadingRows } from "./ui/states";

export function SavedHomes() {
  const ids = usePersisted(favourites);
  const { status, rows, error } = useCollection(properties);
  if (status === "loading") return <LoadingRows />;
  if (status === "error") return <LoadError what="your saved homes" detail={error} onRetry={() => properties.reload()} />;
  const saved = rows.filter((p) => ids.includes(p.id));
  if (!saved.length)
    return (
      <Empty icon={Heart} title="Nothing saved yet" body="Press the heart on any home to keep it here and compare later.">
        <ButtonLink href="/properties/">Browse homes</ButtonLink>
      </Empty>
    );
  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {saved.map((p) => <PropertyTile key={p.id} property={p} />)}
    </div>
  );
}
