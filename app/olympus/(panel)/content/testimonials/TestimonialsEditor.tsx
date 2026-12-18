"use client";

import { useWatch } from "react-hook-form";
import type { Testimonial } from "@/payload-types";
import { CollectionView } from "../_components/CollectionView";
import { Field, Picture, Publication, Section, Stars, StarPicker } from "../_components/Fields";
import { ImageUpload } from "../_components/ImageUpload";
import { isSiteImage } from "../schema";

function month(date?: string | null) {
  return date
    ? new Date(date).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
}

function QuotePreview() {
  const t = useWatch() as Testimonial;
  return (
    <>
      <Stars rating={t.rating} />
      <blockquote>“{t.quote}”</blockquote>
      <div className="o-byline">
        <Picture
          alt={t.name || "?"}
          src={isSiteImage(t.photo ?? "") ? t.photo : ""}
          className="o-face"
        />
        <div>
          <h3>{t.name}</h3>
          <p>{t.role}</p>
          <p className="o-muted">{month(t.date)}</p>
        </div>
      </div>
    </>
  );
}

export function TestimonialsEditor({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <CollectionView
      title="Testimonials"
      itemName="testimonial"
      collection="testimonials"
      rows={testimonials}
      description="Client reviews in the home page carousel."
      describe={(t) => ({
        name: t.name,
        summary: t.role,
        search: t.quote,
        visual: <Picture src={t.photo} alt={t.name} className="o-face" />,
        detail: (
          <>
            <Stars rating={t.rating} />
            <p>“{t.quote}”</p>
          </>
        ),
        meta: month(t.date),
      })}
      editor={(t) => ({
        defaults: {
          ...t,
          date: t?.date?.slice(0, 10) ?? "",
          rating: t?.rating ?? 5,
          published: t ? !!t.published : true,
        },
        tabs: [
          {
            key: "quote",
            label: "Testimonial",
            content: (
              <Section title="Client review">
                <Field name="name" label="Name" />
                <Field name="role" label="Role and company" />
                <Field
                  name="quote"
                  label="Quote"
                  rows={5}
                  hint="Leave out the quotation marks. The card adds them."
                />
                <StarPicker />
                <Field
                  name="date"
                  label="Date"
                  type="date"
                  optional
                  hint="Only the month and year appear."
                />
                <ImageUpload name="photo" label="Headshot" optional />
                <Publication />
              </Section>
            ),
          },
        ],
        preview: <QuotePreview />,
      })}
    />
  );
}
