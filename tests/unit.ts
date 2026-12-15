import { test } from "node:test";
import assert from "node:assert/strict";
import { totals, impact, rank, campaign } from "../src/lib/calculator";
import {
  defaults,
  encode,
  decode,
  privateKeys,
  tweet,
  publicBase,
} from "../src/lib/share";
test("共有先の優先順位・料金版と不正なフラグメント", () => {
  const page = "http://localhost:3015/sim?debug=1#foo";
  assert.equal(
    publicBase(page, "https://sim.example.org/tool/?test=1"),
    "https://sim.example.org/tool/",
  );
  for (const config of [
    undefined,
    "bad",
    "javascript:alert(1)",
    "https://example.com/",
    "https://a:b@example.org/",
  ])
    assert.equal(publicBase(page, config), "http://localhost:3015/sim");
  assert.equal(decode(page).old, false);
  assert.equal(decode(page.split("?")[0] + "?data=20").old, true);
  assert.ok(decode("https://example.org/?data=more").missing.includes("gb"));
  assert.ok(
    decode("https://example.org/#share=1&share=0&bill=1234").missing.includes(
      "bill",
    ),
  );
  const legacy = encode(page, defaults, privateKeys);
  assert.equal(decode(legacy).input.sort, "year");
  assert.deepEqual(decode(legacy).missing, []);
  assert.ok(
    decode(legacy.replace("#", "&sort=unknown#")).missing.includes("sort"),
  );
});
test("全候補を選択した基準で比較し、共有先でも順位を再現", () => {
  for (const sort of ["year", "monthly", "three"] as const) {
    const i = { ...defaults, sort };
    const results = rank(i);
    assert.equal(results[0].p.id, sort === "year" ? "rak" : "iij");
    assert.ok(results.slice(1).every((r, n) => r[sort] >= results[n][sort]));
    const decoded = decode(encode("https://sim.example.org", i, privateKeys));
    assert.deepEqual(rank(decoded.input), results);
  }
});
import { RECOMMENDED_PLANS as plans } from "../src/data/plans";
test("月別費用", () => {
  const r = totals(7500, 3000, 3300, [{ start: 1, end: 3, delta: -500 }]);
  assert.deepEqual(
    [r.monthDiff, r.year, r.saving, r.long],
    [4500, 37800, 52200, 160200],
  );
  for (const n of [1, 0, -1]) {
    const d = totals(3000 + n, 3000, 0).saving;
    assert.equal(d, n * 12);
    assert.equal(
      impact(d),
      n === 0 ? "変化なし" : n > 0 ? "12円節約" : "12円負担増",
    );
  }
});
test("容量の境界", () => {
  for (const p of plans)
    for (const t of p.tiers) {
      if (typeof t.maxDataGb !== "number") continue;
      for (const n of [t.maxDataGb, t.maxDataGb + 1]) {
        const result = rank({ ...defaults, carrier: "10", data: String(n) }, [
          { ...p, tiers: [t] },
        ]);
        if (["3", "10", "20", "30", "50"].includes(String(n)))
          assert.equal(result.length, Number(n === t.maxDataGb));
        const fake: typeof p = {
          ...p,
          tiers: [{ ...t, maxDataGb: 50 + t.maxDataGb }],
        };
        assert.equal(
          rank(
            { ...defaults, carrier: "10", data: "more", gb: String(50 + n) },
            [fake],
          ).length,
          Number(n === t.maxDataGb),
        );
      }
    }
  assert.equal(
    rank(
      { ...defaults, data: "50" },
      [plans[1]].map((p) => ({ ...p, provider: "外部" })),
    )[0].monthly,
    4125,
  );
  assert.equal(rank({ ...defaults, data: "more", gb: "51" }).length, 2);
  assert.equal(rank({ ...defaults, data: "all" }).length, 1);
  assert.equal(rank({ ...defaults, data: "all", call: "2" }).length, 0);
  assert.ok(rank({ ...defaults, bill: "1000" }).every((r) => r.saving < 0));
});
test("割引と通話", () => {
  const r = rank(
    {
      ...defaults,
      group: "toku",
      family: "1",
      set: "1",
      home: "toku",
      extra: "100",
    },
    [plans[4]],
  )[0];
  assert.equal(r.year, 4048 * 12 + 3850 - 1000 * 11);
  assert.equal(rank({ ...defaults, call: "1" }, [plans[3]])[0].call, 0);
  assert.equal(
    rank({ ...defaults, call: "2", app: "1" }, [plans[0]])[0].call,
    0,
  );
  assert.equal(rank(defaults, [{ ...plans[0], initial: null }]).length, 0);
  assert.equal(
    rank(defaults, [
      { ...plans[0], id: "b" },
      { ...plans[0], id: "a" },
    ])[0].p.id,
    "a",
  );
  assert.equal(
    campaign(
      {
        ...plans[0],
        campaignHighlight: {
          text: "x",
          terms: "x",
          until: "2025-01-01",
          source: "https://example.com",
        },
      },
      "2026-01-01",
    ),
    undefined,
  );
});
test("URL復元と公開範囲", () => {
  const base = "https://example.com/",
    i = { ...defaults, bill: "8100", carrier: "3", data: "more", gb: "99" };
  const full = encode(base, i, privateKeys);
  assert.deepEqual(decode(full).input, i);
  assert.equal(decode(full).missing.length, 0);
  const partial = encode(base, i, []);
  assert.ok(!partial.includes("8100") && !partial.includes("carrier"));
  assert.ok(decode(partial).missing.includes("bill"));
  assert.ok(decode(base + "?v=old&data=10&data=3#share=1&bill=-1").old);
  assert.ok(decode(base + "?data=10&data=3").missing.includes("data"));
  const x = new URL(tweet(full));
  assert.equal(x.searchParams.get("url"), full);
  assert.match(x.searchParams.get("text")!, /#格安SIM/);
});
