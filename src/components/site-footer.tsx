import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-ink text-white">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-display text-3xl">EstateX</p>
          <p className="mt-3 max-w-sm text-white/75">
            A portfolio demonstration. The homes, prices and enquiries are fictional, and the photographs are stock
            images from Unsplash.
          </p>
        </div>
        <ul className="space-y-1">
          <li><Link className="inline-block py-1.5 underline-offset-4 hover:underline" href="/properties/?listing=sale">Homes to buy</Link></li>
          <li><Link className="inline-block py-1.5 underline-offset-4 hover:underline" href="/properties/?listing=rent">Homes to rent</Link></li>
          <li><Link className="inline-block py-1.5 underline-offset-4 hover:underline" href="/favourites/">Saved homes</Link></li>
        </ul>
        <ul className="space-y-1">
          <li><Link className="inline-block py-1.5 underline-offset-4 hover:underline" href="/admin/">Agent workspace</Link></li>
          <li>
            <a className="inline-block py-1.5 underline-offset-4 hover:underline" href="https://github.com/Hakuri-Kenzo/estatex">
              Source code
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
