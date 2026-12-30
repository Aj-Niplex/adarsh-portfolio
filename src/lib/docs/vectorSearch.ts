import { PRODUCT_ORDER, getDocsCorpus, type DocChunk } from "@/lib/docs/corpus";

export type SearchResult = {
  id: string;
  product: string;
  productName: string;
  group: string;
  title: string;
  section?: string;
  url: string;
  snippet: string;
  score: number;
  matchedTerms: string[];
  updated?: string;
};

export type ProductCount = {
  id: string;
  name: string;
  count: number;
};

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do", "does", "for",
  "from", "get", "has", "have", "how", "i", "if", "in", "into", "is", "it", "its", "me",
  "my", "no", "not", "of", "on", "or", "our", "out", "so", "that", "the", "their", "them",
  "then", "there", "these", "they", "this", "to", "up", "use", "using", "was", "we", "were",
  "what", "when", "where", "which", "who", "why", "will", "with", "you", "your"
]);

function stem(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith("ies") && token.length > 4) return token.slice(0, -3) + "y";
  if (token.endsWith("ing") && token.length > 5) return token.slice(0, -3);
  if (token.endsWith("tion") && token.length > 6) return token.slice(0, -3) + "t";
  if (token.endsWith("ment") && token.length > 6) return token.slice(0, -4);
  if (token.endsWith("ed") && token.length > 4) return token.slice(0, -2);
  if (token.endsWith("es") && token.length > 4) return token.slice(0, -2);
  if (token.endsWith("ly") && token.length > 4) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) return token.slice(0, -1);
  return token;
}

