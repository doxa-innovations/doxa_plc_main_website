// Run with node --experimental-strip-types --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SERVICES } from "../content/services.ts";
import { SERVICE_EXAMPLES } from "../content/service-examples.ts";
import { GUIDES } from "../content/service-guides.ts";
import { PROCESS_STAGES, milestonePayments } from "../content/process.ts";
import { relatedServices, relatedWork, servicePrice } from "../lib/services.ts";
import { PROJECT_TYPES } from "../lib/validation.ts";
import { schemas } from "../app/olympus/(panel)/content/schema.ts";

test("each fixed service has a brief, a valid enquiry type and distinct examples", () => {
  const slugs = SERVICES.map((s) => s.slug).sort();
  assert.deepEqual(Object.keys(GUIDES).sort(), slugs);
  assert.deepEqual(Object.keys(SERVICE_EXAMPLES).sort(), slugs);
  assert.equal(
    new Set(Object.values(GUIDES).map((v) => v.projectType)).size,
    slugs.length,
  );
  for (const slug of slugs) {
    const guide = GUIDES[slug];
    assert.ok(PROJECT_TYPES.includes(guide.projectType));
    assert.ok(guide.decisions.length >= 3);
    const matches = SERVICE_EXAMPLES[slug];
    assert.ok(matches.length >= 2);
    assert.equal(new Set(matches).size, matches.length);
    assert.deepEqual(Object.keys(guide.highlights).sort(), [...matches].sort());
    assert.ok(matches.every((project) => guide.highlights[project].trim()));
  }
  assert.equal(SERVICE_EXAMPLES["e-commerce"][0], "kla-construction-equipment");
});

test("public matches preserve the editor’s order and hide missing work in both directions", () => {
  const kla = { id: 3 },
    fida = { id: 21 };
  const store = { exampleIds: [21, 42, 3] };
  const mobile = { exampleIds: [21] };
  const unrelated = { exampleIds: [] };
  assert.deepEqual(relatedWork(store, [kla, fida]), [fida, kla]);
  assert.deepEqual(relatedWork(store, [kla]), [kla]);
  assert.deepEqual(relatedWork({}, [kla]), []);
  assert.deepEqual(relatedServices(kla, [mobile, store, unrelated]), [store]);
  assert.deepEqual(relatedServices(fida, [store, mobile, unrelated]), [
    store,
    mobile,
  ]);
  assert.deepEqual(relatedServices({}, [store]), []);
});

test("Olympus accepts clearing and reordering links, but rejects invalid or duplicated IDs", () => {
  const service = {
    name: "Shops",
    timeline: "Four weeks",
    billing: "project",
    forWhom: "Retailers",
    summary: "A store",
    description: "A store with a catalogue",
    amountUsd: 2500,
    etbMode: "custom",
  };
  const validate = (examples) =>
    schemas.services.safeParse({ ...service, examples });
  assert.equal(validate(undefined).data.examples, undefined);
  assert.deepEqual(validate([]).data.examples, []);
  assert.deepEqual(validate([21, 3]).data.examples, [21, 3]);
  for (const invalid of [[3, 3], [0], [-3], [1.5], ["3"], [{ id: 3 }]]) {
    assert.equal(validate(invalid).success, false);
  }
});

test("the display and structured data share the correct price, currency and billing mode", () => {
  const sample = {
    billing: "project",
    startingFrom: { amount: 2500, currency: "USD" },
    etStartingFrom: 79999,
  };
  assert.deepEqual(servicePrice(sample, true), {
    amount: 79999,
    currency: "ETB",
    label: "From ETB 79,999",
  });
  assert.deepEqual(servicePrice(sample, false), {
    amount: 2500,
    currency: "USD",
    label: "From $2,500",
  });
  const support = { ...sample, etStartingFrom: "custom", billing: "monthly" };
  assert.deepEqual(servicePrice(support, true), { label: "Custom quote" });
  assert.equal(servicePrice(support, false).label, "From $2,500/mo");
});

test("the six stages have unique anchors, with the original office photos at 1, 2 and 4", () => {
  assert.equal(PROCESS_STAGES.length, 6);
  assert.equal(new Set(PROCESS_STAGES.map((s) => s.slug)).size, 6);
  assert.deepEqual(
    [0, 1, 3].map((i) => PROCESS_STAGES[i].image),
    ["/discovery-call.webp", "/office_planning.png", "/workers.png"],
  );
  for (const s of PROCESS_STAGES) {
    assert.ok(s.alt && s.description && s.action && s.outcome);
    assert.ok(existsSync(new URL("../public" + s.image, import.meta.url)));
  }
});

test("the 30/40/30 calculator preserves cents and rejects malformed totals", () => {
  assert.deepEqual(milestonePayments("5,000"), [150000, 200000, 150000]);
  assert.deepEqual(milestonePayments("100000.00"), [3000000, 4000000, 3000000]);
  for (let n = 1; n <= 1000; n++) {
    const amounts = milestonePayments((n / 100).toFixed(2));
    assert.equal(amounts[0], amounts[2]);
    assert.equal(
      amounts.reduce((a, b) => a + b),
      n,
    );
    assert.ok(amounts.every((a) => Number.isInteger(a) && a >= 0));
  }
  for (const bad of [
    "",
    " ",
    "0",
    "-1",
    "10,00",
    "1.005",
    ",30",
    "1e9",
    "10000000000",
  ]) {
    assert.equal(milestonePayments(bad), null);
  }
});
