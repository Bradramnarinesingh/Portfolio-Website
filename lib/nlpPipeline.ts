/**
 * Deterministic TypeScript mirror of `clean_text()` from
 * https://github.com/Bradramnarinesingh/fake-news-detector/blob/main/fake_news.py
 *
 * Used strictly for inspecting preprocessing and feature extraction (HTML stripping,
 * excessive punctuation ratio, stopword filtering, and term counts).
 * Does NOT simulate model predictions or fabricate confidence scores.
 */

const ENGLISH_STOPWORDS = new Set([
  "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours",
  "yourself", "yourselves", "he", "him", "his", "himself", "she", "her", "hers", "herself",
  "it", "its", "itself", "they", "them", "their", "theirs", "themselves", "what", "which",
  "who", "whom", "this", "that", "these", "those", "am", "is", "are", "was", "were", "be",
  "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an",
  "the", "and", "but", "if", "or", "because", "as", "until", "while", "of", "at", "by",
  "for", "with", "about", "against", "between", "into", "through", "during", "before",
  "after", "above", "below", "to", "from", "up", "down", "in", "out", "on", "off", "over",
  "under", "again", "further", "then", "once", "here", "there", "when", "where", "why",
  "how", "all", "any", "both", "each", "few", "more", "most", "other", "some", "such", "no",
  "nor", "not", "only", "own", "same", "so", "than", "too", "very", "s", "t", "can", "will",
  "just", "don", "should", "now",
]);

export interface CleanTextOutput {
  cleanedText: string;
  excessivePunctuationRatio: number;
  excessivePunctCount: number;
  totalPunctCount: number;
  originalWordCount: number;
  retainedTokens: string[];
  removedStopwordCount: number;
  topTerms: Array<{ term: string; count: number }>;
}

export function cleanArticleText(rawText: string): CleanTextOutput {
  // 1. Remove HTML tags
  let text = rawText.replace(/<[^>]*>/g, "");

  // 2. Measure excessive punctuation ("!!!" / "???") vs total "!" / "?"
  const excessiveMatches = text.match(/!{2,}|\?{2,}/g) ?? [];
  const totalPunctMatches = text.match(/[!?]/g) ?? [];
  const excessivePunctCount = excessiveMatches.length;
  const totalPunctCount = totalPunctMatches.length;
  const excessivePunctuationRatio =
    totalPunctCount === 0 ? 0 : Number((excessivePunctCount / totalPunctCount).toFixed(4));

  // 3. Remove multi-punctuation bursts and non-alphanumeric characters
  text = text.replace(/!{2,}|\?{2,}/g, "");
  text = text.replace(/[^a-zA-Z0-9\s]/g, "");

  // 4. Case-insensitive English stopword removal
  const words = text.trim().length === 0 ? [] : text.trim().split(/\s+/);
  const retainedTokens = words.filter((word) => !ENGLISH_STOPWORDS.has(word.toLowerCase()));
  const cleanedText = retainedTokens.join(" ");

  const freq = new Map<string, number>();
  for (const token of retainedTokens) {
    const key = token.toLowerCase();
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }
  const topTerms = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([term, count]) => ({ term, count }));

  return {
    cleanedText,
    excessivePunctuationRatio,
    excessivePunctCount,
    totalPunctCount,
    originalWordCount: words.length,
    retainedTokens,
    removedStopwordCount: words.length - retainedTokens.length,
    topTerms,
  };
}

export const SAMPLE_HEADLINES = [
  {
    label: "Wire-style headline (from fake_news.py)",
    text: "Official sources confirm that NASA discovered a new planet beyond Pluto.",
  },
  {
    label: "Sensational punctuation example",
    text: "BREAKING!!! Study reveals coffee cures every disease known to humankind??? Click now!!",
  },
  {
    label: "HTML markup cleanup example",
    text: "<p>City council approved a <strong>4-year transit plan</strong> following public hearings on Tuesday.</p>",
  },
] as const;