function tokenizeWords(input: string): string[] {
  const raw = input
    .toLowerCase()
    .replace(/[^a-z0-9_+#.-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[-.]+|[-.]+$/g, ""))
    .filter((t) => t.length >= 2);

  const out: string[] = [];
  for (const t of raw) {
    if (STOPWORDS.has(t)) continue;
    out.push(t);
    // Split hyphenated/underscore identifiers so "approval-gate" also indexes "approval" & "gate"
    if (/[-_.]/.test(t)) {
      for (const part of t.split(/[-_.]+/)) {
        if (part.length >= 2 && !STOPWORDS.has(part)) out.push(part);
      }
    }
  }
  return out;
}

function buildFeatures(words: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  const bump = (k: string, w: number) => tf.set(k, (tf.get(k) || 0) + w);

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    bump("w:" + w, 1.0);
    const s = stem(w);
    if (s !== w) bump("s:" + s, 0.72);

    // Word bigram for phrase precision
    if (i + 1 < words.length) {
      bump("b:" + w + "_" + words[i + 1], 1.15);
    }

    // Character trigrams for typo/prefix/substring tolerance
    if (w.length >= 3 && w.length <= 28) {
      const padded = "^" + w + "$";
      const cap = Math.min(padded.length - 2, 16);
      for (let j = 0; j < cap; j++) {
        bump("c:" + padded.slice(j, j + 3), 0.38);
      }
    }
  }
  return tf;
}

type IndexedDoc = {
  chunk: DocChunk;
  titleLower: string;
  sectionLower: string;
  keywordsLower: string[];
  textLower: string;
  wordCount: number;
  bm25Tf: Map<string, number>;
  vec: Map<string, number>; // L2-normalized sparse TF-IDF vector
};

type VectorIndex = {
  docs: IndexedDoc[];
  idf: Map<string, number>;
  avgLen: number;
  wordDf: Map<string, number>;
  products: ProductCount[];
};

let indexCache: VectorIndex | null = null;

function buildIndex(): VectorIndex {
  const corpus = getDocsCorpus();
  const n = corpus.length || 1;
  const rawTfDocs: Map<string, number>[] = [];
  const df = new Map<string, number>();
  const wordDf = new Map<string, number>();
  const bm25Tfs: Map<string, number>[] = [];
  const countsByProduct = new Map<string, { name: string; count: number }>();

  let totalLen = 0;

  for (const chunk of corpus) {
    const prev = countsByProduct.get(chunk.product);
    if (prev) prev.count += 1;
    else countsByProduct.set(chunk.product, { name: chunk.productName, count: 1 });

    const titleWords = tokenizeWords(chunk.title);
    const sectionWords = tokenizeWords(chunk.section || "");
    const kwWords = tokenizeWords(chunk.keywords.join(" "));
    const prodWords = tokenizeWords(chunk.productName);
    const textWords = tokenizeWords(chunk.text);

    const allWords = [...titleWords, ...sectionWords, ...kwWords, ...textWords];
    totalLen += Math.max(1, textWords.length);

    // Weighted BM25 term counts (boosted fields)
    const bm25 = new Map<string, number>();
    const addField = (ws: string[], weight: number) => {
      for (const w of ws) {
        bm25.set(w, (bm25.get(w) || 0) + weight);
        const s = stem(w);
        if (s !== w) bm25.set("~" + s, (bm25.get("~" + s) || 0) + weight * 0.7);
      }
    };
    addField(titleWords, 3.2);
    addField(sectionWords, 2.4);
    addField(kwWords, 2.6);
    addField(prodWords, 1.8);
    addField(textWords, 1.0);
    bm25Tfs.push(bm25);

    for (const key of bm25.keys()) {
      wordDf.set(key, (wordDf.get(key) || 0) + 1);
    }

    // Sparse vector features (word + stem + bigram + char 3-gram)
    const feat = buildFeatures([...allWords, ...titleWords, ...prodWords]);
    rawTfDocs.push(feat);
    for (const key of feat.keys()) {
      df.set(key, (df.get(key) || 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  for (const [k, count] of df.entries()) {
    idf.set(k, Math.log((n + 1) / (count + 0.5)) + 1);
  }

  const docs: IndexedDoc[] = corpus.map((chunk, i) => {
    const raw = rawTfDocs[i];
    let normSq = 0;
    const weighted = new Map<string, number>();
    for (const [k, tf] of raw.entries()) {
      const w = (1 + Math.log(tf)) * (idf.get(k) || 1);
      weighted.set(k, w);
      normSq += w * w;
    }
    const norm = Math.sqrt(normSq) || 1;
    const vec = new Map<string, number>();
    for (const [k, w] of weighted.entries()) {
      vec.set(k, w / norm);
    }

    return {
      chunk,
      titleLower: chunk.title.toLowerCase(),
      sectionLower: (chunk.section || "").toLowerCase(),
      keywordsLower: chunk.keywords.map((k) => k.toLowerCase()),
      textLower: chunk.text.toLowerCase(),
      wordCount: Math.max(1, tokenizeWords(chunk.text).length),
      bm25Tf: bm25Tfs[i],
      vec
    };
  });

  const products: ProductCount[] = [];
  const seen = new Set<string>();
  for (const p of PRODUCT_ORDER) {
    const hit = countsByProduct.get(p.id);
    if (hit) {
      products.push({ id: p.id, name: hit.name, count: hit.count });
      seen.add(p.id);
    }
  }
  for (const [id, info] of countsByProduct.entries()) {
    if (!seen.has(id)) products.push({ id, name: info.name, count: info.count });
  }

  return { docs, idf, avgLen: totalLen / n, wordDf, products };
}

function getIndex(): VectorIndex {
  if (!indexCache) indexCache = buildIndex();
  return indexCache;
}

function makeSnippet(text: string, terms: string[], maxLen = 210): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const lower = clean.toLowerCase();
  let bestPos = -1;
  for (const t of terms) {
    const pos = lower.indexOf(t);
    if (pos >= 0 && (bestPos < 0 || pos < bestPos)) bestPos = pos;
  }
  if (bestPos < 0) return clean.slice(0, maxLen - 1).trimEnd() + "…";
  const start = Math.max(0, bestPos - Math.floor(maxLen * 0.3));
  let sliceStart = start;
  if (sliceStart > 0) {
    const sp = clean.indexOf(" ", sliceStart);
    if (sp > sliceStart && sp - sliceStart < 18) sliceStart = sp + 1;
  }
  let end = Math.min(clean.length, sliceStart + maxLen);
  if (end < clean.length) {
    const sp = clean.lastIndexOf(" ", end);
    if (sp > sliceStart + maxLen * 0.6) end = sp;
  }
  return (sliceStart > 0 ? "…" : "") + clean.slice(sliceStart, end).trim() + (end < clean.length ? "…" : "");
}

export function getSearchProducts(): ProductCount[] {
  return getIndex().products;
}

export function getFeaturedPages(product?: string, limit = 8): SearchResult[] {
  const { docs } = getIndex();
  const seenUrls = new Set<string>();
  const picked: SearchResult[] = [];
  const candidates = docs.filter(
    (d) =>
      (!product || d.chunk.product === product) &&
      (d.chunk.url.endsWith("/overview") ||
        d.chunk.url.endsWith("/about") ||
        d.chunk.url === "/projects/niplex-mcp" ||
        d.chunk.url === "/projects")
  );
  for (const d of candidates) {
    if (seenUrls.has(d.chunk.url)) continue;
    seenUrls.add(d.chunk.url);
    picked.push({
      id: d.chunk.id,
      product: d.chunk.product,
      productName: d.chunk.productName,
      group: d.chunk.group,
      title: d.chunk.title,
      section: d.chunk.section,
      url: d.chunk.url,
      snippet: makeSnippet(d.chunk.text, [], 180),
      score: 1,
      matchedTerms: [],
      updated: d.chunk.updated
    });
    if (picked.length >= limit) break;
  }
  return picked;
}

export function searchDocs(
  query: string,
  opts?: { product?: string; limit?: number }
): SearchResult[] {
  const trimmed = query.trim();
  const limit = Math.max(1, Math.min(20, opts?.limit ?? 8));
  const product = opts?.product && opts.product !== "all" ? opts.product.trim().toLowerCase() : undefined;

  if (!trimmed) return getFeaturedPages(product, limit);

  const idx = getIndex();
  const qLower = trimmed.toLowerCase();
  const qWords = tokenizeWords(trimmed);
  const uniqueWords = [...new Set(qWords)];
  const uniqueStems = [...new Set(uniqueWords.map(stem))];

  // Build normalized query sparse vector
  const qFeat = buildFeatures(qWords.length ? qWords : [qLower]);
  let qNormSq = 0;
  const qWeighted = new Map<string, number>();
  for (const [k, tf] of qFeat.entries()) {
    const idf = idx.idf.get(k) || 1.2;
    const w = (1 + Math.log(tf)) * idf;
    qWeighted.set(k, w);
    qNormSq += w * w;
  }
  const qNorm = Math.sqrt(qNormSq) || 1;
  const qVec = new Map<string, number>();
  for (const [k, w] of qWeighted.entries()) {
    qVec.set(k, w / qNorm);
  }

  const nDocs = idx.docs.length || 1;
  const k1 = 1.4;
  const b = 0.72;
  const scored: { doc: IndexedDoc; rawScore: number; matched: string[] }[] = [];

  for (const doc of idx.docs) {
    if (product && doc.chunk.product !== product) continue;

    // 1. Cosine similarity on L2-normalized sparse TF-IDF vector (words + bigrams + char 3-grams)
    let cosine = 0;
    for (const [k, qv] of qVec.entries()) {
      const dv = doc.vec.get(k);
      if (dv !== undefined) cosine += qv * dv;
    }

    // 2. BM25 lexical score over boosted fields
    let bm25 = 0;
    const matched: string[] = [];
    for (const w of uniqueWords) {
      const tf = doc.bm25Tf.get(w) || 0;
      const stKey = "~" + stem(w);
      const stTf = doc.bm25Tf.get(stKey) || 0;
      const effTf = tf > 0 ? tf : stTf * 0.75;
      if (effTf <= 0) continue;

      matched.push(w);
      const dfKey = tf > 0 ? w : stKey;
      const df = idx.wordDf.get(dfKey) || 0;
      const idf = Math.log(1 + (nDocs - df + 0.5) / (df + 0.5));
      const denom = effTf + k1 * (1 - b + (b * doc.wordCount) / idx.avgLen);
      bm25 += (idf * (effTf * (k1 + 1))) / denom;
    }

    // 3. Exact phrase, title/section, product, and keyword boosts
    let boost = 0;
    const prodLower = doc.chunk.productName.toLowerCase();
    if (qLower.length >= 3) {
      if (doc.titleLower.includes(qLower)) boost += 1.25;
      if (doc.sectionLower.includes(qLower)) boost += 0.95;
      if (doc.keywordsLower.some((kw) => kw.includes(qLower))) boost += 0.75;
      if (doc.textLower.includes(qLower)) boost += 0.55;
    }

    // Coverage bonus + product-name alignment (ensures 2/2 concepts beat 1/2 short identifier hits)
    if (uniqueWords.length > 1) {
      const coverage = matched.length / uniqueWords.length;
      boost += coverage * 1.6;
      const prodHits = uniqueWords.filter((w) => w.length >= 3 && prodLower.includes(w)).length;
      if (prodHits > 0 && matched.length >= 2) boost += 0.65 * prodHits;
    } else if (uniqueStems.length === 1 && doc.titleLower.includes(uniqueStems[0])) {
      boost += 0.45;
    }

    const rawScore = cosine * 3.1 + Math.min(bm25, 18) * 0.24 + boost;
    if (matched.length === 0 ? cosine < 0.035 : rawScore < 0.18) continue;

    scored.push({ doc, rawScore, matched });
  }

  // Fuzzy char-trigram fallback when exact/stemmed matching finds nothing (e.g. misspelled queries)
  if (scored.length === 0 && uniqueWords.length > 0) {
    const qTri = new Map<string, number>();
    let qTriNormSq = 0;
    for (const w of uniqueWords) {
      if (w.length < 3) continue;
      const padded = "^" + w + "$";
      for (let j = 0; j < Math.min(padded.length - 2, 16); j++) {
        const g = "c:" + padded.slice(j, j + 3);
        qTri.set(g, (qTri.get(g) || 0) + 1);
      }
    }
    for (const v of qTri.values()) qTriNormSq += v * v;
    const qTriNorm = Math.sqrt(qTriNormSq) || 1;
    if (qTri.size > 0) {
      for (const doc of idx.docs) {
        if (product && doc.chunk.product !== product) continue;
        let dot = 0;
        let hits = 0;
        for (const [g, qv] of qTri.entries()) {
          const dv = doc.vec.get(g);
          if (dv !== undefined) {
            dot += (qv / qTriNorm) * dv;
            hits += 1;
          }
        }
        const ratio = hits / qTri.size;
        if (ratio >= 0.45 && dot > 0.015) {
          scored.push({ doc, rawScore: ratio * 0.7 + dot * 2.5, matched: [] });
        }
      }
    }
  }

  scored.sort((a, b) => b.rawScore - a.rawScore);

  const topScore = scored[0]?.rawScore || 1;
  const seenUrl = new Set<string>();
  const results: SearchResult[] = [];

  for (const item of scored) {
    // Avoid returning duplicate slices from the exact same URL anchor
    if (seenUrl.has(item.doc.chunk.url)) continue;
    seenUrl.add(item.doc.chunk.url);

    const normalized = Math.min(1, Math.round((item.rawScore / Math.max(topScore, 1.2)) * 1000) / 1000);
    results.push({
      id: item.doc.chunk.id,
      product: item.doc.chunk.product,
      productName: item.doc.chunk.productName,
      group: item.doc.chunk.group,
      title: item.doc.chunk.title,
      section: item.doc.chunk.section,
      url: item.doc.chunk.url,
      snippet: makeSnippet(item.doc.chunk.text, item.matched.length ? item.matched : [qLower]),
      score: normalized,
      matchedTerms: item.matched,
      updated: item.doc.chunk.updated
    });
    if (results.length >= limit) break;
  }

  return results;
}
