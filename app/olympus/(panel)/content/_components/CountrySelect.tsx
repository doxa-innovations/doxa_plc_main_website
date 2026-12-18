"use client";
import { useController, useFormContext } from "react-hook-form";
import type { Country } from "@/lib/countries";
import { useError } from "./Fields";

export function CountrySelect({ countries }: { countries: Country[] }) {
  const { field } = useController({ name: "country" });
  const { register, setValue, getValues } = useFormContext();
  const error = useError("country") || undefined;
  const codeError = useError("countryCode");

  const standard = countries.some((c) => c.name === field.value);
  return (
    <div className="o-field">
      <label htmlFor="country">Country</label>
      <input type="hidden" {...register("countryCode")} />
      <select
        {...field}
        id="country"
        required
        className="o-input"
        aria-invalid={!!(error || codeError)}
        aria-describedby={error || codeError ? "country-error" : undefined}
        onChange={(e) => {
          const name = e.target.value;
          field.onChange(name);
          setValue("countryCode", countries.find((c) => c.name === name)?.code ?? "", {
            shouldDirty: true,
          });
        }}
      >
        <option value="">Choose a country…</option>
        {!standard && field.value && (
          <option value={field.value}>
            {field.value} ({getValues("countryCode")})
          </option>
        )}
        {countries.map((c) => (
          <option key={c.code} value={c.name}>
            {c.name} ({c.code})
          </option>
        ))}
      </select>
      {(error || codeError) && (
        <p className="o-hint o-error" id="country-error">
          Choose a country.
        </p>
      )}
    </div>
  );
}
