import assert from "node:assert/strict";
import { test } from "node:test";

import { detectSource as detect } from "../components/analytics/visitor-fingerprint.ts";

const detectSource = (...args) => detect(...args).source;

const PAGE = "https://example.dev/";

test("a ?ref= tag wins over the referrer", () => {
  const from = (query) =>
    detectSource(`${PAGE}${query}`, "https://google.com/", "");

  assert.equal(from("?ref=resume"), "Rezyume");
  assert.equal(from("?utm_source=LinkedIn"), "LinkedIn");
  assert.equal(from("?ref=epam"), "epam (havola belgisi)");
});

test("recognises referrers by host name", () => {
  const from = (referrer) => detectSource(PAGE, referrer, "");

  assert.equal(from("https://t.co/abc"), "X (Twitter)");
  assert.equal(from("https://x.com/someone"), "X (Twitter)");
  assert.equal(from("https://t.me/channel"), "Telegram");
  assert.equal(from("android-app://org.telegram.messenger/"), "Telegram");
  assert.equal(from("https://www.linkedin.com/feed/"), "LinkedIn");
  assert.equal(from("https://www.google.co.uz/"), "Google qidiruvi");
  // Look-alikes of "x.com" and "t.co" are ordinary sites.
  assert.equal(from("https://www.netflix.com/"), "www.netflix.com");
  assert.equal(from("https://microsoft.com/"), "microsoft.com");
});

test("falls back to the in-app browser, then to a direct visit", () => {
  assert.equal(
    detectSource(PAGE, "", "… Instagram 300.0"),
    "Instagram ilovasi"
  );
  assert.equal(detectSource(PAGE, "", "Mozilla/5.0"), "To'g'ridan-to'g'ri");
  assert.equal(detectSource(PAGE, `${PAGE}about`, ""), "To'g'ridan-to'g'ri");
});

test("keeps the tag and in-app browser next to the source", () => {
  assert.deepEqual(detect(`${PAGE}?ref=hh`, "", "… Telegram-Android"), {
    source: "HeadHunter",
    inApp: "Telegram ilovasi",
    refTag: "hh",
  });
});
