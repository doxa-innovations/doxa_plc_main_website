"use client";
import type { Country } from "@/lib/countries";
import { useWatch } from "react-hook-form";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSetting } from "@/payload-types";
import { InlineEditor } from "../_components/EditorShell";
import { Field, Section } from "../_components/Fields";
import { CountrySelect } from "../_components/CountrySelect";

function Address() {
  const v = useWatch() as SiteSetting;
  return (
    <aside className="o-box o-address">
      <h2>Contact preview</h2>
      <p>
        <Mail />
        {v.email}
      </p>
      <p>
        <Phone />
        {[v.phone, v.phone2].filter(Boolean).join(" · ")}
      </p>
      <p>
        <MapPin />
        {[v.street, v.city, v.region, v.country].filter(Boolean).join(", ")}
      </p>
      {v.mapUrl && /^https?:\/\//i.test(v.mapUrl) && (
        <a href={v.mapUrl} className="o-text" target="_blank" rel="noopener">
          Check map link
        </a>
      )}
    </aside>
  );
}

export function ContactEditor({
  settings,
  countries,
}: {
  countries: Country[];
  settings: SiteSetting;
}) {
  return (
    <>
      <header className="o-heading">
        <div>
          <h1>Contact details</h1>
          <p>Shared across the website and confirmation emails.</p>
        </div>
      </header>
      <InlineEditor
        collection="site-settings"
        id={null}
        defaults={{ ...settings, phone2: settings.phone2 ?? "" }}
      >
        <div className="o-contact">
          <div className="o-box p-6">
            <Section title="Get in touch">
              <Field label="Email" name="email" type="email" />
              <Field label="Telegram" name="telegram" hint="Username without @." />
              <Field label="Primary phone" name="phone" type="tel" />
              <Field label="Second phone" name="phone2" type="tel" optional hint="Footer only." />
              <Field
                label="WhatsApp"
                name="whatsapp"
                type="tel"
                hint="Include your country calling code."
                wide
              />
            </Section>
            <Section title="Office">
              <Field label="Street" name="street" wide />
              <Field label="City" name="city" />
              <Field label="Region" name="region" />
              <CountrySelect countries={countries} />
              <Field label="Google Maps link" name="mapUrl" type="url" />
              <Field label="Latitude" name="latitude" type="number" />
              <Field label="Longitude" name="longitude" type="number" />
              <p className="o-hint o-wide">
                Coordinates update search data. The embedded map and legal registration stay fixed.
              </p>
            </Section>
          </div>
          <Address />
        </div>
      </InlineEditor>
    </>
  );
}
