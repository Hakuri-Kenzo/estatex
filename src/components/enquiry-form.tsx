"use client";

import { useState } from "react";
import { CalendarCheck } from "lucide-react";
import { enquiries } from "@/lib/data";
import { isEmail, isPhone, useForm, type Errors } from "@/lib/form";
import { hasBackend } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import { newId } from "@/lib/utils";
import { Button } from "./ui/button";
import { Field, FormFailure, inputClass } from "./ui/field";

interface Values {
  name: string;
  email: string;
  phone: string;
  visitDate: string;
  message: string;
}

const localToday = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!isEmail(v.email)) e.email = "Enter an email address such as name@example.com.";
  if (v.phone && !isPhone(v.phone)) e.phone = "Enter a phone number with at least 7 digits, or leave it blank.";
  if (v.visitDate && v.visitDate < localToday()) e.visitDate = "Choose today or a later date.";
  if (v.message.trim().length < 10) e.message = "Write at least 10 characters so the agent can help.";
  return e;
}

export function EnquiryForm({ property }: { property: Property }) {
  const [sentTo, setSentTo] = useState("");
  const form = useForm<Values>({ name: "", email: "", phone: "", visitDate: "", message: "" }, validate);
  const v = form.values;

  if (sentTo) {
    return (
      <div role="status" className="space-y-4">
        <CalendarCheck className="size-8 text-accent" aria-hidden />
        <h2 className="text-3xl">Enquiry saved</h2>
        <p className="text-muted">
          {hasBackend
            ? `An agent will reply to ${sentTo} about ${property.title}.`
            : `This is a demo, so no email is sent to ${sentTo}. You can see your enquiry in the agent workspace.`}
        </p>
        <Button look="outline" onClick={() => { setSentTo(""); form.reset(); }}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.submit(async (values) => {
        await enquiries.insert(
          {
            id: newId("enq"),
            propertyId: property.id,
            propertyTitle: property.title,
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            visitDate: values.visitDate || null,
            message: values.message.trim(),
            status: "New",
            createdAt: new Date().toISOString(),
          },
          { silent: true },
        );
        setSentTo(values.email.trim());
      })}
    >
      <h2 className="text-3xl">Ask about this home</h2>
      <Field {...form.field("name")} label="Full name">
        <input {...form.field("name").control} autoComplete="name" className={inputClass} value={v.name} onChange={(e) => form.set("name", e.target.value)} />
      </Field>
      <Field {...form.field("email")} label="Email">
        <input {...form.field("email").control} type="email" autoComplete="email" className={inputClass} value={v.email} onChange={(e) => form.set("email", e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field {...form.field("phone")} label="Phone (optional)">
          <input {...form.field("phone").control} type="tel" autoComplete="tel" className={inputClass} value={v.phone} onChange={(e) => form.set("phone", e.target.value)} />
        </Field>
        <Field {...form.field("visitDate")} label="Visit on (optional)">
          <input {...form.field("visitDate").control} type="date" className={inputClass} value={v.visitDate} onChange={(e) => form.set("visitDate", e.target.value)} />
        </Field>
      </div>
      <Field {...form.field("message")} label="Message">
        <textarea {...form.field("message").control} rows={4} className={inputClass} value={v.message} onChange={(e) => form.set("message", e.target.value)} />
      </Field>
      <FormFailure message={form.failure} />
      <Button type="submit" busy={form.busy} className="w-full">Send enquiry</Button>
    </form>
  );
}
