import { Collection } from "./collection";
import { Persisted } from "./persisted";
import { seedEnquiries, seedProperties } from "./seed";
import type { Enquiry, Property } from "./types";

export const properties = new Collection<Property>({
  table: "properties",
  storagePrefix: "estatex",
  seed: seedProperties,
  orderBy: "createdAt",
  prerender: true,
});

export const enquiries = new Collection<Enquiry>({
  table: "enquiries",
  storagePrefix: "estatex",
  seed: seedEnquiries,
  orderBy: "createdAt",
});

export const favourites = new Persisted<string[]>("estatex:favourites", []);
