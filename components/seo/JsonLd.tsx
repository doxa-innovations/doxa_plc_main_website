/**
 * Injects a JSON-LD structured-data document. Server component; render it
 * inside any page body. Pass a single schema node or a full @graph object.
 */
export function JsonLd({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      // Prevent CMS text from ending the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}
