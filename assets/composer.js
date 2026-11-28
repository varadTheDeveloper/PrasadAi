/*
 * Template composer: turns the customer's own choices into a short review.
 *
 * It only ever says what the customer picked (star rating, category, the chips
 * they tapped, and their own note). It never adds claims of its own, so the
 * result stays a description of their real visit. `variant` changes wording
 * and order so "try another wording" gives a fresh phrasing of the same facts.
 */
(function (root) {
  "use strict";

  var T = {
    en: {
      open: {
        5: ["Really happy with my visit to {name}.", "Great experience at {name}.", "Had a lovely time at {name}.", "Very glad I came to {name}.", "Excellent experience at {name}.", "So pleased I chose {name}.", "{name} was a great choice."],
        4: ["Good experience at {name}.", "Pleased with my visit to {name}.", "A good visit to {name} overall.", "Nice experience at {name}.", "Satisfied with my visit to {name}."],
        3: ["My visit to {name} was okay.", "Mixed experience at {name}.", "Decent visit to {name}, with some ups and downs."],
        2: ["My visit to {name} was disappointing.", "Not the best experience at {name}."],
        1: ["Unhappy with my visit to {name}.", "A poor experience at {name}, unfortunately."]
      },
      cat: ["I came for {cat}.", "I was looking at {cat}.", "Went there for {cat}."],
      good: ["What I liked: {list}.", "{List} stood out for me.", "Highlights were {list}.", "I especially liked {list}.", "Really appreciated {list}."],
      goodOne: ["What I liked: {list}.", "{List} stood out for me.", "The highlight was {list}.", "I especially liked the {list}.", "Really appreciated the {list}."],
      goodLow: ["On the plus side: {list}.", "The good part: {list}."],
      badMild: ["One thing to improve: {list}.", "Small suggestion: {list}."],
      bad: ["What could be better: {list}.", "Where it fell short: {list}."],
      close: {
        5: ["Would recommend.", "Will be back.", "Recommended to friends and family.", "Happy to recommend them.", "Definitely recommend."],
        4: ["Would visit again.", "Worth a visit."],
        3: ["Hope it gets better.", "Might try again."],
        2: ["Hope they sort this out."],
        1: ["Hope they sort this out."]
      },
      and: "and"
    },
    hinglish: {
      open: {
        5: ["{name} mein experience bahut achha raha.", "{name} jaake bahut khushi hui.", "{name} mein bahut achha anubhav raha.", "{name} ka experience ekdum badhiya raha.", "{name} se bahut satisfied hain."],
        4: ["{name} mein achha experience raha.", "{name} ka visit kaafi achha tha."],
        3: ["{name} ka experience theek-thaak raha.", "{name} mein mixed experience raha."],
        2: ["{name} ka experience kuch khaas nahi raha."],
        1: ["{name} ka experience achha nahi raha."]
      },
      cat: ["{Cat} dekhne gaye the.", "{Cat} ke liye gaye the."],
      good: ["{List} bahut pasand aaya.", "Sabse achha laga: {list}.", "{List} kaafi badhiya tha.", "Khaas taur pe {list} achha laga."],
      goodOne: ["{List} bahut pasand aaya.", "Sabse achha laga: {list}."],
      goodLow: ["Achhi baat: {list}.", "{List} theek tha."],
      badMild: ["Bas ek cheez mein sudhaar ho sakta hai: {list}.", "Chhota sa suggestion: {list}."],
      bad: ["Yeh behtar ho sakta tha: {list}.", "Thodi dikkat hui: {list}."],
      close: {
        5: ["Zaroor recommend karenge.", "Phir se aayenge.", "Sabko recommend karenge.", "Ekdum recommended."],
        4: ["Dobara aayenge.", "Ek baar zaroor jaayein."],
        3: ["Umeed hai aage behtar hoga."],
        2: ["Umeed hai isse theek karenge."],
        1: ["Umeed hai isse theek karenge."]
      },
      and: "aur"
    }
  };

  function pick(arr, n) { return arr[((n % arr.length) + arr.length) % arr.length]; }
  function lowerFirst(s) { return s && s.charAt(0).toLowerCase() + s.slice(1); }
  function upperFirst(s) { return s && s.charAt(0).toUpperCase() + s.slice(1); }

  // Keep acronyms ("LED", "CNC", "4Cs") as written; lowercase everything else's first letter.
  function soft(s) { return /^[A-Z0-9]{2,}/.test(s) ? s : lowerFirst(s); }

  function list(items, word) {
    var xs = items.map(soft);
    if (xs.length <= 1) return xs.join("");
    return xs.slice(0, -1).join(", ") + " " + word + " " + xs[xs.length - 1];
  }

  // Rotate a list by n so different variants lead with different items.
  function rotate(items, n) {
    if (!items.length) return items;
    var k = n % items.length;
    return items.slice(k).concat(items.slice(0, k));
  }

  function fill(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, function (_, key) {
      var lower = key.toLowerCase();
      var v = vars[lower] == null ? "" : String(vars[lower]);
      return key.charAt(0) === key.charAt(0).toUpperCase() ? upperFirst(v) : v;
    });
  }

  function endWithStop(s) {
    s = s.trim();
    return /[.!?।]$/.test(s) ? s : s + ".";
  }

  /**
   * @param {object} o
   * @param {string} o.name      business name
   * @param {number} o.rating    1-5, chosen by the customer
   * @param {string} [o.category] category label the customer picked
   * @param {string[]} [o.good]  chips the customer tapped as positives
   * @param {string[]} [o.bad]   chips the customer tapped as negatives
   * @param {string} [o.note]    customer's own words, kept verbatim
   * @param {"en"|"hinglish"} [o.lang]
   * @param {number} [o.variant] wording variant
   */
  function compose(o) {
    var L = T[o.lang] || T.en;
    var r = Math.max(1, Math.min(5, Math.round(o.rating || 5)));
    var v = o.variant || 0;
    var good = rotate(o.good || [], v);
    var bad = rotate(o.bad || [], v);
    var parts = [];

    parts.push(fill(pick(L.open[r], v), { name: o.name }));
    if (o.category) parts.push(fill(pick(L.cat, v + 1), { cat: soft(o.category) }));

    var goodSet = r <= 2 ? L.goodLow : good.length === 1 ? L.goodOne : L.good;
    var goodLine = good.length ? fill(pick(goodSet, v + 2), { list: list(good, L.and) }) : "";
    var badLine = bad.length ? fill(pick(r >= 4 ? L.badMild : L.bad, v), { list: list(bad, L.and) }) : "";

    // Lead with what matters most for the rating.
    if (r <= 2) { if (badLine) parts.push(badLine); if (goodLine) parts.push(goodLine); }
    else { if (goodLine) parts.push(goodLine); if (badLine) parts.push(badLine); }

    if (o.note && o.note.trim()) parts.push(endWithStop(o.note));
    parts.push(pick(L.close[r], v + 3));

    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  var api = { compose: compose, languages: Object.keys(T) };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ReviewComposer = api;
})(typeof window !== "undefined" ? window : globalThis);
