// Run with node --experimental-strip-types --test tests/olympus.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { schemas, isSiteImage, slugify } from "../app/olympus/(panel)/content/schema.ts";

const project = {
  client: "Storefront",
  title: "Online catalog",
  industry: "Retail",
  country: "Ethiopia",
  countryCode: "et",
  summary: "A catalog of local goods.",
  problem: "No online ordering",
  whatWeBuilt: "A shop",
  approach: [
    { title: "Plan", description: "Survey the shop." },
    { title: "Build", description: "Publish the catalog." },
  ],
  techStack: [{ value: "  Vue " }, { value: " " }],
  status: "live",
  published: true,
  ownProduct: true,
  featured: false,
  coverImage: "/uploads/shop.png",
  logo: "https://cdn.doxaplc.com/shop.svg",
  liveUrl: "https://example.com",
  recommendationUrl: "",
  testimonial: {},
};

test("project changes preserve the step order and allow removing every step", () => {
  const reversed = project.approach.toReversed();
  const result = schemas.projects.parse({
    ...project,
    approach: reversed,
    id: 9,
    slug: "change-me",
    order: 30,
  });
  assert.deepEqual(result.approach, reversed);
  assert.equal(result.countryCode, "ET");
  assert.equal(result.ownProduct, true);
  assert.equal(result.recommendationUrl, null);
  assert.deepEqual(result.techStack, [{ value: "Vue" }]);
  for (const key of ["id", "slug", "order"]) assert.ok(!(key in result));
  assert.deepEqual(schemas.projects.parse({ ...project, approach: [] }).approach, []);
});

test("errors point at the actual fields in a nested step and in other tabs", () => {
  const invalid = schemas.projects.safeParse({
    ...project,
    approach: [project.approach[0], { title: "   ", description: "Details" }],
    logo: "https://other.example/logo.png",
    liveUrl: "javascript:alert(1)",
  });
  assert.equal(invalid.success, false);
  assert.deepEqual(invalid.error.issues.map((issue) => issue.path.join(".")).sort(), [
    "approach.1.title",
    "liveUrl",
    "logo",
  ]);
});

test("image sources and generated slugs can be used on the public site", () => {
  assert.ok(isSiteImage("/work/shop.png"));
  assert.ok(isSiteImage("https://cdn.doxaplc.com/doxa-public/work/shop.png"));
  for (const url of [
    "//outside.example",
    "/\\outside.example",
    "https://cdn.doxaplc.com@outside.example/image",
    "data:text/html,hello",
  ])
    assert.equal(isSiteImage(url), false);
  assert.equal(slugify(" Café   &  Co. – Addis Ababa "), "cafe-co-addis-ababa");
});

test("a quote clears old amounts, while a zero price remains a number", () => {
  const tier = {
    name: "Intro",
    bestFor: "Individuals",
    timeline: "A week",
    payment: "Upfront",
    amountUsd: "0",
    amountEtb: "8000",
  };
  const quote = schemas["pricing-tiers"].parse({ ...tier, mode: "quote" });
  assert.equal(quote.amountUsd, null);
  assert.equal(quote.amountEtb, null);
  const from = schemas["pricing-tiers"].parse({ ...tier, mode: "from" });
  assert.equal(from.amountUsd, 0);
  assert.equal(from.amountEtb, 8000);
  assert.equal(
    schemas["pricing-tiers"].safeParse({ ...tier, mode: "from", amountEtb: "" }).success,
    false,
  );
});

test("service prices can change without rewriting the public anchor or artwork", () => {
  const service = {
    name: "Sites",
    slug: "new",
    icon: "Other",
    order: 20,
    published: false,
    billing: "project",
    forWhom: "Shops",
    timeline: "Two weeks",
    summary: "Build a site",
    description: "A site",
    etbMode: "custom",
    amountUsd: "10",
  };
  const result = schemas.services.parse(service);
  assert.equal(result.amountEtb, null);
  for (const field of ["slug", "icon", "order", "published"]) assert.ok(!(field in result));
  assert.equal(schemas.services.safeParse({ ...service, etbMode: "amount" }).success, false);
});

test("the inbox can only change status and private notes", () => {
  assert.deepEqual(
    schemas.leads.parse({
      name: "New name",
      status: "won",
      notes: "  Call back  ",
      message: "changed",
      notificationSent: true,
    }),
    { status: "won", notes: "Call back" },
  );
  assert.equal(schemas.leads.safeParse({ status: "unknown" }).success, false);
});
