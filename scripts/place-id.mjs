// Turns a Google link (search result, "searchviewer", Maps) or a listing id like
// 0x3bda596666aaebc5:0x8595eaba852b6238 into a Place ID and a direct review link.
// Usage: npm run placeid -- "<google link or listing id>"
const input = process.argv.slice(2).join(" ").trim();
if (!input) {
  console.log('Usage: npm run placeid -- "<google link or 0x...:0x... listing id>"');
  process.exit(1);
}

// Listing ids can sit in the link as plain text, URL-encoded, or inside base64 blobs (often nested).
function findListingId(text, depth = 0) {
  let plain = text;
  try { plain = decodeURIComponent(text.replace(/%(?![0-9a-f]{2})/gi, "%25")); } catch { /* binary or half-encoded: search it as is */ }
  const m = plain.match(/0x[0-9a-f]{6,16}:0x[0-9a-f]{6,16}/i);
  if (m) return { id: m[0].toLowerCase(), name: findName(plain) };
  if (depth > 3) return null;
  for (const blob of plain.match(/[A-Za-z0-9+/_-]{24,}={0,2}/g) || []) {
    const decoded = Buffer.from(blob.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1");
    const hit = findListingId(decoded, depth + 1);
    if (hit) return { id: hit.id, name: hit.name || findName(decoded) };
  }
  return null;
}

function findName(text) {
  const m = text.match(/[\x20-\x7e]{8,}/g) || [];
  return m.find((s) => /[a-z] [A-Za-z&]/.test(s) && !/https?:|container|=/.test(s))?.replace(/^[^A-Za-z]+/, "") || "";
}

function toPlaceId(listingId) {
  const [a, b] = listingId.split(":").map((h) => BigInt(h));
  const buf = Buffer.alloc(20);
  buf.set([0x0a, 0x12, 0x09]);
  buf.writeBigUInt64LE(a, 3);
  buf[11] = 0x11;
  buf.writeBigUInt64LE(b, 12);
  return buf.toString("base64url");
}

if (/^ChIJ[A-Za-z0-9_-]+$/.test(input)) {
  console.log(`Already a Place ID.\nReview link: https://search.google.com/local/writereview?placeid=${input}`);
  process.exit(0);
}

const hit = findListingId(input);
if (!hit) {
  console.log("No listing id found in that link. Open the shop on Google Maps, tap Share, and use that link instead.");
  process.exit(1);
}
const placeId = toPlaceId(hit.id);
const cid = BigInt(hit.id.split(":")[1]).toString();
if (hit.name) console.log(`Shop:        ${hit.name}`);
console.log(`Listing id:  ${hit.id}`);
console.log(`Place ID:    ${placeId}      <- put this in "googlePlaceId"`);
console.log(`Review link: https://search.google.com/local/writereview?placeid=${placeId}`);
console.log(`Maps link:   https://maps.google.com/?cid=${cid}`);
