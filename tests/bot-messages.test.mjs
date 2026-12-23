import assert from "node:assert/strict";
import { test } from "node:test";

import {
  actionMessage,
  contactMessage,
  describeDevice,
  isVisitorAction,
  VISITOR_ACTIONS,
  visitMessage,
} from "../lib/bot-messages.ts";

const EMOJI = /\p{Extended_Pictographic}/u;

const visitor = {
  visitorId: "1icc3ee",
  hardwareId: "1icc3eeb1kd",
  visitCount: 1,
  source: "LinkedIn",
  location: "Tashkent, TK, Uzbekistan",
  path: "/",
  ip: "203.0.113.7",
  time: "23/12/2026, 15:23:50",
};

const visit = {
  ...visitor,
  initialSource: "LinkedIn",
  referrer: "https://www.linkedin.com/",
  refTag: "resume",
  inApp: "LinkedIn ilovasi",
  isp: "Uztelecom",
  organization: "Uztelecom",
  isMobileNetwork: true,
  isProxy: false,
  mapUrl: "https://maps.google.com/?q=41.26,69.21",
  connection: "4G / 1.45 Mbps",
  timezone: "Asia/Tashkent",
  device: "iPhone, Safari (mobil)",
  gpu: "Apple GPU",
  cpu: "6 cores",
  ram: "~8 GB RAM",
  screen: "390x844 (@3x)",
  viewport: "390x663",
  refreshRate: "120Hz",
  colorGamut: "Display P3",
  battery: "29%, batareyada",
  languages: "uz-UZ, en",
};

const fold = (text) =>
  /<blockquote expandable>([\s\S]*)<\/blockquote>/.exec(text)?.[1] ?? "";

test("the essentials are on top and every collected value is delivered", () => {
  const text = visitMessage(visit);
  const top = text.slice(0, text.indexOf("<blockquote"));

  assert.equal(
    top,
    [
      "<b>Yangi tashrif</b>",
      "",
      "Manba: LinkedIn",
      "Joylashuv: Tashkent, TK, Uzbekistan",
      "Provayder: Uztelecom",
      "Qurilma: iPhone, Safari (mobil)",
      "Sahifa: /",
      "",
    ].join("\n")
  );
  for (const value of [
    "mobil internet",
    "VPN: yo'q",
    visit.ip,
    visit.connection,
    visit.timezone,
    "Xaritada",
    visit.gpu,
    visit.cpu,
    visit.ram,
    visit.screen,
    visit.viewport,
    visit.refreshRate,
    visit.colorGamut,
    visit.battery,
    visit.languages,
    visit.referrer,
    visit.refTag,
    visit.inApp,
    visit.hardwareId,
    visit.time,
  ]) {
    assert.ok(fold(text).includes(value), value);
  }
  assert.match(text, /<\/blockquote>\nID: <code>1icc3ee<\/code>$/);
  assert.doesNotMatch(text, EMOJI);
});

test("unknown values leave no lines behind", () => {
  const text = visitMessage({
    ...visit,
    cpu: "Noma'lum",
    battery: "",
    isMobileNetwork: undefined,
    isProxy: undefined,
    mapUrl: "",
  });

  assert.doesNotMatch(text, /Protsessor|Batareya|Aloqa:|VPN|Xaritada/);
});

test("a return visit says how often, the first source and a VPN", () => {
  const text = visitMessage({
    ...visit,
    visitCount: 3,
    initialSource: "Rezyume",
    organization: "EPAM Systems",
    isProxy: true,
  });

  assert.match(text, /^<b>Qayta tashrif \(3-marta\)<\/b>/);
  assert.match(text, /Birinchi marta: Rezyume/);
  assert.match(text, /Provayder: Uztelecom, EPAM Systems/);
  assert.match(text, /VPN yoki server/);
});

test("every action renders, and only known actions are accepted", () => {
  for (const [action, label] of Object.entries(VISITOR_ACTIONS)) {
    const text = actionMessage({ ...visitor, action, detail: "" });
    assert.ok(text.startsWith(`<b>${label}</b>\n\nManba: LinkedIn\n`), action);
    assert.ok(fold(text).includes(visitor.ip));
    assert.ok(fold(text).includes(visitor.hardwareId));
    assert.doesNotMatch(text, EMOJI);
  }

  assert.equal(isVisitorAction("copy"), true);
  assert.equal(isVisitorAction("toString"), false);
  assert.equal(isVisitorAction("30 soniya faol o'qish"), false);
});

test("visitor text cannot inject markup", () => {
  const text = actionMessage({
    ...visitor,
    action: "copy",
    detail: '<a href="x">&</blockquote>',
    location: "<b>",
  });

  assert.match(text, /&lt;a href=&quot;x&quot;&gt;&amp;&lt;\/blockquote&gt;/);
  assert.doesNotMatch(text, /<a href/);
  assert.match(text, /Joylashuv: &lt;b&gt;/);
});

test("a contact without a name or message leaves no filler lines", () => {
  const text = contactMessage({
    name: "",
    email: "a@b.co",
    message: "",
    location: "Noma'lum",
    ip: "203.0.113.7",
    time: "23/12/2026",
  });

  assert.doesNotMatch(text, /Ism:|Joylashuv:/);
  assert.match(text, /faqat email qoldirdi/);
  assert.match(text, /Email: <code>a@b\.co<\/code>/);
  assert.match(text, /Vaqt: 23\/12\/2026/);
});

test("describes devices without mistaking iOS for a Mac", () => {
  const cases = {
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1":
      "iPhone, Safari (mobil)",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 FxiOS/130.0 Mobile/15E148 Safari/605.1.15":
      "iPhone, Firefox (mobil)",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15":
      "Mac, Safari (kompyuter)",
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36":
      "Android, Chrome (mobil)",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0":
      "Windows, Edge (kompyuter)",
    "": "Noma'lum",
  };

  for (const [agent, expected] of Object.entries(cases)) {
    assert.equal(describeDevice(agent), expected, agent);
  }
});
