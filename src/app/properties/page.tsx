import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertySearch } from "@/components/property-search";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Homes to buy and rent",
  description: "Filter homes by place, type, price and bedrooms.",
};

export default function PropertiesPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pt-12 md:px-10">
      <Suspense fallback={<LoadingRows />}>
        <PropertySearch />
      </Suspense>
    </div>
  );
}
