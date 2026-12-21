// core/canonical: R-S1 serializer, UTF-8 helpers, pure-JS SHA-256 (no node:crypto, so the
// same module runs unchanged in a browser build; V-S1 platform parity).

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });

/** UTF-8 encode a string. */
export function utf8(str) {
  return enc.encode(str);
}

/** Decode bytes as UTF-8 (malformed sequences become U+FFFD). Accepts any typed array or ArrayBuffer. */
export function fromUtf8(bytes) {
  return dec.decode(toU8(bytes));
}

export function toU8(bytes) {
  if (bytes instanceof Uint8Array) return bytes;
  if (typeof bytes === 'string') return utf8(bytes);
  if (ArrayBuffer.isView(bytes)) return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes instanceof ArrayBuffer) return new Uint8Array(bytes);
  throw new TypeError('expected bytes');
}

/** R-S1: canonical text of a JSON-LD artifact. Key order is the insertion order of the value. */
export function canonicalText(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

/** R-S1: canonical bytes. */
export function canonicalBytes(value) {
  return utf8(canonicalText(value));
}

/** R-S1: item hash = sha256 of the canonical bytes of one entry. */
export function itemSha256(entry) {
  return sha256Hex(canonicalBytes(entry));
}

/** Byte length of a string in UTF-8 (R-S12 budget unit). */
export function utf8Length(str) {
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const d = str.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) { n += 4; i++; } else n += 3;
    } else n += 3;
  }
  return n;
}

// ---- SHA-256 (FIPS 180-4) ----
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** sha256 of bytes (or of a string's UTF-8 bytes), as lowercase hex. */
export function sha256Hex(input) {
  const msg = toU8(input);
  const len = msg.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(total);
  buf.set(msg);
  buf[len] = 0x80;
  const bitLenHi = Math.floor(len / 0x20000000);
  const bitLenLo = (len * 8) >>> 0;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, bitLenHi);
  dv.setUint32(total - 4, bitLenLo);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const W = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  let out = '';
  for (let i = 0; i < 8; i++) out += H[i].toString(16).padStart(8, '0');
  return out;
}

/** RFC 6901 reference-token escaping. */
export function esc(s) {
  return String(s).replace(/~/g, '~0').replace(/\//g, '~1');
}

/** JavaScript string order comparator (UTF-16 code units). */
export function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** R-S16 (v0.8): the bundled context IRI every artifact this release writes names. */
export const CONTEXT_IRI = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld';
/** R-S16 (v1.0, ruled 2026-12-12): the context a SemanticDataDictionary (version 4) is read and written in; every other
 * artifact keeps CONTEXT_IRI (sdd-v2.jsonld). */
export const CONTEXT_IRI_SDD = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld';
/** R-S16 (v0.8): the historical context of artifacts made by releases before v2.0; refused with E-USAGE, never fetched. */
export const CONTEXT_IRI_V1 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld';

/** `source.format` of an artifact made from Jira Assets input (R-S2, R-S34). */
export const JIRA_FORMAT = 'jira-assets-import/2021_09_15';
/** `source.format` of an artifact made from NSC input (R-S25, R-S34). */
export const NSC_FORMAT = 'nsc/1.0';
