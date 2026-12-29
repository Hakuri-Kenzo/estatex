import Link from "next/link";
import { CollectionIndex } from "@/components/collection-index";
import { HeroSearch } from "@/components/hero-search";
import { Photo } from "@/components/ui/photo";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section className="relative flex min-h-[min(100dvh,58rem)] flex-col justify-end overflow-hidden bg-ink text-white">
        <Photo
          src="1600585154340-be6161a56a0c"
          alt="A timber and steel house at dusk, lit from inside, with a large gum tree on the lawn"
          priority
          className="hero-photo absolute inset-0 size-full"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_18_14/0.88),rgb(10_18_14/0.35)_55%,rgb(10_18_14/0.5))]" aria-hidden />
        <div className="relative mx-auto w-full max-w-[90rem] px-5 pb-12 pt-36 md:px-10 md:pb-20">
          <HeroSearch />
        </div>
      </section>

      <section className="mx-auto grid max-w-[90rem] gap-x-16 gap-y-8 px-5 pt-24 md:px-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid grid-cols-[1.7fr_1fr] gap-3">
          <Photo src="1600607687939-ce8a6c25118c" alt="Living room open to the garden at Blackwood House" sizes="(min-width: 1024px) 40vw, 60vw" className="row-span-2 h-full min-h-72 w-full" />
          <Photo src="1600607687920-4e2a09cf159d" alt="Dining table beside a steel stair" sizes="(min-width: 1024px) 22vw, 40vw" className="aspect-square w-full" />
          <Photo src="1600585154526-990dced4db0d" alt="Timber screens on the upper floor at dusk" sizes="(min-width: 1024px) 22vw, 40vw" className="aspect-square w-full" />
        </div>
        <div className="flex flex-col justify-end">
          <h2 className="text-4xl md:text-5xl">Blackwood House was drawn around a tree</h2>
          <p className="mt-5 max-w-prose text-lg text-muted">
            When the owners bought the site in Melbourne, the eucalypt was already a hundred years old. Every main room
            looks at it. Five bedrooms, 512 square metres, $4,850,000.
          </p>
          <div className="mt-8">
            <ButtonLink href="/properties/blackwood-house/">See the house</ButtonLink>
          </div>
        </div>
      </section>

      <CollectionIndex />

      <section className="mx-auto max-w-[90rem] px-5 pt-28 md:px-10">
        <div className="grid bg-wash md:grid-cols-2">
          <Photo src="1613977257363-707ba9348227" alt="White villa with a pool terrace" sizes="(min-width: 768px) 50vw, 100vw" className="h-72 w-full md:h-full" />
          <div className="p-7 md:p-14">
            <h2 className="text-4xl">Staying for a season?</h2>
            <p className="mt-4 max-w-prose text-muted">
              Homes to rent are let from six months, and the listing says whether furniture, housekeeping and bills are
              included. Ask for a viewing from any listing and an agent will confirm the time.
            </p>
            <Link href="/properties/?listing=rent" className="mt-6 inline-block py-2 font-medium text-accent underline underline-offset-4 hover:text-accent-strong">
              Browse homes to rent
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
