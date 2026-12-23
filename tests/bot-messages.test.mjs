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

const visit = {
  visitorId: "1icc3ee",
  visitCount: 1,
  source: "LinkedIn",
  initialSource: "LinkedIn",
  location: "Tashkent, Uzbekistan",
  isp: "Uztelecom",
  organization: "Uztelecom",
  isProxy: false,
  device: "iPhone, Safari",
  path: "/",
};

test("a first visit lists only what is worth reading", () => {
  assert.equal(
    visitMessage(visit),
    [
      "<b>Yangi tashrif</b>",
      "",
      "Manba: LinkedIn",
      "Joylashuv: Tashkent, Uzbekistan",
      "Provayder: Uztelecom",
      "Qurilma: iPhone, Safari",
      "Sahifa: /",
      "",
      "ID: <code>1icc3ee</code>",
    ].join("\n")
  );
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

test("every action renders a label, and only known actions are accepted", () => {
  for (const [action, label] of Object.entries(VISITOR_ACTIONS)) {
    const text = actionMessage({
      action,
      detail: "",
      visitorId: "a1",
      location: "Tashkent",
      path: "/about",
    });
    assert.equal(
      text,
      `<b>${label}</b>\nTashkent · /about · ID <code>a1</code>`
    );
    assert.doesNotMatch(text, EMOJI);
  }

  assert.equal(isVisitorAction("copy"), true);
  assert.equal(isVisitorAction("toString"), false);
  assert.equal(isVisitorAction("30 soniya faol o'qish"), false);
});

test("visitor text cannot inject markup", () => {
  const text = actionMessage({
    action: "copy",
    detail: '<a href="x">&',
    visitorId: "a1",
    location: "<b>",
    path: "/",
  });

  assert.match(text, /«&lt;a href=&quot;x&quot;&gt;&amp;»/);
  assert.doesNotMatch(text, /<a href/);
  assert.match(text, /&lt;b&gt;/);
});

test("a contact without a name or message leaves no filler lines", () => {
  const text = contactMessage({
    name: "",
    email: "a@b.co",
    message: "",
    location: "Noma'lum",
    ip: "203.0.113.7",
  });

  assert.doesNotMatch(text, /Ism:/);
  assert.match(text, /faqat email qoldirdi/);
  assert.match(text, /Email: <code>a@b\.co<\/code>/);
});

test("describes devices without mistaking iOS for a Mac", () => {
  const cases = {
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1":
      "iPhone, Safari",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 FxiOS/130.0 Mobile/15E148 Safari/605.1.15":
      "iPhone, Firefox",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15":
      "Mac, Safari",
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36":
      "Android, Chrome",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0":
      "Windows, Edge",
    "": "Noma'lum",
  };

  for (const [agent, expected] of Object.entries(cases)) {
    assert.equal(describeDevice(agent), expected, agent);
  }
});
