"use client";

import { enquiries, properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { StaffGate } from "../ui/staff-gate";
import { LoadError, LoadingRows } from "../ui/states";
import { Tabs } from "../ui/tabs";
import { EnquiryInbox } from "./enquiry-inbox";
import { Overview } from "./overview";
import { PropertyManager } from "./property-manager";

export function AgentWorkspace() {
  const homes = useCollection(properties);
  const inbox = useCollection(enquiries);
  const reload = () => {
    void properties.reload();
    void enquiries.reload();
  };

  return (
    <StaffGate onReady={reload} onReset={() => { properties.resetDemo(); enquiries.resetDemo(); }}>
      {homes.status === "error" || inbox.status === "error" ? (
        <LoadError what="the workspace" detail={homes.error ?? inbox.error} onRetry={reload} />
      ) : homes.status === "loading" || inbox.status === "loading" ? (
        <LoadingRows />
      ) : (
        <Tabs
          label="Workspace sections"
          tabs={[
            { label: "Overview", content: <Overview homes={homes.rows} inbox={inbox.rows} /> },
            { label: "Properties", count: homes.rows.length, content: <PropertyManager rows={homes.rows} /> },
            { label: "Enquiries", count: inbox.rows.filter((e) => e.status === "New").length, content: <EnquiryInbox rows={inbox.rows} /> },
          ]}
        />
      )}
    </StaffGate>
  );
}
