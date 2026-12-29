"use client";

import Link from "next/link";
import { useState } from "react";
import { House, Pencil, Plus, Trash2 } from "lucide-react";
import { favourites, properties } from "@/lib/data";
import { priceLabel, propertyHref } from "@/lib/search";
import type { Property } from "@/lib/types";
import { seededIds } from "../property-tile";
import { Button } from "../ui/button";
import { Confirm, Dialog } from "../ui/dialog";
import { inputClass } from "../ui/field";
import { Photo } from "../ui/photo";
import { Empty } from "../ui/states";
import { withToast } from "../ui/toast";
import { PropertyForm } from "./property-form";

export function PropertyManager({ rows }: { rows: Property[] }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Property | "new" | null>(null);
  const [removing, setRemoving] = useState<Property | null>(null);
  const shown = rows
    .filter((p) => `${p.title} ${p.city} ${p.country}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <input type="search" aria-label="Find a property" placeholder="Find by name or place" className={`${inputClass} max-w-sm flex-1`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden /> Add property</Button>
      </div>
      {shown.length === 0 && <Empty icon={House} title={query ? "No property by that name" : "No properties yet"} body={query ? "Check the spelling or clear the search." : "Add the first one to publish it on the site."} />}
      <ul className="border-t border-ink">
        {shown.map((p) => (
          <li key={p.id} className="grid grid-cols-[5rem_1fr] items-center gap-x-5 gap-y-2 border-b border-line py-4 md:grid-cols-[5rem_1.4fr_1fr_8rem_auto]">
            <Photo src={p.images[0] ?? ""} alt="" sizes="80px" className="h-14 w-20" />
            <div>
              <Link href={propertyHref(p.id, seededIds)} className="font-display text-xl underline-offset-4 hover:underline">{p.title}</Link>
              <p className="text-sm text-muted">{p.city}, {p.country}</p>
            </div>
            <p className="col-start-2 tabular-nums md:col-start-auto">{priceLabel(p)}</p>
            <p className="col-start-2 text-muted md:col-start-auto">{p.status}</p>
            <div className="col-start-2 -ml-3 flex md:col-start-auto md:ml-0">
              <Button look="quiet" small onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`}><Pencil className="size-4" aria-hidden /> Edit</Button>
              <Button look="quiet" small onClick={() => setRemoving(p)} aria-label={`Delete ${p.title}`}><Trash2 className="size-4" aria-hidden /> Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add property" : `Edit ${editing ? editing.title : ""}`} wide>
        {editing && <PropertyForm property={editing === "new" ? null : editing} takenIds={rows.map((p) => p.id)} onDone={() => setEditing(null)} />}
      </Dialog>
      <Confirm
        open={Boolean(removing)}
        title={`Delete ${removing?.title}?`}
        body="The listing will leave the site straight away. Its enquiries stay in the inbox."
        action="Delete property"
        onClose={() => setRemoving(null)}
        onConfirm={() =>
          removing &&
          withToast(async () => {
            await properties.remove(removing.id);
            favourites.set((ids) => ids.filter((id) => id !== removing.id));
          }, `${removing.title} deleted`)
        }
      />
    </>
  );
}
