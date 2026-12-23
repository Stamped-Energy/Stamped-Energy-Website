"use client";

import { Fragment, type FormEvent, useState } from "react";

import { Button } from "@/components/ui/Button";
import { contactContent } from "@/lib/content/contact";
import { validateContactSubmission } from "@/lib/contact/validate";
import { cn } from "@/lib/utils";

type ContactFormState = {
  name: string;
  company: string;
  whatsapp: string;
  email: string;
  note: string;
};

type ContactFieldKey = keyof ContactFormState;

const initialState: ContactFormState = { name: "", company: "", whatsapp: "", email: "", note: "" };

const { contactForm } = contactContent;

/** The optional note is stored in the existing `billSize` column, so no schema change is needed. */
function buildPayload({ note, ...rest }: ContactFormState) {
  return { ...rest, location: "", billSize: note.trim() };
}

const FIELDS = [
  { id: "name", type: "text", autoComplete: "name", required: true },
  { id: "company", type: "text", autoComplete: "organization", required: true },
  { id: "whatsapp", type: "tel", autoComplete: "tel", required: false },
  { id: "email", type: "email", autoComplete: "email", required: false },
  { id: "note", type: "text", autoComplete: "off", required: false },
] as const;

const inputClassName = cn(
  "h-14 w-full border-0 border-b border-on-surface/25 bg-transparent px-0 font-display text-[1.25rem] font-medium tracking-[-0.018em] text-on-surface",
  "outline-none transition-colors placeholder:text-on-surface-variant/60 hover:border-on-surface/60 focus:border-primary focus-visible:shadow-[0_1px_0_0_#F75440]",
);

export function ContactForm() {
  const [formState, setFormState] = useState<ContactFormState>(initialState);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactFieldKey, string>>>({});

  const updateField = (field: ContactFieldKey, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const payload = buildPayload(formState);
    const validation = validateContactSubmission(payload);
    if (!validation.ok) {
      setStatus("error");
      setErrorMessage(validation.error);
      if (validation.field) {
        const field = validation.field === "billSize" ? "note" : validation.field;
        setFieldErrors({ [field]: validation.error });
        document.getElementById(field)?.focus();
      }
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? contactForm.errorMessage);
      }

      setStatus("success");
      setFormState(initialState);
      setFieldErrors({});
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : contactForm.errorMessage,
      );
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="border-t border-on-surface pt-8">
        <p className="max-w-[16ch] font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.034em] text-on-surface">
          {contactForm.successMessage}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} suppressHydrationWarning>
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        {FIELDS.map((field) => {
          const error = fieldErrors[field.id];
          return (
            <Fragment key={field.id}>
            {field.id === "whatsapp" ? <p className="-mb-3 text-[0.95rem] text-on-surface sm:col-span-2">{contactForm.fields.reach}</p> : null}
            <div className={field.id === "whatsapp" || field.id === "email" ? undefined : "sm:col-span-2"}>
              <label htmlFor={field.id} className="block text-[0.95rem] text-on-surface-variant">
                {contactForm.fields[field.id]}
              </label>
              <input
                id={field.id}
                name={field.id}
                type={field.type}
                required={field.required}
                autoComplete={field.autoComplete}
                value={formState[field.id]}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${field.id}-error` : undefined}
                onChange={(event) => updateField(field.id, event.target.value)}
                className={cn(inputClassName, error && "border-error")}
              />
              {error ? (
                <p id={`${field.id}-error`} role="alert" className="mt-2 text-[0.9rem] font-medium text-error">
                  {error}
                </p>
              ) : null}
            </div>
            </Fragment>
          );
        })}
      </div>

      <Button type="submit" variant="primary" className="mt-10 w-full sm:w-auto" disabled={status === "loading"}>
        {status === "loading" ? "Sending" : contactForm.submitLabel}
      </Button>

      {status === "error" && !Object.keys(fieldErrors).length ? (
        <p role="alert" className="mt-4 text-[0.95rem] font-medium text-error">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
