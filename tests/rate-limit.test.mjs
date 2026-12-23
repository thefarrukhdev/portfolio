import assert from "node:assert/strict";
import { test } from "node:test";

import { createRateLimiter } from "../lib/rate-limit.ts";

test("allows up to the limit, then reports when to retry", () => {
  const take = createRateLimiter({ limit: 2, windowMs: 10_000 });

  assert.deepEqual(take("a", 0), { allowed: true });
  assert.deepEqual(take("a", 1_000), { allowed: true });
  assert.deepEqual(take("a", 4_000), {
    allowed: false,
    retryAfterSeconds: 6,
  });
});

test("starts a fresh window once the old one ends", () => {
  const take = createRateLimiter({ limit: 1, windowMs: 1_000 });

  assert.equal(take("a", 0).allowed, true);
  assert.equal(take("a", 999).allowed, false);
  assert.equal(take("a", 1_000).allowed, true);
});

test("counts every key separately", () => {
  const take = createRateLimiter({ limit: 1, windowMs: 1_000 });

  assert.equal(take("a", 0).allowed, true);
  assert.equal(take("b", 0).allowed, true);
  assert.equal(take("a", 1).allowed, false);
});

test("drops the oldest key when full instead of growing", () => {
  const take = createRateLimiter({ limit: 1, windowMs: 1_000, maxKeys: 2 });

  take("a", 0);
  take("b", 0);
  take("c", 0); // evicts "a"

  assert.equal(take("b", 1).allowed, false);
  assert.equal(take("c", 1).allowed, false);
  assert.equal(take("a", 1).allowed, true);
});
