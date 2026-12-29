import type { Enquiry, Property } from "@/lib/types";
import { money, shortDate } from "@/lib/utils";

export function Overview({ homes, inbox }: { homes: Property[]; inbox: Enquiry[] }) {
  const forSale = homes.filter((p) => p.listing === "sale" && p.status === "Available");
  const interest = homes
    .map((p) => ({ title: p.title, count: inbox.filter((e) => e.propertyId === p.id).length }))
    .filter((x) => x.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const visits = inbox.filter((e) => e.visitDate && e.status !== "Closed").sort((a, b) => a.visitDate!.localeCompare(b.visitDate!));

  const stats = [
    ["Available to buy", forSale.length],
    ["Value on the market", money(forSale.reduce((sum, p) => sum + p.price, 0))],
    ["Available to rent", homes.filter((p) => p.listing === "rent" && p.status === "Available").length],
    ["Enquiries to answer", inbox.filter((e) => e.status === "New").length],
  ];

  return (
    <div className="space-y-14">
      <dl className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="border-b border-line py-5 pr-6">
            <dt className="text-muted">{label}</dt>
            <dd className="mt-1 font-display text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl">Most asked about</h2>
          {interest.length === 0 && <p className="mt-4 text-muted">Enquiries will be counted here as they arrive.</p>}
          <ul className="mt-5 space-y-4">
            {interest.map((x) => (
              <li key={x.title}>
                <div className="flex justify-between"><span>{x.title}</span><span className="tabular-nums">{x.count}</span></div>
                <div className="mt-1.5 h-1.5 bg-wash"><div className="h-full bg-accent" style={{ width: `${(x.count / interest[0].count) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">Visits requested</h2>
          {visits.length === 0 && <p className="mt-4 text-muted">No open visit requests.</p>}
          <ul className="mt-3">
            {visits.map((e) => (
              <li key={e.id} className="flex justify-between gap-4 border-b border-line py-3">
                <span>{e.name}, {e.propertyTitle}</span>
                <span className="shrink-0 tabular-nums text-muted">{shortDate(e.visitDate!)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
