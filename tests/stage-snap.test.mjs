import { test } from "node:test";
import assert from "node:assert/strict";
import { stageSnap } from "../components/marketing/stageSnap.ts";

// Simulate stopping y pixels below the top of the first stage.
const offset = (y, travel, overflow = 0) =>
  stageSnap(
    [0, 800, 1600].map((top) => ({
      top: top - y,
      bottom: top - y + overflow,
    })),
    travel,
  );

test("a wheel step or arrow key moves from a settled stage in either direction", () => {
  assert.equal(offset(60, 60), 740);
  assert.equal(offset(760, -40), -760);
  assert.equal(offset(8, 8), -8);
  assert.equal(offset(793, -7), 7);
});

test("a little overscroll or an approach from the intro does not skip a stage", () => {
  assert.equal(offset(864, 864), -64);
  assert.equal(offset(780, -820), 20);
  assert.equal(offset(130, 375), -130);
  assert.equal(offset(1540, -250), 60);
});

test("long text stays freely scrollable and a reverse snap shows its end", () => {
  assert.equal(offset(96, 96, 250), 0);
  assert.equal(offset(351, 130, 250), 449);
  assert.equal(offset(688, -112, 250), -438);
});

test("the header, payment calculator and settled anchors are unaffected", () => {
  assert.equal(offset(-124, -124), 0);
  assert.equal(offset(1960, 360), 0);
  assert.equal(offset(800.4, 800.4), 0);
  assert.equal(offset(799.6, -800.4), 0);
  assert.equal(stageSnap([], 45), 0);
});
