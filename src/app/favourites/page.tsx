import type { Metadata } from "next";
import { SavedHomes } from "@/components/saved-homes";

export const metadata: Metadata = { title: "Saved homes" };

export default function FavouritesPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pt-12 md:px-10">
      <h1 className="text-5xl md:text-6xl">Saved homes</h1>
      <p className="mb-10 mt-3 text-muted">Kept in this browser, with no account needed.</p>
      <SavedHomes />
    </div>
  );
}
