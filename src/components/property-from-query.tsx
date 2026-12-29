"use client";

import { useSearchParams } from "next/navigation";
import { PropertyDetail } from "./property-detail";

export function PropertyFromQuery() {
  return <PropertyDetail id={useSearchParams().get("id") ?? ""} />;
}
