"use client";

import { useState } from "react";
import { Inbox } from "lucide-react";
import { enquiries } from "@/lib/data";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/lib/types";
import { shortDate } from "@/lib/utils";
import { inputClass } from "../ui/field";
import { Empty } from "../ui/states";
import { Button } from "../ui/button";
import { Confirm } from "../ui/dialog";
import { withToast } from "../ui/toast";

export function EnquiryInbox({ rows }: { rows: Enquiry[] }) {
  const [filter, setFilter] = useState<EnquiryStatus | "">("");
  const [removing, setRemoving] = useState<Enquiry | null>(null);
  const shown = rows.filter((e) => !filter || e.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <label className="mb-6 inline-flex items-center gap-3">
        <span className="font-medium">Show</span>
        <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value as EnquiryStatus | "")}>
          <option value="">All enquiries</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {shown.length === 0 && <Empty icon={Inbox} title="No enquiries here" body="Messages sent from a listing arrive in this inbox." />}
      <ul className="border-t border-ink">
        {shown.map((e) => (
          <li key={e.id} className="grid gap-4 border-b border-line py-6 md:grid-cols-[14rem_1fr_auto]">
            <div>
              <p className="font-medium">{e.name}</p>
              <p className="break-all text-sm"><a className="text-accent underline underline-offset-2" href={`mailto:${e.email}`}>{e.email}</a></p>
              {e.phone && <p className="text-sm text-muted">{e.phone}</p>}
            </div>
            <div>
              <h3 className="text-xl">{e.propertyTitle}</h3>
              <p className="mt-1 max-w-prose whitespace-pre-line">{e.message}</p>
              <p className="mt-2 text-sm text-muted">
                Sent {shortDate(e.createdAt)}{e.visitDate && `, would like to visit ${shortDate(e.visitDate)}`}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <select
                aria-label={`Status of the enquiry from ${e.name}`}
                className={inputClass}
                value={e.status}
                onChange={(ev) => withToast(() => enquiries.update(e.id, { status: ev.target.value as EnquiryStatus }), "Status updated")}
              >
                {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <Button look="quiet" onClick={() => setRemoving(e)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      <Confirm
        open={Boolean(removing)}
        title="Delete this enquiry?"
        body={`The message from ${removing?.name} will be removed for good.`}
        action="Delete enquiry"
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && withToast(() => enquiries.remove(removing.id), "Enquiry deleted")}
      />
    </>
  );
}
