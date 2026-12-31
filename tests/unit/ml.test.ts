import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanArticleText } from "../../lib/nlpPipeline.ts";
import {
  PEEL_HOUSING_DATA,
  computeCagr,
  computeConservativeProjection,
  getSeriesByGeography,
} from "../../lib/housing.ts";

describe("NLP preprocessing mirror (fake_news.py)", () => {
  it("strips HTML tags, removes stopwords, and computes excessive punctuation ratio", () => {
    const out = cleanArticleText("<p>BREAKING!!! NASA discovered a new planet??? Wow!</p>");
    assert.equal(out.excessivePunctCount, 2);
    assert.equal(out.totalPunctCount, 7);
    assert.equal(out.excessivePunctuationRatio, Number((2 / 7).toFixed(4)));
    assert.ok(!out.cleanedText.includes("<p>"));
    assert.ok(!out.retainedTokens.map((t) => t.toLowerCase()).includes("a"));
    assert.ok(out.retainedTokens.includes("NASA"));
  });

  it("handles zero punctuation without division by zero", () => {
    const out = cleanArticleText("City council approved transit budget");
    assert.equal(out.excessivePunctuationRatio, 0);
    assert.equal(out.totalPunctCount, 0);
  });
});

describe("Peel Region housing dataset & conservative projection", () => {
  it("contains all 72 verified observations across 4 geographies", () => {
    assert.equal(PEEL_HOUSING_DATA.length, 72);
    assert.equal(getSeriesByGeography("Peel").length, 18);
    assert.equal(getSeriesByGeography("Brampton").length, 18);
    assert.equal(getSeriesByGeography("Caledon").length, 18);
    assert.equal(getSeriesByGeography("Mississauga").length, 18);
  });

  it("preserves missing Caledon condo values (2005–2009) as null rather than zero", () => {
    const caledon = getSeriesByGeography("Caledon");
    const earlyMissing = caledon.filter((r) => r.year <= 2009);
    assert.equal(earlyMissing.length, 5);
    for (const row of earlyMissing) {
      assert.equal(row.condoApt, null);
    }
  });

  it("computes exact Peel 2005–2022 CAGR (8.30%) and bounded conservative projection", () => {
    assert.equal(computeCagr(302347, 1171961, 17), 8.3);
    const projected = computeConservativeProjection(1171961, 0.083, 3);
    assert.ok(projected >= 1171961);
    assert.ok(projected <= Math.round(1171961 * 1.15 ** 3));
  });
});
