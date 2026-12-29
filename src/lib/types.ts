export const PROPERTY_TYPES = ["Villa", "House", "Apartment", "Lodge"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_STATUSES = ["Available", "Under offer", "Sold"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export interface Property {
  id: string;
  title: string;
  city: string;
  country: string;
  type: PropertyType;
  listing: "sale" | "rent";
  /** US dollars: total for sales, per month for rentals. */
  price: number;
  beds: number;
  baths: number;
  areaSqm: number;
  yearBuilt: number;
  images: string[];
  summary: string;
  description: string;
  features: string[];
  status: PropertyStatus;
  featured: boolean;
  createdAt: string;
}

export const ENQUIRY_STATUSES = ["New", "Contacted", "Closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  name: string;
  email: string;
  phone: string;
  visitDate: string | null;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}
