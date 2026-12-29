import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertyFromQuery } from "@/components/property-from-query";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Home details" };

export default function PropertyViewPage() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <PropertyFromQuery />
    </Suspense>
  );
}
