// Creates businesses/<slug>.json from a starter so you only fill in the details.
// Usage: npm run new -- <slug> "<Business Name>" [ivory|noir|steel|leather]
import { writeFile, access } from "node:fs/promises";

const [slug, name, theme = "ivory"] = process.argv.slice(2);
if (!slug || !name || !/^[a-z0-9-]{1,60}$/.test(slug)) {
  console.log('Usage: npm run new -- <slug> "<Business Name>" [ivory|noir|steel|leather]\n  slug: lowercase letters, digits and dashes');
  process.exit(1);
}
const file = `businesses/${slug}.json`;
try { await access(file); console.log(`${file} already exists`); process.exit(1); } catch {}

const starter = {
  slug, name,
  tagline: "",
  logo: "",
  theme,
  reviewUrl: "",
  googlePlaceId: "",
  poweredBy: { label: "", url: "" },
  contact: { phone: "", whatsapp: "", email: "", website: "", instagram: "", facebook: "", mapsUrl: "", address: "" },
  map: { query: "", zoom: 15 },
  sections: [],
  categories: [
    { id: "main", label: "Main product", good: ["Good quality"], bad: ["Limited range"] }
  ],
  general: {
    good: ["Friendly staff", "Fair prices", "Quick service"],
    bad: ["Long wait", "Prices weren't clear"]
  }
};
await writeFile(file, JSON.stringify(starter, null, 2) + "\n");
console.log(`Created ${file}. Fill in the details, then run: npm run check`);
