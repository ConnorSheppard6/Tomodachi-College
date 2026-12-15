// Tomodachi College game logic (runs after the page markup).
(() => {
  "use strict";

  // ---------- Config ----------
  const SPEED = new URLSearchParams(location.search).has("debug") ? 120 : 1; // ?debug speeds time up 120x
  const HOUR = 3600 * 1000;
  const MIN = 60 * 1000;
  const STORAGE_KEY = "tomodachi-college-v1";

  // ---------- Shop catalog ----------
  const SHOP = [
    { id: "beanbag",    cat: "furniture", name: "Bean Bag",     icon: "🛋️", price: 60 },
    { id: "rainbowrug", cat: "furniture", name: "Rainbow Rug",  icon: "🌈", price: 50 },
    { id: "neon",       cat: "furniture", name: "Neon Heart",   icon: "💗", price: 70 },
    { id: "fridge",     cat: "furniture", name: "Mini Fridge",  icon: "🧊", price: 80 },
    { id: "trophy",     cat: "furniture", name: "Trophy",       icon: "🏆", price: 100 },
    { id: "sunglasses", cat: "style", name: "Sunglasses",   icon: "🕶️", price: 60,  extra: "sunglasses" },
    { id: "catears",    cat: "style", name: "Cat Ears",     icon: "🐱", price: 80,  extra: "catears" },
    { id: "flowers",    cat: "style", name: "Flower Crown", icon: "🌸", price: 90,  extra: "flowers" },
    { id: "crown",      cat: "style", name: "Royal Crown",  icon: "👑", price: 200, extra: "crown" },
    { id: "cat",        cat: "pet", name: "Cat",      icon: "🐱", price: 0 },
    { id: "goldfish",   cat: "pet", name: "Goldfish", icon: "🐠", price: 60 },
    { id: "hamster",    cat: "pet", name: "Hamster",  icon: "🐹", price: 80 },
    { id: "bunny",      cat: "pet", name: "Bunny",    icon: "🐰", price: 110 },
    { id: "puppy",      cat: "pet", name: "Puppy",    icon: "🐶", price: 150 },
    { id: "santa",      cat: "style", name: "Santa Hat", icon: "🎅", price: 75, extra: "santa", months: [12] },
    { id: "wpclassic", cat: "wallpaper", name: "Classic Dots",   icon: "🏠", price: 0 },
    { id: "wpmint",    cat: "wallpaper", name: "Mint Stripes",   icon: "🌿", price: 60 },
    { id: "wplemon",   cat: "wallpaper", name: "Lemon Zest",     icon: "🍋", price: 70 },
    { id: "wpcheck",   cat: "wallpaper", name: "Lavender Check", icon: "🟪", price: 80 },
    { id: "wpplaid",   cat: "wallpaper", name: "Cozy Plaid",     icon: "🧣", price: 90 },
    { id: "wpsnow",    cat: "wallpaper", name: "Snowflakes",     icon: "❄️", price: 90, months: [12, 1, 2] },
    { id: "wpsakura",  cat: "wallpaper", name: "Cherry Blossom", icon: "🌸", price: 100 },
    { id: "wpsunset",  cat: "wallpaper", name: "Sunset Waves",   icon: "🌅", price: 100 },
    { id: "wphearts",  cat: "wallpaper", name: "Pixel Hearts",   icon: "💖", price: 110 },
    { id: "wpclouds",  cat: "wallpaper", name: "Cloudy Sky",     icon: "☁️", price: 110 },
    { id: "wpbrick",   cat: "wallpaper", name: "Brick Loft",     icon: "🧱", price: 130 },
    { id: "wpstars",   cat: "wallpaper", name: "Starry Night",   icon: "🌙", price: 150 },
    // ----- clothes -----
    { id: "flannel",    cat: "clothes", name: "Flannel Shirt",   icon: "🟥", price: 70,  top: "flannel" },
    { id: "jersey",     cat: "clothes", name: "Football Jersey", icon: "🏈", price: 80,  top: "jersey" },
    { id: "sweater",    cat: "clothes", name: "Cable Sweater",   icon: "🧶", price: 80,  top: "sweater" },
    { id: "tracksuit",  cat: "clothes", name: "Tracksuit",       icon: "🏃", price: 90,  top: "tracksuit" },
    { id: "cardigan",   cat: "clothes", name: "Cardigan",        icon: "💜", price: 90,  top: "cardigan" },
    { id: "denim",      cat: "clothes", name: "Denim Jacket",    icon: "👖", price: 110, top: "denim" },
    { id: "overalls",   cat: "clothes", name: "Overalls",        icon: "🌻", price: 110, top: "overalls" },
    { id: "dress",      cat: "clothes", name: "Sundress",        icon: "👗", price: 120, top: "dress" },
    { id: "varsity",    cat: "clothes", name: "Varsity Jacket",  icon: "🧥", price: 150, top: "varsity" },
    { id: "suit",       cat: "clothes", name: "Suit & Tie",      icon: "👔", price: 180, top: "suit" },
    // ----- face wear that isn't glasses -----
    { id: "bandaid",    cat: "style", name: "Bandage",      icon: "🩹", price: 30,  extra: "bandaid" },
    { id: "lollipop",   cat: "style", name: "Lollipop",     icon: "🍭", price: 40,  extra: "lollipop" },
    { id: "eyeblack",   cat: "style", name: "Eye Black",    icon: "🏈", price: 50,  extra: "eyeblack" },
    { id: "bubblegum",  cat: "style", name: "Bubble Gum",   icon: "🫧", price: 50,  extra: "bubblegum" },
    { id: "mustache",   cat: "style", name: "Mustache",     icon: "🥸", price: 60,  extra: "mustache" },
    { id: "eyepatch",   cat: "style", name: "Eye Patch",    icon: "🏴‍☠️", price: 70,  extra: "eyepatch" },
    { id: "beard",      cat: "style", name: "Beard",        icon: "🧔", price: 90,  extra: "beard" },
    // ----- dorm decor -----
    { id: "neonbeer",   cat: "furniture", name: "Neon Beer Sign", icon: "🍺", price: 90 },
    { id: "dartboard",  cat: "furniture", name: "Dartboard",      icon: "🎯", price: 60 },
    { id: "dumbbells",  cat: "furniture", name: "Dumbbells",      icon: "🏋️", price: 70 },
    { id: "guitar",     cat: "furniture", name: "Guitar",         icon: "🎸", price: 120 },
    { id: "console",    cat: "furniture", name: "Game Console",   icon: "🎮", price: 130 },
    { id: "basketball", cat: "furniture", name: "Basketball",     icon: "🏀", price: 45 },
    { id: "plaidbed",   cat: "furniture", name: "Plaid Blanket",  icon: "🟩", price: 100 },
    { id: "freeze",     cat: "boost", name: "Streak Freeze", icon: "🧊", price: 100, consumable: true, max: 2 },
    // ----- more furniture -----
    { id: "suncatcher", cat: "furniture", name: "Sun Catcher",   icon: "💎", price: 40 },
    { id: "teddy",      cat: "furniture", name: "Teddy Plushie", icon: "🧸", price: 55 },
    { id: "lavalamp",   cat: "furniture", name: "Lava Lamp",     icon: "🫧", price: 75 },
    { id: "skateboard", cat: "furniture", name: "Skateboard",    icon: "🛹", price: 90 },
    { id: "heartbed",   cat: "furniture", name: "Heart Blanket", icon: "💞", price: 110 },
    { id: "chair",      cat: "furniture", name: "Gaming Chair",  icon: "🪑", price: 140 },
    { id: "snowman",    cat: "furniture", name: "Window Snowman", icon: "⛄", price: 60, months: [12, 1] },
    // ----- more styles -----
    { id: "starclips",  cat: "style", name: "Star Clips",    icon: "⭐", price: 50,  extra: "starclips" },
    { id: "partyhat",   cat: "style", name: "Party Hat",     icon: "🥳", price: 70,  extra: "partyhat" },
    { id: "heartshades",cat: "style", name: "Heart Shades",  icon: "💖", price: 90,  extra: "heartshades" },
    { id: "buckethat",  cat: "style", name: "Bucket Hat",    icon: "👒", price: 110, extra: "buckethat" },
    { id: "wizard",     cat: "style", name: "Wizard Hat",    icon: "🧙", price: 160, extra: "wizard" },
    { id: "shellpeach", cat: "style", name: "Peach Shell",   icon: "🍑", price: 120, shell: "#ffbe9c" },
    { id: "shellgold",  cat: "style", name: "Gold Shell",    icon: "✨", price: 250, shell: "#f5cf5b" },
    { id: "shellgalaxy",cat: "style", name: "Galaxy Shell",  icon: "🌌", price: 300, shell: "#4b3c9e" },
    // ----- more pets -----
    { id: "snail",      cat: "pet", name: "Snail",       icon: "🐌", price: 50 },
    { id: "parakeet",   cat: "pet", name: "Parakeet",    icon: "🦜", price: 120 },
    { id: "turtle",     cat: "pet", name: "Turtle",      icon: "🐢", price: 130 },
    { id: "owl",        cat: "pet", name: "Owl",         icon: "🦉", price: 180 },
    { id: "dragon",     cat: "pet", name: "Baby Dragon", icon: "🐉", price: 400, tag: "🌟 Legendary" },
    // ----- more boosts -----
    { id: "mystery",    cat: "boost", name: "Mystery Box", icon: "🎁", price: 80, instant: true, note: "Points, a streak freeze, or a box-exclusive item" },
    // box exclusives: only from Mystery Boxes and surprise gifts, never sold
    { id: "halo",       cat: "style", name: "Halo",          icon: "😇", price: 0, extra: "halo",       exclusive: true },
    { id: "unicorn",    cat: "style", name: "Unicorn Horn",  icon: "🦄", price: 0, extra: "unicorn",    exclusive: true },
    { id: "devilhorns", cat: "style", name: "Devil Horns",   icon: "😈", price: 0, extra: "devilhorns", exclusive: true },
    { id: "laurel",     cat: "style", name: "Golden Laurel", icon: "🏅", price: 0, extra: "laurel",     exclusive: true },
    { id: "propeller",  cat: "style", name: "Propeller Cap", icon: "🧢", price: 0, extra: "propeller",  exclusive: true },
    { id: "starshades", cat: "style", name: "Star Shades",   icon: "🌟", price: 0, extra: "starshades", exclusive: true },
    { id: "monocle",    cat: "style", name: "Monocle",       icon: "🧐", price: 0, extra: "monocle",    exclusive: true },
    { id: "mask",       cat: "style", name: "Hero Mask",     icon: "🦸", price: 0, extra: "mask",       exclusive: true },
    { id: "wpgalaxy",   cat: "wallpaper", name: "Galaxy",    icon: "🌌", price: 0, exclusive: true },
    { id: "phoenix",    cat: "pet",       name: "Golden Phoenix", icon: "🔥", price: 0, exclusive: true },
  ];
  const SHOP_EXTRA = Object.fromEntries(SHOP.filter((x) => x.extra).map((x) => [x.extra, x.id]));
  const START_POINTS = 50;
  // ---------- Economy (balanced for +5..+15 tokens; see README "Balance") ----------
  const POINTS_PER_TOKEN = 0.2; // a fed token pays 20% of its value in ⭐ (+5 -> 1, +10 -> 2, +15 -> 3)

  const CATS = {
    study:  { label: "Study/Work", icon: "📚", color: "var(--study)",  decay: 2.5, hint: "classes, homework, your job" },
    social: { label: "Social",     icon: "💬", color: "var(--social)", decay: 2.0, hint: "friends, family, community" },
    health: { label: "Health",     icon: "🍎", color: "var(--health)", decay: 2.5, hint: "body, mind and rest" },
  };

  // cooldown in minutes
  // Real-life actions, built around a balanced college day.
  // amt = meter boost, cd = minutes before it can be logged again, max = times per day.
  const ACTIONS = [
    // Study / Work: show up, do focused work, then stop
    { id: "class",    cat: "study",  label: "Went to class",                amt: 12, cd: 60,  max: 4 },
    { id: "study30",  cat: "study",  label: "Focused study block (30+ min)", amt: 10, cd: 45,  max: 5 },
    { id: "assign",   cat: "study",  label: "Finished an assignment",       amt: 15, cd: 60,  max: 3 },
    { id: "office",   cat: "study",  label: "Office hours / tutoring",      amt: 10, cd: 120, max: 2 },
    { id: "shift",    cat: "study",  label: "Worked a shift",               amt: 15, cd: 240, max: 1 },
    { id: "plan",     cat: "study",  label: "Planned tomorrow / to-do list", amt: 5, cd: 600, max: 1 },
    // Social: real connection, not just scrolling
    { id: "meal",     cat: "social", label: "Shared a meal with friends",   amt: 12, cd: 120, max: 2 },
    { id: "quality",  cat: "social", label: "Quality time, phones away",    amt: 12, cd: 180, max: 1 },
    { id: "family",   cat: "social", label: "Called or visited family",     amt: 10, cd: 240, max: 1 },
    { id: "club",     cat: "social", label: "Club, team or campus event",   amt: 15, cd: 180, max: 1 },
    { id: "text",     cat: "social", label: "Checked in on a friend",       amt: 5,  cd: 60,  max: 3 },
    { id: "help",     cat: "social", label: "Helped someone out",           amt: 10, cd: 120, max: 2 },
    // Health: body and mind, including rest and boundaries
    { id: "sleep",    cat: "health", label: "Slept 7–9 hours",              amt: 15, cd: 720, max: 1 },
    { id: "exercise", cat: "health", label: "Exercised or played a sport",  amt: 12, cd: 180, max: 1 },
    { id: "food",     cat: "health", label: "Ate a balanced meal",          amt: 8,  cd: 180, max: 3 },
    { id: "water",    cat: "health", label: "Drank a glass of water",       amt: 5,  cd: 60,  max: 6 },
    { id: "outside",  cat: "health", label: "Walked or got outside",        amt: 8,  cd: 90,  max: 2 },
    { id: "break",    cat: "health", label: "Took a real break",            amt: 5,  cd: 90,  max: 3 },
    { id: "mind",     cat: "health", label: "Meditated, journaled or therapy", amt: 10, cd: 180, max: 1 },
    { id: "hobby",    cat: "health", label: "Did a hobby just for fun",     amt: 10, cd: 240, max: 1 },
    { id: "logoff",   cat: "health", label: "Stopped working on time",      amt: 8,  cd: 720, max: 1 },
  ];
  const ACTION_BY_ID = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));
  const CUSTOM_MAX = 3; // custom entries per category per day
  const CUSTOM_AMT = 8, CUSTOM_CD = 30; // token sizes are small on purpose: it takes many real actions a day

  const YEARS = [
    { day: 0,  name: "Freshman" },
    { day: 7,  name: "Sophomore" },
    { day: 14, name: "Junior" },
    { day: 21, name: "Senior" },
    { day: 28, name: "Graduate 🎓" },
  ];

  const LINES = {
    happy:    ["Feeling great!", "Best semester ever!", "I've got this! ✨", "Balance is everything.", "Thanks for taking care of me!"],
    neutral:  ["Doing okay…", "Could use a token or two.", "Just another day on campus.", "What should we do next?"],
    stressed: ["I'm so behind on work…", "Is the midterm tomorrow?!", "Need to hit the books 📚", "My GPA is sweating."],
    lonely:   ["I miss my friends…", "Nobody's texted me today.", "Can we hang out with someone?", "Feeling a little lonely."],
    tired:    ["So… sleepy…", "I need real food.", "Running on vending machine snacks.", "Can we go for a walk?"],
    fainted:  ["…"],
    sleeping: ["Zzz… 💤", "Sleep mode: my needs drain slower at night 🌙", "Dreaming about finals… 😴", "Goodnight! See you tomorrow 🌙"],
    fed: {
      study:  ["Productive! 🧠", "Knowledge acquired!", "One step closer to graduating!"],
      social: ["Friends are the best! 💕", "That was fun!", "I feel connected."],
      health: ["Ahh, refreshing! 🌿", "My body thanks you!", "Feeling recharged."],
    },
  };

  // ---------- Looks ----------
  const LOOK_OPTS = {
    skin:    { label: "Skin",   kind: "color", values: ["#ffe0c7", "#f6c9a0", "#e0a878", "#c1865a", "#8d5a3b", "#5e3a25"] },
    hair:    { label: "Hair",   kind: "chip",  values: ["short", "long", "curly", "bun", "spiky", "buzz"] },
    hairColor:{ label: "Hair color", kind: "color", values: ["#2a1d17", "#5b3a29", "#a0663a", "#e8c26a", "#c4512f", "#f48fb1", "#6c8cff", "#e9e9f0"] },
    eyes:    { label: "Eyes",   kind: "color", values: ["#2f2a2a", "#6b4226", "#3d7bd9", "#3a9a5b", "#8a5cc7"] },
    top:     { label: "Top",    kind: "chip",  values: ["hoodie", "varsity", "flannel", "jersey", "denim", "sweater", "tracksuit", "suit", "dress", "cardigan", "overalls"] },
    outfit:  { label: "Top color", kind: "color", values: ["#f28b66", "#4f8ff7", "#3fb67a", "#9b6cf0", "#f06aa0", "#f3c24f", "#555a66", "#c23b3b"] },
    head:    { label: "Head",   kind: "chip",  values: ["none", "beanie", "headphones", "bow", "catears", "flowers", "crown", "santa",
                                                    "starclips", "partyhat", "buckethat", "wizard", "halo", "unicorn", "devilhorns", "laurel", "propeller"] },
    face:    { label: "Face",   kind: "chip",  values: ["none", "glasses", "sunglasses", "heartshades", "starshades", "monocle", "mask",
                                                    "mustache", "beard", "eyeblack", "eyepatch", "lollipop", "bandaid", "bubblegum"] },
    shell:   { label: "Shell",  kind: "color", values: ["#f6b0cb", "#c7b5f5", "#a9e5c8", "#a9d2fb", "#fde38a", "#3d4166", "#ffbe9c", "#f5cf5b", "#4b3c9e"] },
  };
  // shell color -> [hi, base, lo, rim, bezel, ink]
  const SHELLS = {
    "#f6b0cb": ["#ffd9e8", "#f6b0cb", "#e283a9", "#c9668f", "#a8607f", "#b65b84"],
    "#c7b5f5": ["#ece4ff", "#c7b5f5", "#a38be4", "#7f66c9", "#6c58ad", "#6f57b8"],
    "#a9e5c8": ["#dcf8ea", "#a9e5c8", "#74c7a0", "#4c9f7a", "#3f8566", "#3c8a66"],
    "#a9d2fb": ["#def0ff", "#a9d2fb", "#76b0ec", "#4a86c7", "#3f72ab", "#3a6fa8"],
    "#fde38a": ["#fff6d2", "#fde38a", "#f1c34c", "#c9982a", "#a87e22", "#a5781a"],
    "#3d4166": ["#666b96", "#3d4166", "#282b48", "#16182e", "#15172b", "#d9dcf5", true],
    "#ffbe9c": ["#ffe6d6", "#ffbe9c", "#f29a72", "#d1764f", "#b0603f", "#a85a3a"],
    "#f5cf5b": ["#fff6cf", "#f5cf5b", "#dcaa2c", "#b07d12", "#8f6510", "#8a600c"],
    "#4b3c9e": ["#8a7be0", "#4b3c9e", "#2a2066", "#1a1342", "#140f33", "#e3ddff", true],
  };
  function applyShell(color) {
    const t = SHELLS[color] || SHELLS["#f6b0cb"];
    const d = $("device");
    ["--s-hi", "--s", "--s-lo", "--s-rim", "--s-bezel", "--s-ink"].forEach((v, i) => d.style.setProperty(v, t[i]));
    d.classList.toggle("dark", !!t[6]);
  }
  const CHIP_NAMES = { short: "Short", long: "Long", curly: "Curly", bun: "Bun", spiky: "Spiky", buzz: "Buzz",
                       none: "None", glasses: "👓 Glasses", beanie: "🧢 Beanie", headphones: "🎧 Phones", bow: "🎀 Bow",
                       sunglasses: "🕶️ Shades", catears: "🐱 Cat Ears", flowers: "🌸 Flowers", crown: "👑 Crown",
                       santa: "🎅 Santa Hat", halo: "😇 Halo", starclips: "⭐ Star Clips", partyhat: "🥳 Party Hat",
                       heartshades: "💖 Heart Shades", buckethat: "👒 Bucket Hat", wizard: "🧙 Wizard Hat",
                       unicorn: "🦄 Unicorn Horn", devilhorns: "😈 Devil Horns", laurel: "🏅 Laurel", propeller: "🧢 Propeller Cap",
                       starshades: "🌟 Star Shades", monocle: "🧐 Monocle", mask: "🦸 Hero Mask",
                       mustache: "🥸 Mustache", beard: "🧔 Beard", eyeblack: "🏈 Eye Black", eyepatch: "🏴‍☠️ Eye Patch", lollipop: "🍭 Lollipop",
                       bandaid: "🩹 Bandage", bubblegum: "🫧 Bubble Gum",
                       hoodie: "Hoodie", varsity: "🧥 Varsity", flannel: "Flannel", jersey: "🏈 Jersey", denim: "Denim Jacket", sweater: "🧶 Sweater",
                       tracksuit: "Tracksuit", suit: "👔 Suit & Tie", dress: "👗 Sundress", cardigan: "Cardigan", overalls: "Overalls" };
  const DEFAULT_LOOK = { skin: "#ffe0c7", hair: "short", hairColor: "#5b3a29", eyes: "#2f2a2a", outfit: "#f28b66", top: "hoodie", head: "none", face: "none", shell: "#f6b0cb" };
  // accessories go in one of two slots: one on the head and one on the face
  const FACE_ITEMS = new Set(LOOK_OPTS.face.values);
  const slotOf = (item) => (FACE_ITEMS.has(item) ? "face" : "head");
  // older saves (and friends' older snapshots) had a single "extra"
  function withSlots(l) {
    if (l.extra !== undefined) {
      const x = l.extra;
      if (x && x !== "none") { if (!look_has(l, "face") && FACE_ITEMS.has(x)) l.face = x; else if (!look_has(l, "head") && !FACE_ITEMS.has(x)) l.head = x; }
      delete l.extra;
    }
    l.head = l.head || "none"; l.face = l.face || "none"; l.top = l.top || "hoodie";
    return l;
  }
  function look_has(l, k) { return l[k] && l[k] !== "none"; }

  const RARE_EXTRA = Object.fromEntries(SHOP.filter((x) => x.exclusive && x.extra).map((x) => [x.extra, x.id]));
  const SHOP_SHELL = Object.fromEntries(SHOP.filter((x) => x.shell).map((x) => [x.shell, x.id]));
  const SHOP_TOP = Object.fromEntries(SHOP.filter((x) => x.top).map((x) => [x.top, x.id]));
  function lockId(k, v) { return k === "head" || k === "face" ? (SHOP_EXTRA[v] || RARE_EXTRA[v]) : k === "shell" ? SHOP_SHELL[v] : k === "top" ? SHOP_TOP[v] : null; }
  function isUnlocked(k, v, owned) { const id = lockId(k, v); return !id || !!(owned && owned[id]); }
  const extraUnlocked = (v, owned) => isUnlocked(slotOf(v), v, owned);
  function randomLook(owned) {
    const l = {};
    for (const k in LOOK_OPTS) {
      const vals = LOOK_OPTS[k].values.filter((v) => isUnlocked(k, v, owned));
      l[k] = pick(vals);
    }
    return l;
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
  }

  // Hairstyles. Each gets the hair color `c` and `h` = { hi, lo, line } shades. The group around them adds an outline,
  // so details that shouldn't be outlined set their own stroke. All of them sit on the same head (top circle r34 at 60,58).
  const hd = (d, h, w = 1, op = 0.55) => `<path d="${d}" fill="none" stroke="${h}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  const HAIR_BACK = {
    long: (c, h) => `<path d="M23 56 C21 30 38 18 60 18 C82 18 99 30 97 56 L99 92 C100 100 98 106 96 111 C92 107 90 109 86 113 C83 109 79 110 76 112 L44 112 C41 110 37 109 34 113 C30 109 28 107 24 111 C22 106 20 100 21 92 Z" fill="${c}"/>
      ${hd("M27 66 Q25 88 29 106", h.lo, 1.4)}${hd("M93 66 Q95 88 91 106", h.lo, 1.4)}${hd("M31 72 Q30 90 33 104", h.hi, 1.4, 0.35)}`,
    bun: (c, h) => `<circle cx="60" cy="15" r="11.5" fill="${c}"/>
      ${hd("M51 11 Q60 4 69 11", h.lo, 1.2)}${hd("M50 17 Q60 9 70 17", h.lo, 1.2)}${hd("M54 7.5 Q60 5 65 7", h.hi, 2, 0.6)}
      <ellipse cx="60" cy="25.5" rx="8" ry="2.6" fill="#f06aa0" stroke="#c94a80" stroke-width=".8"/>`,
  };
  const HAIR_FRONT = {
    short: (c, h) => `<path d="M25 60 C22 38 36 19 60 19 C84 19 98 38 95 60 C94 52 91 45 86 39 C84 45 80 49 74 50 C76 45 74 42 70 41 C68 46 63 49 56 49 C59 45 58 42 55 40 C51 44 46 46 40 45 C38 42 36 41 33 42 C28 46 26 53 25 60 Z" fill="${c}"/>
      ${hd("M44 26 C46 32 45 38 42 42", h.lo, 1.2, 0.7)}${hd("M69 30 Q74 36 70.5 41", h.lo)}${hd("M58 30 Q61.5 36 56 40", h.lo)}${hd("M30 46 Q32 42 36 40", h.lo, 1, 0.45)}
      ${hd("M50 23.5 Q63 20.5 78 26", h.hi, 3)}`,
    long: (c, h) => `<path d="M26 50 C24 32 40 20 60 20 C80 20 96 32 94 50 C88 36 74 28 60 28 C46 28 32 36 26 50 Z" fill="${c}"/>
      <path d="M60 24 C50 24 38 28 32 38 C27 46 26 56 26 66 C25 76 27 86 30 93 C33 86 33 76 34 66 C35 56 40 46 48 40 C53 36 57 32 60 29 Z" fill="${c}"/>
      <path d="M60 24 C70 24 82 28 88 38 C93 46 94 56 94 66 C95 76 93 86 90 93 C87 86 87 76 86 66 C85 56 80 46 72 40 C67 36 63 32 60 29 Z" fill="${c}"/>
      ${hd("M60 23 L60 29", h.lo, 1.2, 0.8)}${hd("M31 56 Q29 72 31 86", h.lo)}${hd("M89 56 Q91 72 89 86", h.lo)}
      ${hd("M40 26 Q50 21.5 58 22", h.hi, 3)}${hd("M64 22.5 Q72 22.5 79 26", h.hi, 2.4, 0.4)}`,
    curly: (c, h) => `<path d="M24 62 C20 36 36 17 60 17 C84 17 100 36 96 62 C92 50 86 42 76 39 C66 44 54 44 44 39 C34 42 28 50 24 62 Z" fill="${c}"/>
      <g fill="${c}">${[[28, 59, 7], [26.5, 47, 8], [32, 35, 9], [42, 26, 10], [55.5, 21, 10.5], [69.5, 21.5, 10], [81.5, 27.5, 9.5], [90, 37.5, 9], [94, 49, 8], [93, 60, 7],
        [39, 41, 7], [51.5, 38, 7.5], [65, 38, 7.5], [78, 41, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
      ${[[28, 47], [42, 27], [56, 21], [70, 22], [82, 28], [92, 39], [52, 38], [65, 38]].map(([x, y]) => hd(`M${x - 3} ${y + 1} q3 -3.5 6 0`, h.lo, 1.1, 0.6)).join("")}
      ${[[45, 23], [58, 17.5], [71, 18.5]].map(([x, y]) => hd(`M${x - 3} ${y} q3 -2 6 0`, h.hi, 1.8, 0.6)).join("")}`,
    bun: (c, h) => `<path d="M26 56 C24 32 40 21 60 21 C80 21 96 32 94 56 C91 46 86 40 78 37 C70 34 66 35 60 36 C54 35 50 34 42 37 C34 40 29 46 26 56 Z" fill="${c}"/>
      ${hd("M41 36 Q47 27 57 23", h.lo)}${hd("M51 35 Q55 28 59.5 22.5", h.lo)}${hd("M69 35 Q65 28 60.5 22.5", h.lo)}${hd("M79 36 Q73 27 63 23", h.lo)}
      ${hd("M45 26 Q53 22 60 22", h.hi, 2.6)}
      <path d="M29 47 Q26 57 29.5 67" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M91 47 Q94 57 90.5 67" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
    spiky: (c, h) => `<path d="M25 60 L19 42 L31 43 L25 25 L40 32 L41 12 L52 26 L60 7 L67 25 L78 11 L79 30 L94 23 L89 40 L101 41 L95 60 C92 50 88 44 82 41 L78 48 L72 40 L66 49 L60 40 L53 49 L48 40 L42 47 L38 41 C32 44 27 51 25 60 Z" fill="${c}"/>
      ${hd("M45 21 L50 30", h.hi, 2.4, 0.6)}${hd("M60 13 L61.5 26", h.hi, 2.4, 0.6)}${hd("M76 18 L74 30", h.hi, 2.4, 0.6)}
      ${hd("M33 33 L38 39", h.lo, 1.2)}${hd("M86 30 L82 38", h.lo, 1.2)}${hd("M66 42 L66 47", h.lo, 1)}${hd("M53 42 L53 47", h.lo, 1)}`,
    buzz: (c, h) => `<path d="M27 54 C26 32 41 22 60 22 C79 22 94 32 93 54 C91 46 88 41 83 38 C75 34 68 33 60 33 C52 33 45 34 37 38 C32 41 29 46 27 54 Z" fill="${c}" opacity=".92"/>
      <g fill="${h.lo}" opacity=".45">${[[40, 30], [48, 27], [56, 25.5], [64, 25.5], [72, 27], [80, 30], [44, 34], [52, 31], [60, 30], [68, 31], [76, 34], [34, 40], [86, 40], [31, 46], [89, 46]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75" stroke="none"/>`).join("")}</g>
      ${hd("M46 26.5 Q58 23 72 26", h.hi, 2.2, 0.45)}`,
  };
  // Accessories. Each one has its own gradients (ids made unique per drawing with l._u), a darker outline,
  // highlights and, for hats, a soft shadow where they sit on the head.
  const xlg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const xrg = (id, a, b, cx = 0.35, cy = 0.3, r = 0.75) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const shine = (d, w = 1.6, op = 0.75) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  const capShadow = (y, rx = 34) => `<ellipse cx="60" cy="${y}" rx="${rx}" ry="3.2" fill="#2a1a12" opacity=".16"/>`;
  const fluff = (pts, r, fill, line) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}" stroke-width=".7"/>`).join("") +
    pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r - 0.8}" fill="${fill}"/>`).join("");
  const star5 = (x, y, R, r) => {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r : R; p.push(`${(x + d * Math.cos(a)).toFixed(2)},${(y + d * Math.sin(a)).toFixed(2)}`); }
    return p.join(" ");
  };
  const heartPath = (x, y) => `M${x} ${y + 10} l-8.5 -8 a4.6 4.6 0 0 1 8.5 -5 a4.6 4.6 0 0 1 8.5 5 z`;
  const EXTRAS = {
    none: () => "",
    glasses: (l) => { const u = l._u + "gl"; return `<g><defs>${xlg(u, "rgba(255,255,255,.45)", "rgba(170,215,255,.22)", 0.4, 1)}</defs>
      <path d="M37 58 L27.5 55.5 M83 58 L92.5 55.5" stroke="#2b2b3a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="46" cy="60" r="9" fill="url(#${u})"/><circle cx="74" cy="60" r="9" fill="url(#${u})"/>
      <g fill="none"><circle cx="46" cy="60" r="9" stroke="#232330" stroke-width="2.8"/><circle cx="74" cy="60" r="9" stroke="#232330" stroke-width="2.8"/>
        <circle cx="46" cy="60" r="9.6" stroke="#4b4f66" stroke-width=".8" opacity=".8"/><circle cx="74" cy="60" r="9.6" stroke="#4b4f66" stroke-width=".8" opacity=".8"/></g>
      <path d="M55 59.2 Q60 55 65 59.2" stroke="#232330" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${shine("M40.5 56.6 q2.6 -3.4 6.6 -3.4")}${shine("M68.5 56.6 q2.6 -3.4 6.6 -3.4")}
      <circle cx="51.5" cy="64.5" r=".9" fill="#fff" opacity=".7"/><circle cx="79.5" cy="64.5" r=".9" fill="#fff" opacity=".7"/></g>`; },
    sunglasses: (l) => { const u = l._u + "sg"; return `<g><defs>${xlg(u, "#454b6b", "#0e1018", 0.2, 1)}</defs>
      <path d="M36 56 L27 53 M84 56 L93 53" stroke="#14161f" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="36" y="52" width="19" height="13" rx="5" fill="url(#${u})" stroke="#07080c" stroke-width="1.3"/>
      <rect x="65" y="52" width="19" height="13" rx="5" fill="url(#${u})" stroke="#07080c" stroke-width="1.3"/>
      <path d="M55 56.5 Q60 54.5 65 56.5" stroke="#07080c" stroke-width="2.6" fill="none"/>
      <path d="M39 63 L46 53.5 L50 53.5 L43 63 Z M68 63 L75 53.5 L79 53.5 L72 63 Z" fill="#fff" opacity=".18"/>
      ${shine("M39.5 55.4 h5", 1.6, 0.85)}${shine("M68.5 55.4 h5", 1.6, 0.85)}</g>`; },
    heartshades: (l) => { const u = l._u + "hs"; return `<g><defs>${xlg(u, "#ff8cc0", "#d6246f", 0.3, 1)}</defs>
      <path d="M37.5 57 L27 54 M82.5 57 L93 54" stroke="#b81f5e" stroke-width="2" stroke-linecap="round"/>
      <path d="${heartPath(46, 57)}" fill="url(#${u})" stroke="#a3164f" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="${heartPath(74, 57)}" fill="url(#${u})" stroke="#a3164f" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M54.5 56.5 Q60 54 65.5 56.5" stroke="#a3164f" stroke-width="2.4" fill="none"/>
      ${shine("M40 55.4 q1.6 -2 3.6 -1.6", 1.6, 0.9)}${shine("M68 55.4 q1.6 -2 3.6 -1.6", 1.6, 0.9)}
      <circle cx="49.5" cy="58" r=".9" fill="#fff" opacity=".8"/><circle cx="77.5" cy="58" r=".9" fill="#fff" opacity=".8"/></g>`; },
    beanie: (l) => { const u = l._u + "bn", hi = shade(l.outfit, 0.22), lo = shade(l.outfit, -0.2), dk = shade(l.outfit, -0.38), cuff = shade(l.outfit, -0.22);
      return `<g><defs>${xlg(u, hi, lo)}${xlg(u + "c", shade(cuff, 0.12), shade(cuff, -0.14))}${xrg(u + "p", "#ffffff", "#dcdde6")}</defs>
      ${capShadow(52, 33)}
      <path d="M24 48 Q24 12 60 12 Q96 12 96 48 Z" fill="url(#${u})" stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"/>
      <g stroke="${lo}" stroke-width="1.1" fill="none" opacity=".7">${[34, 42, 51, 60, 69, 78, 86].map((x) => `<path d="M${x} 41 Q${60 + (x - 60) * 0.55} 22 60 14"/>`).join("")}</g>
      ${shine("M36 26 Q46 16 58 15", 2.6, 0.4)}
      <rect x="22" y="40" width="76" height="11.5" rx="5.5" fill="url(#${u}c)" stroke="${dk}" stroke-width="1.3"/>
      <g stroke="${dk}" stroke-width="1" opacity=".45">${Array.from({ length: 17 }, (_, i) => `<line x1="${27 + i * 4.1}" y1="42.4" x2="${27 + i * 4.1}" y2="49.4"/>`).join("")}</g>
      ${shine("M27 43 H93", 1.2, 0.35)}
      <g>${fluff([[56, 10], [64, 10], [60, 5.5], [60, 13], [55.5, 6.5], [64.5, 6.5]], 3.6, `url(#${u}p)`, "#b9bac6")}</g>
      ${shine("M57 6 q2 -1.5 4 -.6", 1.2, 0.9)}</g>`; },
    headphones: (l) => { const u = l._u + "hp"; return `<g><defs>${xlg(u, "#4a4e66", "#1b1d29")}${xlg(u + "c", "#3a3e52", "#14151e", 1, 0)}${xrg(u + "k", "#ff9cc4", "#d94d86", 0.4, 0.3)}</defs>
      <path d="M23 60 Q22 16 60 16 Q98 16 97 60" stroke="#14151e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M23 60 Q22 16 60 16 Q98 16 97 60" stroke="url(#${u})" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M33 31 Q44 20.5 60 19.5" stroke="#8d93b3" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M46 19.6 Q60 17.6 74 19.6" stroke="#f06aa0" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>
      <rect x="20" y="44" width="5" height="9" rx="1.5" fill="#9aa0b8"/><rect x="95" y="44" width="5" height="9" rx="1.5" fill="#9aa0b8"/>
      <rect x="14" y="50" width="13" height="21" rx="6" fill="url(#${u}c)" stroke="#0c0d14" stroke-width="1.1"/>
      <rect x="93" y="50" width="13" height="21" rx="6" fill="url(#${u}c)" stroke="#0c0d14" stroke-width="1.1"/>
      <rect x="21.5" y="52.5" width="6.5" height="16" rx="3.2" fill="url(#${u}k)" stroke="#b03a6c" stroke-width=".8"/>
      <rect x="92" y="52.5" width="6.5" height="16" rx="3.2" fill="url(#${u}k)" stroke="#b03a6c" stroke-width=".8"/>
      ${shine("M16.5 54 v8", 1.4, 0.45)}${shine("M95.5 54 v8", 1.4, 0.45)}</g>`; },
    bow: (l) => { const u = l._u + "bw"; return `<g><defs>${xlg(u, "#ff9cc4", "#e0508c", 0.3, 1)}${xrg(u + "k", "#ff8cbb", "#c43c77")}</defs>
      <ellipse cx="80" cy="33.5" rx="9" ry="2" fill="#2a1a12" opacity=".14"/>
      <path d="M78 29 L74 40 L77 39 L79 41 Z M82 29 L86 40 L83 39 L81 41 Z" fill="#d94d86" stroke="#a8345f" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M80 26 Q71 14.5 66.5 19 Q64.5 26 67 33 Q71 36 80 26 Z" fill="url(#${u})" stroke="#a8345f" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M80 26 Q89 14.5 93.5 19 Q95.5 26 93 33 Q89 36 80 26 Z" fill="url(#${u})" stroke="#a8345f" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M79 26 Q72 21 69 22.5 M81 26 Q88 21 91 22.5" stroke="#c43c77" stroke-width="1" fill="none" opacity=".7"/>
      <path d="M79 26.5 Q72 31 69 30.5 M81 26.5 Q88 31 91 30.5" stroke="#c43c77" stroke-width="1" fill="none" opacity=".5"/>
      ${shine("M68.5 20.5 q1.8 -1.6 4 -.6", 1.3, 0.85)}${shine("M88 20.2 q1.8 -1.2 3.6 .1", 1.3, 0.6)}
      <ellipse cx="80" cy="26.2" rx="4.4" ry="4.8" fill="url(#${u}k)" stroke="#a8345f" stroke-width="1"/>
      <circle cx="78.8" cy="24.6" r="1.1" fill="#fff" opacity=".7"/></g>`; },
    catears: (l) => { const u = l._u + "ce", hi = shade(l.hairColor, 0.35), lo = shade(l.hairColor, -0.15), dk = shade(l.hairColor, -0.4);
      return `<g><defs>${xlg(u, hi, lo, 0.3, 1)}${xlg(u + "i", "#ffc1cc", "#ff8ea2")}</defs>
      <path d="M29 42 Q29.5 24 33 12 Q44 18 53 28 Z" fill="url(#${u})" stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M67 28 Q76 18 87 12 Q90.5 24 91 42 Z" fill="url(#${u})" stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M34 34 Q34.5 25 36 19 Q42 23 46 27 Z" fill="url(#${u}i)"/><path d="M74 27 Q78 23 84 19 Q85.5 25 86 34 Z" fill="url(#${u}i)"/>
      <path d="M36.5 26 l2 3 M39 24.5 l1.6 3.2 M83.5 26 l-2 3 M81 24.5 l-1.6 3.2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
      ${shine("M31 37 Q31 24 33.5 15", 1.4, 0.45)}${shine("M88.5 22 Q89.5 30 89.5 37", 1.2, 0.3)}</g>`; },
    flowers: (l) => { const u = l._u + "fl";
      const F = [[30, 40, "#ff8fab"], [40, 29, "#ffd166"], [52, 23, "#c3a6ff"], [68, 23, "#ff8fab"], [80, 29, "#7bdff2"], [90, 40, "#ffd166"]];
      return `<g><defs>${xrg(u + "c", "#fff8d6", "#f3c24f", 0.4, 0.35)}</defs>
      <path d="M27 44 Q36 30 50 24 Q60 20.5 70 24 Q84 30 93 44" stroke="#4fa36a" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${F.map(([x, y, c], i) => { const lo = shade(c, -0.22);
        return `<path d="M${x + 4} ${y + 2.5} q4 -1 7 2 q-4 2.5 -7 -2z" fill="#5cbf7f" stroke="#3e8d58" stroke-width=".6" transform="rotate(${i * 25 - 60} ${x} ${y})"/>
          <g transform="rotate(${i * 17} ${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 3}" rx="2.4" ry="3.2" fill="${c}" stroke="${lo}" stroke-width=".6" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>
          <circle cx="${x}" cy="${y}" r="1.9" fill="url(#${u}c)" stroke="#d9a521" stroke-width=".5"/><circle cx="${x - 1.4}" cy="${y - 2.4}" r=".8" fill="#fff" opacity=".7"/>`; }).join("")}</g>`; },
    santa: (l) => { const u = l._u + "st"; return `<g><defs>${xlg(u, "#f2534f", "#b81f24", 0.4, 1)}${xlg(u + "f", "#ffffff", "#dcdde6")}</defs>
      ${capShadow(41.5, 33)}
      <path d="M27 36 Q33 11 60 9 Q83 8 98 20 L92 27 Q79 19 70 22 Q86 28 93 36 Z" fill="url(#${u})" stroke="#8e1a1d" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M70 22 Q80 24 86 30" stroke="#8e1a1d" stroke-width="1.2" fill="none" opacity=".55"/>
      ${shine("M36 26 Q44 15 58 12.5", 2.4, 0.35)}
      <path d="M24 35.5 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 v4 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 q-4 3 -8 0 z" fill="url(#${u}f)" stroke="#b9bac6" stroke-width=".8" stroke-linejoin="round"/>
      <g fill="#c9cad6" opacity=".7">${[30, 41, 52, 63, 74, 85].map((x) => `<circle cx="${x}" cy="${38.5 + (x % 2)}" r=".8"/>`).join("")}</g>
      <g>${fluff([[96, 23], [93, 22], [99, 22], [96, 19.5], [96, 26]], 3, `url(#${u}f)`, "#b9bac6")}</g>${shine("M94 20.5 q1.5 -1.2 3 -.4", 1.1, 0.9)}</g>`; },
    halo: (l) => { const u = l._u + "ha"; return `<g style="filter:drop-shadow(0 0 3px #ffe58a)"><defs>${xlg(u, "#fff3b0", "#e8a91f")}</defs>
      <ellipse cx="60" cy="11" rx="21" ry="5.5" fill="none" stroke="#c98a12" stroke-width="5"/>
      <ellipse cx="60" cy="11" rx="21" ry="5.5" fill="none" stroke="url(#${u})" stroke-width="3.6"/>
      <path d="M43 8.2 Q60 3.2 77 8.2" stroke="#fffbe0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".9"/>
      <g fill="#fff8c4"><path d="M84 4 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8z"/><path d="M36 15 l.6 1.5 1.5 .6 -1.5 .6 -.6 1.5 -.6 -1.5 -1.5 -.6 1.5 -.6z"/></g></g>`; },
    starclips: (l) => { const u = l._u + "sc";
      const clip = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y + 6})"><rect x="${x - 6}" y="${y + 5.5}" width="12" height="2.4" rx="1.2" fill="#c9ced8" stroke="#8d93a3" stroke-width=".6"/>
        <polygon points="${star5(x, y + 6, 6.8, 3)}" fill="url(#${u})" stroke="#c9901a" stroke-width="1" stroke-linejoin="round"/>
        <polygon points="${star5(x, y + 6, 3.4, 1.5)}" fill="#fff6b8" opacity=".55"/>${shine(`M${x - 2.6} ${y + 2.6} l1.6 -1.6`, 1.1, 0.9)}</g>`;
      return `<g><defs>${xlg(u, "#fff08a", "#f0b429", 0.3, 1)}</defs>${clip(30, 39, -12)}${clip(90, 39, 12)}</g>`; },
    partyhat: (l) => { const u = l._u + "ph"; return `<g transform="rotate(12 61 31)"><defs>${xlg(u, "#a9ecfa", "#3fb7d6", 1, 0.2)}</defs>
      ${capShadow(31.5, 13)}
      <path d="M44 31 L61 -6 L78 31 Q61 35 44 31 Z" fill="url(#${u})" stroke="#2a8aa6" stroke-width="1.3" stroke-linejoin="round"/>
      <g fill="none" stroke-linecap="round"><path d="M47.5 23.5 Q61 27 74.5 23.5" stroke="#ff8fab" stroke-width="3"/><path d="M51.5 14.5 Q61 17.2 70.5 14.5" stroke="#ffd166" stroke-width="3"/><path d="M55.5 5.5 Q61 7.2 66.5 5.5" stroke="#ff8fab" stroke-width="2.6"/></g>
      <g fill="#fff">${[[50, 28], [57, 19], [67, 20], [63, 10], [71, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>
      ${shine("M52 26 L60 3", 1.6, 0.45)}
      <g>${fluff([[61, -6.5], [58, -5], [64, -5], [61, -9], [61, -3]], 2.8, "#ffd166", "#d9a521")}</g>${shine("M59.5 -8 q1.4 -1 2.8 -.3", 1, 0.9)}</g>`; },
    buckethat: (l) => { const u = l._u + "bh"; return `<g><defs>${xlg(u, "#ffdf73", "#e0a92a")}${xlg(u + "b", "#f6c94a", "#c98e1d")}</defs>
      ${capShadow(39.5, 36)}
      <path d="M21 35 Q22 27.5 30 27 L90 27 Q98 27.5 99 35 Q99 41.5 60 42 Q21 41.5 21 35 Z" fill="url(#${u}b)" stroke="#a87418" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M24 36 Q60 41 96 36" stroke="#fff" stroke-width="1" fill="none" stroke-dasharray="2 2" opacity=".55"/>
      <path d="M30 34 Q31 11 60 11 Q89 11 90 34 Q60 38.5 30 34 Z" fill="url(#${u})" stroke="#a87418" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M31 28 Q60 33 89 28 L89.4 32.5 Q60 37.5 30.6 32.5 Z" fill="#f06aa0" stroke="#b83a6e" stroke-width=".8"/>
      <path d="M36 22 Q60 26.5 84 22" stroke="#c98e1d" stroke-width="1" fill="none" stroke-dasharray="2 2" opacity=".7"/>
      ${shine("M38 20 Q46 13.5 58 13", 2.4, 0.5)}<circle cx="76" cy="19" r="2.6" fill="#fff" opacity=".85"/></g>`; },
    wizard: (l) => { const u = l._u + "wz"; return `<g><defs>${xlg(u, "#7d6be0", "#3f3196", 1, 0.4)}${xlg(u + "b", "#5a49b8", "#2f2475")}${xlg(u + "s", "#fff08a", "#f0b429")}</defs>
      ${capShadow(39, 35)}
      <path d="M26 34 Q21 39 30 40 Q60 44.5 90 40 Q99 39 94 34 Q60 29 26 34 Z" fill="url(#${u}b)" stroke="#231a5c" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M31 35 L57 3 Q64 -6 75 -4 Q66 -1 66 8 Q72 24 89 35 Q60 31 31 35 Z" fill="url(#${u})" stroke="#231a5c" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M32 33 Q60 29.5 88 33 L87 29.4 Q60 26 33 29.6 Z" fill="#f3c24f" stroke="#b5871b" stroke-width=".8"/>
      <rect x="56" y="26.8" width="8" height="6.4" rx="1.2" fill="none" stroke="#b5871b" stroke-width="1.4"/>
      ${shine("M40 28 L57 8", 2.2, 0.35)}
      <polygon points="${star5(54, 17, 4.2, 1.9)}" fill="url(#${u}s)" stroke="#c9901a" stroke-width=".7" stroke-linejoin="round"/>
      <polygon points="${star5(71, 21, 2.6, 1.2)}" fill="url(#${u}s)" stroke="#c9901a" stroke-width=".5"/>
      <g fill="#ffe58a"><circle cx="64" cy="10" r="1.2"/><circle cx="46" cy="27" r="1"/><circle cx="79" cy="28" r=".9"/></g>
      <circle cx="75" cy="-4" r="2" fill="url(#${u}s)" stroke="#c9901a" stroke-width=".6"/></g>`; },
    crown: (l) => { const u = l._u + "cr";
      const gem = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width=".7"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff" opacity=".8"/>`;
      return `<g><defs>${xlg(u, "#fff1a6", "#e0a020", 0.4, 1)}${xlg(u + "b", "#f6c94a", "#b97d12")}</defs>
      ${capShadow(32.5, 23)}
      <polygon points="38,30 40.5,9 51,21 60,4.5 69,21 79.5,9 82,30" fill="url(#${u})" stroke="#a8740f" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M42 27 L43.5 14.5 M60 9 L60 20" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
      <rect x="37" y="26" width="46" height="6.6" rx="2.4" fill="url(#${u}b)" stroke="#a8740f" stroke-width="1.2"/>
      ${shine("M40 27.6 H80", 1, 0.55)}
      ${gem(60, 21.5, 3.1, "#f06a6a")}${gem(47, 29.2, 1.9, "#4f8ff7")}${gem(73, 29.2, 1.9, "#3fb67a")}${gem(60, 29.2, 1.5, "#c3a6ff")}
      <g fill="#fff6c8">${[[40.5, 8.6], [60, 4], [79.5, 8.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" stroke="#a8740f" stroke-width=".6"/>`).join("")}</g></g>`; },
    unicorn: (l) => { const u = l._u + "un", cols = ["#ff8fc7", "#ffd166", "#7be0b0", "#7bc8ff", "#c3a6ff"];
      return `<g><defs>${xlg(u, "#ffffff", "#f3dcff", 1, 0.3)}</defs>
      <ellipse cx="60" cy="25.5" rx="8" ry="2.6" fill="#2a1a12" opacity=".15"/>
      <path d="M53.5 25 Q60 27.5 66.5 25 L61 -3 Q60 -5 59 -3 Z" fill="url(#${u})" stroke="#b79ad6" stroke-width="1.1" stroke-linejoin="round"/>
      ${cols.map((c, i) => { const y = 21 - i * 5.2, w = (6.4 * (y + 3)) / 28; return `<path d="M${(60 - w).toFixed(2)} ${(y + 1.4).toFixed(2)} L${(60 + w).toFixed(2)} ${(y - 1.4).toFixed(2)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; }).join("")}
      ${shine("M57.4 20 L59.6 1", 1.2, 0.8)}
      <ellipse cx="60" cy="25" rx="7.2" ry="2.2" fill="#ffd166" stroke="#c9901a" stroke-width=".8"/>
      <g fill="#fff6b8"><path d="M71 6 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8z"/><path d="M47 11 l.6 1.5 1.5 .6 -1.5 .6 -.6 1.5 -.6 -1.5 -1.5 -.6 1.5 -.6z"/></g></g>`; },
    devilhorns: (l) => { const u = l._u + "dv"; return `<g><defs>${xlg(u, "#ff7b7b", "#a3121b", 0.6, 1)}</defs>
      <ellipse cx="41" cy="29" rx="6" ry="1.8" fill="#2a1a12" opacity=".15"/><ellipse cx="79" cy="29" rx="6" ry="1.8" fill="#2a1a12" opacity=".15"/>
      <path d="M36 30 Q31 19 35.5 8 Q38 18 46.5 24.5 Q42 29.5 36 30 Z" fill="url(#${u})" stroke="#6e0b12" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M84 30 Q89 19 84.5 8 Q82 18 73.5 24.5 Q78 29.5 84 30 Z" fill="url(#${u})" stroke="#6e0b12" stroke-width="1.2" stroke-linejoin="round"/>
      ${shine("M35.6 25 Q34 18 35.8 12", 1.2, 0.6)}${shine("M84.6 13 Q86 18 84.4 24", 1, 0.35)}</g>`; },
    laurel: (l) => { const u = l._u + "lr";
      const branch = (side) => { const pts = []; for (let i = 0; i < 7; i++) { const t = i / 6, x = side * ((1 - t) ** 2 * -26 + 2 * (1 - t) * t * -22 + t * t * -5), y = (1 - t) ** 2 * 50 + 2 * (1 - t) * t * 26 + t * t * 22; pts.push([60 + x, y, t]); }
        return `<path d="M${60 - side * 26} 50 Q${60 - side * 22} 26 ${60 - side * 5} 22" stroke="#b5871b" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
          pts.map(([x, y, t], i) => [-1, 1].map((k) => `<ellipse cx="${(x + k * 3.2).toFixed(2)}" cy="${(y - 1.2).toFixed(2)}" rx="3.6" ry="1.6" fill="url(#${u})" stroke="#a8740f" stroke-width=".6" transform="rotate(${(side * (-40 - t * 70) + k * 35).toFixed(1)} ${(x + k * 3.2).toFixed(2)} ${(y - 1.2).toFixed(2)})"/>`).join("")).join(""); };
      return `<g><defs>${xlg(u, "#fff1a6", "#d99a1c", 0.3, 1)}</defs>${branch(1)}${branch(-1)}<circle cx="60" cy="21.5" r="2.2" fill="#f06a6a" stroke="#a8343b" stroke-width=".6"/></g>`; },
    propeller: (l) => { const u = l._u + "pp"; return `<g><defs>${xlg(u, "#ff7b7b", "#c42d36")}</defs>
      ${capShadow(39.5, 31)}
      <path d="M29 40 Q29 17 60 17 Q91 17 91 40 Q60 35 29 40 Z" fill="url(#${u})" stroke="#7e1820" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M60 17 Q47 21 44 37.2 L52 36.2 Q54 22 60 17 Z" fill="#ffd166" stroke="#c9901a" stroke-width=".7"/>
      <path d="M60 17 Q73 21 76 37.2 L68 36.2 Q66 22 60 17 Z" fill="#4f8ff7" stroke="#2f5fb7" stroke-width=".7"/>
      ${shine("M36 29 Q41 21 50 19", 2, 0.45)}
      <rect x="59" y="8" width="2" height="10" rx="1" fill="#9aa0b8" stroke="#5c6175" stroke-width=".5"/>
      <g class="propel"><ellipse cx="51.5" cy="8" rx="8.5" ry="2.2" fill="#3fb67a" stroke="#257a4f" stroke-width=".7"/><ellipse cx="68.5" cy="8" rx="8.5" ry="2.2" fill="#f06aa0" stroke="#a8345f" stroke-width=".7"/></g>
      <circle cx="60" cy="8" r="2" fill="#ffd166" stroke="#c9901a" stroke-width=".7"/><circle cx="60" cy="17.6" r="1.8" fill="#ffd166" stroke="#c9901a" stroke-width=".6"/></g>`; },
    starshades: (l) => { const u = l._u + "ss"; return `<g><defs>${xlg(u, "#ffe58a", "#ff7a3d", 0.3, 1)}</defs>
      <path d="M37 58 L27 54.5 M83 58 L93 54.5" stroke="#8a3d12" stroke-width="2" stroke-linecap="round"/>
      <polygon points="${star5(46, 60.5, 10.5, 5)}" fill="url(#${u})" stroke="#8a3d12" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="${star5(74, 60.5, 10.5, 5)}" fill="url(#${u})" stroke="#8a3d12" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M54.5 58 Q60 55.5 65.5 58" stroke="#8a3d12" stroke-width="2.2" fill="none"/>
      ${shine("M43 56.5 l2 -3", 1.4, 0.9)}${shine("M71 56.5 l2 -3", 1.4, 0.9)}</g>`; },
    monocle: (l) => { const u = l._u + "mo"; return `<g><defs>${xlg(u, "rgba(255,255,255,.5)", "rgba(190,220,255,.25)", 0.4, 1)}${xlg(u + "r", "#fff1a6", "#c98e1d")}</defs>
      <path d="M82.5 64 Q90 76 88 88 Q87 95 92 100" stroke="#d9a521" stroke-width="1.1" fill="none" stroke-dasharray="1.6 1.2"/>
      <circle cx="74" cy="60" r="9.6" fill="url(#${u})"/>
      <circle cx="74" cy="60" r="9.6" fill="none" stroke="#a8740f" stroke-width="3.4"/><circle cx="74" cy="60" r="9.6" fill="none" stroke="url(#${u}r)" stroke-width="2.2"/>
      ${shine("M68 56 q2.6 -3.5 6.6 -3.5", 1.6, 0.85)}<circle cx="79.8" cy="64.6" r=".9" fill="#fff" opacity=".7"/></g>`; },
    mask: (l) => { const u = l._u + "mk"; return `<g><defs>${xlg(u, "#ff5a5a", "#a3121b", 0.2, 1)}</defs>
      <path d="M31 58 L22 55 M31 60 L23 64 M89 58 L98 55 M89 60 L97 64" stroke="#a3121b" stroke-width="2" stroke-linecap="round"/>
      <path fill-rule="evenodd" d="M30 56 Q34 48 46 50 Q54 51 60 54 Q66 51 74 50 Q86 48 90 56 Q91 66 80 68 Q70 69 64 63 Q60 60.5 56 63 Q50 69 40 68 Q29 66 30 56 Z
        M40.4 60 a5.6 4.8 0 1 0 11.2 0 a5.6 4.8 0 1 0 -11.2 0 Z M68.4 60 a5.6 4.8 0 1 0 11.2 0 a5.6 4.8 0 1 0 -11.2 0 Z" fill="url(#${u})" stroke="#6e0b12" stroke-width="1.1" stroke-linejoin="round"/>
      ${shine("M35 54 Q40 50.5 47 51", 1.4, 0.6)}${shine("M73 51 Q80 50.5 85 54", 1.2, 0.4)}</g>`; },
  };

  // ---------- Tops (clothing) ----------
  // Each top draws the torso (`base`, before the backpack straps and neck), the neckline (`collar`, after the neck),
  // the sleeve fill/outline and a cuff per arm. `c` = { u, l, hd (url of the top-color gradient), outLo, outLine, skinLo }.
  const TORSO = "M34 128 Q32 96 60 92 Q88 96 86 128 Z";
  const cuffPath = (x, color, w = 2.4, dy = 0) => `<path d="M${x - 6} ${118.5 + dy} q6 3 12 0" stroke="${color}" stroke-width="${w}" fill="none"/>`;
  const teeStrip = (fill = "#fff", line = "#d8d8e0") => `<path d="M55 94.5 L65 94.5 L66 128 L54 128 Z" fill="${fill}" stroke="${line}" stroke-width=".6"/>`;
  const TOPS = {
    hoodie: (c) => ({
      base: `<path d="${TORSO}" fill="${c.hd}" stroke="${c.outLine}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M48 116 h24 l-2.5 9 h-19 z" fill="${c.outLo}" opacity=".6"/>
        <path d="M40 124 q3 -6 1 -13 M80 124 q-3 -6 -1 -13" stroke="${c.outLo}" stroke-width="1.5" fill="none" opacity=".75" stroke-linecap="round"/>`,
      collar: `<path d="M46 95 Q60 108 74 95" stroke="${c.outLo}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <g stroke="#fff" stroke-width="1.5"><line x1="56" y1="100" x2="55" y2="111"/><line x1="64" y1="100" x2="65" y2="111"/></g>
        <g fill="#fff"><circle cx="55" cy="112" r="1.3"/><circle cx="65" cy="112" r="1.3"/></g>`,
      sleeve: c.hd, sleeveLine: c.outLine, cuff: (x) => cuffPath(x, c.outLo),
    }),
    varsity: (c) => ({
      defs: `${xlg(c.u + "vb", "#3a56a0", "#1f2f5c")}${xlg(c.u + "vs", "#fffaf0", "#e6d9b8")}`,
      base: `<path d="${TORSO}" fill="url(#${c.u}vb)" stroke="#142040" stroke-width="1.5" stroke-linejoin="round"/>${teeStrip()}
        <path d="M55 94.5 L54 128 M65 94.5 L66 128" stroke="#f3c24f" stroke-width="1.4"/>
        <g fill="#f3e9c9" stroke="#b9a978" stroke-width=".5"><circle cx="52.4" cy="104" r="1.1"/><circle cx="52.2" cy="113" r="1.1"/><circle cx="52" cy="121.5" r="1.1"/></g>
        <text x="44" y="113" text-anchor="middle" font-size="12" font-weight="900" font-family="Baloo 2, system-ui, sans-serif" fill="#f3c24f" stroke="#fff" stroke-width=".8" paint-order="stroke">C</text>
        <path d="M35.5 124.5 Q60 128 84.5 124.5" stroke="#f3c24f" stroke-width="2.4" fill="none"/><path d="M35.5 126.6 Q60 130 84.5 126.6" stroke="#142040" stroke-width="1.2" fill="none"/>`,
      collar: `<path d="M47 94 Q60 101.5 73 94" stroke="#1f2f5c" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M47.5 95.2 Q60 102.4 72.5 95.2" stroke="#f3c24f" stroke-width="1" fill="none"/>`,
      sleeve: `url(#${c.u}vs)`, sleeveLine: "#a8976a", cuff: (x) => cuffPath(x, "#1f2f5c", 2.8) + cuffPath(x, "#f3c24f", 1.1, 1.8),
    }),
    flannel: (c) => ({
      defs: `<pattern id="${c.u}pl" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#c4352f"/><rect width="8" height="3" fill="#1d1d24" opacity=".45"/><rect width="3" height="8" fill="#1d1d24" opacity=".45"/><rect x="5.5" width=".5" height="8" fill="#f3d27a" opacity=".5"/><rect y="5.5" width="8" height=".5" fill="#f3d27a" opacity=".5"/></pattern>`,
      base: `<path d="${TORSO}" fill="url(#${c.u}pl)" stroke="#6e1a17" stroke-width="1.5" stroke-linejoin="round"/>${teeStrip("#e7e7ee", "#c8c8d2")}
        <path d="M55 94.5 L54 128 M65 94.5 L66 128" stroke="#6e1a17" stroke-width="1"/>
        <rect x="41" y="102" width="9" height="8" rx="1" fill="url(#${c.u}pl)" stroke="#6e1a17" stroke-width=".8"/><path d="M41 104.4 h9" stroke="#6e1a17" stroke-width=".7"/>`,
      collar: `<path d="M54.5 95 Q60 99 65.5 95" stroke="#c8c8d2" stroke-width="1.2" fill="none"/>
        <path d="M49.5 92.5 L55 95 L52.6 101 Z M70.5 92.5 L65 95 L67.4 101 Z" fill="url(#${c.u}pl)" stroke="#6e1a17" stroke-width=".8" stroke-linejoin="round"/>`,
      sleeve: `url(#${c.u}pl)`, sleeveLine: "#6e1a17", cuff: (x) => cuffPath(x, "#e05a50", 3.2),
    }),
    jersey: (c) => ({
      base: `<path d="${TORSO}" fill="${c.hd}" stroke="${c.outLine}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M37.5 106 Q39 99 45 96.5 M82.5 106 Q81 99 75 96.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <text x="60" y="122" text-anchor="middle" font-size="15" font-weight="900" font-family="Baloo 2, system-ui, sans-serif" fill="#fff" stroke="${c.outLine}" stroke-width="1" paint-order="stroke">23</text>`,
      collar: `<path d="M50.5 93.5 L60 103 L69.5 93.5 Z" fill="${c.skinLo}"/><path d="M50 93.5 L60 103.5 L70 93.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`,
      sleeve: c.hd, sleeveLine: c.outLine, cuff: (x) => cuffPath(x, "#fff", 2.2, -3) + cuffPath(x, c.outLo, 2),
    }),
    denim: (c) => ({
      defs: xlg(c.u + "dn", "#7a9ddf", "#3f63a8"),
      base: `<path d="${TORSO}" fill="url(#${c.u}dn)" stroke="#2a4478" stroke-width="1.5" stroke-linejoin="round"/>${teeStrip()}
        <path d="M55 94.5 L54 128 M65 94.5 L66 128" stroke="#2a4478" stroke-width="1"/>
        <g stroke="#f3c24f" stroke-width=".7" stroke-dasharray="1.4 1" fill="none"><path d="M46 104 L45 126 M74 104 L75 126"/><path d="M36 123 Q45 125 53 124.5 M67 124.5 Q75 125 84 123"/></g>
        <g fill="url(#${c.u}dn)" stroke="#2a4478" stroke-width=".8"><rect x="41.5" y="101" width="10" height="7.5" rx="1"/><rect x="68.5" y="101" width="10" height="7.5" rx="1"/></g>
        <path d="M41.5 103.6 h10 M68.5 103.6 h10" stroke="#2a4478" stroke-width=".7"/><g fill="#c98e1d"><circle cx="46.5" cy="105.4" r=".9"/><circle cx="73.5" cy="105.4" r=".9"/></g>`,
      collar: `<path d="M47 92.5 L55 95.5 L52.5 102 Z M73 92.5 L65 95.5 L67.5 102 Z" fill="url(#${c.u}dn)" stroke="#2a4478" stroke-width=".9" stroke-linejoin="round"/>`,
      sleeve: `url(#${c.u}dn)`, sleeveLine: "#2a4478", cuff: (x) => cuffPath(x, "#3f63a8", 3.2) + `<path d="M${x - 5.6} 119.4 q5.6 2.6 11.2 0" stroke="#f3c24f" stroke-width=".6" stroke-dasharray="1.2 1" fill="none"/>`,
    }),
    sweater: (c) => ({
      base: `<path d="${TORSO}" fill="${c.hd}" stroke="${c.outLine}" stroke-width="1.5" stroke-linejoin="round"/>
        <g stroke="${c.outLo}" stroke-width="1.3" fill="none" opacity=".85">${[48, 60, 72].map((x) => `<path d="M${x} 99 l2.2 4 -2.2 4 2.2 4 -2.2 4 2.2 4 -2.2 4"/><path d="M${x + 2.2} 99 l-2.2 4 2.2 4 -2.2 4 2.2 4 -2.2 4 2.2 4" opacity=".55"/>`).join("")}</g>
        <path d="M35.5 124 Q60 127.6 84.5 124" stroke="${c.outLo}" stroke-width="3.4" fill="none"/>
        <g stroke="${c.outLine}" stroke-width=".5" opacity=".5">${Array.from({ length: 12 }, (_, i) => `<line x1="${38 + i * 4}" y1="122.6" x2="${38 + i * 4}" y2="127"/>`).join("")}</g>`,
      collar: `<path d="M48 94 Q60 101 72 94" stroke="${c.outLo}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`,
      sleeve: c.hd, sleeveLine: c.outLine, cuff: (x) => cuffPath(x, c.outLo, 3.4),
    }),
    dress: (c) => ({
      defs: `${xlg(c.u + "dr", "#ffb3cf", "#f27aa6")}<pattern id="${c.u}fl" width="9" height="9" patternUnits="userSpaceOnUse"><g fill="#fff" opacity=".85"><circle cx="3" cy="2.2" r="1"/><circle cx="4.5" cy="3.3" r="1"/><circle cx="3.9" cy="5" r="1"/><circle cx="2.1" cy="5" r="1"/><circle cx="1.5" cy="3.3" r="1"/></g><circle cx="3" cy="3.7" r=".7" fill="#ffd166"/><circle cx="7.5" cy="7.5" r=".6" fill="#fff" opacity=".7"/></pattern>`,
      base: `<path d="${TORSO}" fill="#fff" stroke="#d9ccd4" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M41.5 113 Q41 100 45 96.5 Q60 100.5 75 96.5 Q79 100 78.5 113 Z" fill="url(#${c.u}dr)" stroke="#c2507e" stroke-width="1"/>
        <path d="M45 96.5 L47 92.5 M75 96.5 L73 92.5" stroke="#f27aa6" stroke-width="2" stroke-linecap="round"/>
        <path d="M35 113 Q60 117.5 85 113 L91.5 131 Q60 136.5 28.5 131 Z" fill="url(#${c.u}dr)" stroke="#c2507e" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M35 113 Q60 117.5 85 113 L91.5 131 Q60 136.5 28.5 131 Z" fill="url(#${c.u}fl)"/>
        <path d="M45 98 L46.5 112 M75 98 L73.5 112" stroke="#fff" stroke-width=".8" opacity=".5"/>
        <path d="M36 113 Q60 117.6 84 113" stroke="#fff" stroke-width="2.2" fill="none"/>
        <path d="M60 115.6 l-4.4 -2.6 v5.2 z M60 115.6 l4.4 -2.6 v5.2 z" fill="#fff" stroke="#e0b3c6" stroke-width=".5"/><circle cx="60" cy="115.6" r="1.3" fill="#ffd6e5"/>`,
      collar: `<path d="M50 93.6 Q49.6 99 55 99.4 Q58.6 97.4 60 95.2 Q61.4 97.4 65 99.4 Q70.4 99 70 93.6 Z" fill="#fff" stroke="#d9ccd4" stroke-width=".8" stroke-linejoin="round"/>`,
      sleeve: "#fff", sleeveLine: "#d9ccd4", cuff: (x) => cuffPath(x, "#f27aa6", 2),
    }),
    cardigan: (c) => ({
      defs: `${xlg(c.u + "cg", "#dcc9ff", "#a98be6")}<pattern id="${c.u}st" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#fff"/><rect width="4" height="1.5" fill="#2b3a67"/></pattern>`,
      base: `<path d="${TORSO}" fill="url(#${c.u}st)" stroke="#8a7ab8" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M34 128 Q32 96 55 92.8 L56.5 128 Z" fill="url(#${c.u}cg)" stroke="#7d66c2" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M86 128 Q88 96 65 92.8 L63.5 128 Z" fill="url(#${c.u}cg)" stroke="#7d66c2" stroke-width="1.2" stroke-linejoin="round"/>
        <g fill="#fff" stroke="#9d86d6" stroke-width=".5"><circle cx="54" cy="103" r="1.2"/><circle cx="54.4" cy="111" r="1.2"/><circle cx="54.8" cy="119" r="1.2"/></g>
        <path d="M35.5 124.4 Q45 126.4 56 126.2 M64 126.2 Q75 126.4 84.5 124.4" stroke="#9d86d6" stroke-width="2.6" fill="none"/>`,
      collar: `<path d="M55 94 Q60 98.5 65 94" stroke="#2b3a67" stroke-width="1.4" fill="none"/>`,
      sleeve: `url(#${c.u}cg)`, sleeveLine: "#7d66c2", cuff: (x) => cuffPath(x, "#9d86d6", 3),
    }),
    suit: (c) => ({
      defs: xlg(c.u + "su", "#4a5168", "#262b3a"),
      base: `<path d="${TORSO}" fill="url(#${c.u}su)" stroke="#161a24" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M51 93 L60 113 L69 93 Z" fill="#fff" stroke="#d8d8e0" stroke-width=".6"/>
        <path d="M58.6 97.5 L61.4 97.5 L62.8 109 L60 113.5 L57.2 109 Z" fill="#c23b3b" stroke="#8e1a1d" stroke-width=".6" stroke-linejoin="round"/>
        <path d="M51 93 L60 113 L55 114 L46.5 100.5 Z M69 93 L60 113 L65 114 L73.5 100.5 Z" fill="#363c50" stroke="#161a24" stroke-width=".8" stroke-linejoin="round"/>
        <g fill="#161a24"><circle cx="60" cy="119" r="1.1"/><circle cx="60" cy="124.4" r="1.1"/></g>
        <path d="M41 106 l4 -2.6 l1.4 3.2 z" fill="#fff"/><path d="M40 108 h7" stroke="#161a24" stroke-width=".8"/>`,
      collar: `<path d="M56.8 95 L60 98 L63.2 95 L62 99 L60 98.4 L58 99 Z" fill="#c23b3b" stroke="#8e1a1d" stroke-width=".5"/>
        <path d="M51 92.6 L57 95.6 L54 99.6 Z M69 92.6 L63 95.6 L66 99.6 Z" fill="#fff" stroke="#c9c9d2" stroke-width=".6" stroke-linejoin="round"/>`,
      sleeve: `url(#${c.u}su)`, sleeveLine: "#161a24", cuff: (x) => cuffPath(x, "#fff", 2.6, 1.2),
    }),
    overalls: (c) => ({
      defs: `${xlg(c.u + "ov", "#6f93d6", "#3f63a8")}<pattern id="${c.u}ys" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><rect width="5" height="2.2" fill="#ffd166"/></pattern>`,
      base: `<path d="${TORSO}" fill="url(#${c.u}ys)" stroke="#d9a521" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M45.5 104 L74.5 104 L76 128 L44 128 Z" fill="url(#${c.u}ov)" stroke="#2a4478" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M47 104.5 L43.6 94.5 M73 104.5 L76.4 94.5" stroke="#3f63a8" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="53" y="108" width="14" height="9" rx="1.5" fill="none" stroke="#2a4478" stroke-width=".8"/>
        <path d="M53 108 h14" stroke="#f3c24f" stroke-width=".6" stroke-dasharray="1.2 1"/>
        <g fill="#f3c24f" stroke="#a8740f" stroke-width=".5"><circle cx="47.4" cy="105.6" r="1.4"/><circle cx="72.6" cy="105.6" r="1.4"/></g>`,
      collar: `<path d="M53 94 Q60 99 67 94" stroke="#d9a521" stroke-width="1.6" fill="none"/>`,
      sleeve: `url(#${c.u}ys)`, sleeveLine: "#d9a521", cuff: (x) => cuffPath(x, "#ffd166", 2.8),
    }),
    tracksuit: (c) => ({
      base: `<path d="${TORSO}" fill="${c.hd}" stroke="${c.outLine}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M60 94 L60 128" stroke="#e8e8ee" stroke-width="1.3"/><rect x="58.6" y="100" width="2.8" height="4.6" rx="1" fill="#e8e8ee" stroke="#9aa0b8" stroke-width=".5"/>
        <path d="M39.5 99 L36.6 127 M80.5 99 L83.4 127" stroke="#fff" stroke-width="1.7"/><path d="M41.6 99.6 L39 127 M78.4 99.6 L81 127" stroke="#fff" stroke-width="1" opacity=".8"/>
        <path d="M35.5 124.8 Q60 128.2 84.5 124.8" stroke="${c.outLo}" stroke-width="3" fill="none"/>`,
      collar: `<path d="M48.5 92.6 Q60 99 71.5 92.6 L71 89.6 Q60 95.6 49 89.6 Z" fill="${c.hd}" stroke="${c.outLine}" stroke-width="1" stroke-linejoin="round"/>`,
      sleeve: c.hd, sleeveLine: c.outLine, cuff: (x) => cuffPath(x, c.outLo, 3) + `<path d="M${x < 60 ? x - 5.2 : x + 5.2} 104 L${x < 60 ? x - 6.4 : x + 6.4} 116" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
    }),
  };

  // ---------- More face wear ----------
  Object.assign(EXTRAS, {
    mustache: (l) => { const c = shade(l.hairColor, -0.1), hi = shade(l.hairColor, 0.35), dk = shade(l.hairColor, -0.45);
      return `<g><path d="M60 70.6 C56 67.6 48.5 68.4 45 73.6 C48.5 72.4 51.8 74.2 55 73.6 C57.4 73.2 59 72 60 71.4 C61 72 62.6 73.2 65 73.6 C68.2 74.2 71.5 72.4 75 73.6 C71.5 68.4 64 67.6 60 70.6 Z" fill="${c}" stroke="${dk}" stroke-width=".9" stroke-linejoin="round"/>
        ${shine("M50.5 70.6 Q54 69.2 57.5 70.2", 1, 0.35)}<path d="M45 73.6 q-1.6 -.4 -2 -2.4 M75 73.6 q1.6 -.4 2 -2.4" stroke="${dk}" stroke-width="1" fill="none" stroke-linecap="round"/></g>`; },
    beard: (l) => { const c = shade(l.hairColor, -0.05), dk = shade(l.hairColor, -0.4), lo = shade(l.hairColor, -0.25);
      return `<g><path d="M26.4 62 C27 79 38 93 60 95.6 C82 93 93 79 93.6 62 C91.4 69.6 87 74.6 80.6 76.6 C77.6 85.6 70.4 90 60 90 C49.6 90 42.4 85.6 39.4 76.6 C33 74.6 28.6 69.6 26.4 62 Z" fill="${c}" stroke="${dk}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M60 70.4 C56 67.8 49 68.6 46 73.2 C50 72.6 55 73.6 60 71.6 C65 73.6 70 72.6 74 73.2 C71 68.6 64 67.8 60 70.4 Z" fill="${c}" stroke="${dk}" stroke-width=".8"/>
        <g stroke="${lo}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".7"><path d="M34 74 q1.6 4 1 8"/><path d="M86 74 q-1.6 4 -1 8"/><path d="M47 88 q2 2.6 1.4 5"/><path d="M73 88 q-2 2.6 -1.4 5"/><path d="M60 91 v3.4"/></g></g>`; },
    eyeblack: () => `<g fill="#1d1d24" opacity=".92"><rect x="40.5" y="67" width="11" height="3.2" rx="1.6" transform="rotate(-6 46 68.6)"/><rect x="68.5" y="67" width="11" height="3.2" rx="1.6" transform="rotate(6 74 68.6)"/></g>
      <g fill="#fff" opacity=".25"><rect x="42" y="67.4" width="5" height=".8" rx=".4" transform="rotate(-6 46 68.6)"/><rect x="70" y="67.4" width="5" height=".8" rx=".4" transform="rotate(6 74 68.6)"/></g>`,
    eyepatch: (l) => { const u = l._u + "ep"; return `<g><defs>${xlg(u, "#3a3a46", "#0e0e14")}</defs>
      <path d="M67.6 54 L33 39.5 M81 57 L93.5 62.5" stroke="#1d1d24" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M66.4 55.6 Q74 51.6 81.6 55.6 Q83 63 78 66.6 Q74 68.4 70 66.6 Q65 63 66.4 55.6 Z" fill="url(#${u})" stroke="#000" stroke-width="1" stroke-linejoin="round"/>
      ${shine("M69 56.4 q3 -2 6.6 -1.6", 1.2, 0.35)}</g>`; },
    lollipop: (l) => { const u = l._u + "lp"; return `<g><defs>${xrg(u, "#ffd6ec", "#ff5fa2", 0.35, 0.3)}</defs>
      <path d="M65.5 78 L83 89" stroke="#f4f1ea" stroke-width="2.2" stroke-linecap="round"/><path d="M65.5 78 L83 89" stroke="#d8d2c4" stroke-width=".6" stroke-linecap="round"/>
      <circle cx="87" cy="91.5" r="7.2" fill="url(#${u})" stroke="#c2387a" stroke-width="1"/>
      <path d="M87 91.5 m-1 0 a1 1 0 1 1 2 0 a2.4 2.4 0 1 1 -4.4 .6 a3.8 3.8 0 1 1 7.4 -1.4 a5.2 5.2 0 1 1 -10 2.4" stroke="#fff" stroke-width="1.1" fill="none" opacity=".9"/>
      ${shine("M82.6 88.2 q1.4 -2 3.6 -2.2", 1.2, 0.85)}</g>`; },
    bandaid: () => `<g transform="rotate(-24 76 70.5)"><rect x="69.5" y="68" width="13" height="5" rx="2.5" fill="#f2c9a5" stroke="#c99a74" stroke-width=".7"/>
      <rect x="73.6" y="68.4" width="4.8" height="4.2" rx=".6" fill="#f8e0c8" stroke="#d8b08c" stroke-width=".4"/>
      <g fill="#c99a74" opacity=".7"><circle cx="71.4" cy="69.8" r=".35"/><circle cx="71.4" cy="71.2" r=".35"/><circle cx="80.6" cy="69.8" r=".35"/><circle cx="80.6" cy="71.2" r=".35"/></g></g>`,
    bubblegum: (l) => { const u = l._u + "bg"; return `<g><defs>${xrg(u, "#ffe0ef", "#ff7ab8", 0.35, 0.3, 0.8)}</defs>
      <circle cx="60" cy="80" r="9.4" fill="url(#${u})" stroke="#e0559a" stroke-width="1" opacity=".96"/>
      ${shine("M54.6 75.6 q2.2 -2.8 5.6 -2.8", 1.6, 0.9)}<circle cx="64.4" cy="84.6" r="1" fill="#fff" opacity=".7"/></g>`; },
  });

  let svgUid = 0;
  function petSVG(look, attrs) {
    const l = withSlots(Object.assign({}, DEFAULT_LOOK, look));
    const u = "pv" + (++svgUid); // unique gradient ids per drawing
    l._u = u;
    const hs = { hi: shade(l.hairColor, 0.5), lo: shade(l.hairColor, -0.3) };
    const back = (HAIR_BACK[l.hair] || (() => ""))(l.hairColor, hs);
    const front = (HAIR_FRONT[l.hair] || HAIR_FRONT.short)(l.hairColor, hs);
    const hideHairForBeanie = l.head === "beanie" && l.hair !== "long";
    const skinHi = shade(l.skin, 0.08), skinLo = shade(l.skin, -0.12), skinLine = shade(l.skin, -0.34);
    const outHi = shade(l.outfit, 0.14), outLo = shade(l.outfit, -0.16), outLine = shade(l.outfit, -0.36);
    const hairLine = shade(l.hairColor, -0.35);
    const eyeDark = shade(l.eyes, -0.55);
    const bag = "#7a5c4a", bagLine = "#583f31";
    const top = (TOPS[l.top] || TOPS.hoodie)({ u, l, hd: `url(#${u}hd)`, outLo, outLine, skinLo });
    const eye = (x, y, big) => `<ellipse cx="${x}" cy="${y}" rx="${big ? 5 : 4.4}" ry="${big ? 5.8 : 5}" fill="${eyeDark}"/>
      <ellipse cx="${x}" cy="${y + 0.9}" rx="${big ? 3.6 : 3.1}" ry="${big ? 4.2 : 3.6}" fill="${l.eyes}"/>
      <circle cx="${x + 1.6}" cy="${y - 2}" r="${big ? 1.9 : 1.5}" fill="#fff"/><circle cx="${x - 1.4}" cy="${y + 2.6}" r=".9" fill="#fff" opacity=".85"/>`;
    return `<svg ${attrs} viewBox="0 0 120 140" overflow="visible" aria-label="Your college student">
      <defs>
        <radialGradient id="${u}sk" cx="45%" cy="36%" r="72%"><stop offset="0" stop-color="${skinHi}"/><stop offset=".72" stop-color="${l.skin}"/><stop offset="1" stop-color="${skinLo}"/></radialGradient>
        <linearGradient id="${u}hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${outHi}"/><stop offset="1" stop-color="${outLo}"/></linearGradient>
        <radialGradient id="${u}sh"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="60" cy="134" rx="33" ry="6" fill="url(#${u}sh)"/>
      <g class="bob">
        <g stroke="${hairLine}" stroke-width="1.2">${back}</g>
        <rect x="28" y="88" width="64" height="38" rx="12" fill="${bag}" stroke="${bagLine}" stroke-width="1.5"/>
        <path d="M33 93 Q60 84 87 93" stroke="${bagLine}" stroke-width="2" fill="none"/>
        <g><ellipse cx="49" cy="129" rx="8" ry="4.2" fill="#3a3a46"/><ellipse cx="71" cy="129" rx="8" ry="4.2" fill="#3a3a46"/>
          <path d="M42 131 h14 M64 131 h14" stroke="#fff" stroke-width="1.2" opacity=".75"/></g>
        ${top.defs ? `<defs>${top.defs}</defs>` : ""}${top.base}
        <path d="M41 99 q3 10 3 24" stroke="${bagLine}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M79 99 q-3 10 -3 24" stroke="${bagLine}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="53" y="85" width="14" height="10" rx="4" fill="${skinLo}"/>
        ${top.collar}
        <g class="arm arm-l"><ellipse cx="33" cy="112" rx="7" ry="11" fill="${top.sleeve}" stroke="${top.sleeveLine}" stroke-width="1.3"/>
          ${top.cuff(33)}
          <circle cx="33" cy="122" r="5" fill="${l.skin}" stroke="${skinLine}" stroke-width=".9"/></g>
        <g class="arm arm-r"><ellipse cx="87" cy="112" rx="7" ry="11" fill="${top.sleeve}" stroke="${top.sleeveLine}" stroke-width="1.3"/>
          ${top.cuff(87)}
          <circle cx="87" cy="122" r="5" fill="${l.skin}" stroke="${skinLine}" stroke-width=".9"/></g>
        <g class="prop book">
          <path d="M42 103 L60 107 L78 103 L78 123 L60 127 L42 123 Z" fill="#2f63bf"/>
          <path d="M44 104 L60 108 L60 124 L44 120 Z" fill="#fff"/>
          <path d="M60 108 L76 104 L76 120 L60 124 Z" fill="#f4f1ea"/>
          <path class="page" d="M60 108 L75 104.5 L75 120 L60 124 Z" fill="#fff" stroke="#e3ddd0" stroke-width=".6"/>
          <g stroke="#c9c2b4" stroke-width=".8"><line x1="47" y1="109" x2="57" y2="111"/><line x1="47" y1="113" x2="57" y2="115"/><line x1="47" y1="117" x2="55" y2="118.5"/></g>
        </g>
        <g><ellipse cx="27" cy="62" rx="5.6" ry="6.4" fill="${l.skin}" stroke="${skinLine}" stroke-width="1.3"/><ellipse cx="27.6" cy="62.2" rx="2.4" ry="3.1" fill="${skinLo}"/>
          <ellipse cx="93" cy="62" rx="5.6" ry="6.4" fill="${l.skin}" stroke="${skinLine}" stroke-width="1.3"/><ellipse cx="92.4" cy="62.2" rx="2.4" ry="3.1" fill="${skinLo}"/></g>
        <!-- head: rounded top (so every hairstyle and hat fits) with a gently tapered jaw and a soft chin -->
        <path class="head" d="M26 56 C26 38 41 24 60 24 C79 24 94 38 94 56 C94 67 90.5 76 83.5 83 C77 89.5 68.5 93.5 60 93.5 C51.5 93.5 43 89.5 36.5 83 C29.5 76 26 67 26 56 Z" fill="url(#${u}sk)" stroke="${skinLine}" stroke-width="1.5" stroke-linejoin="round"/>
        ${hideHairForBeanie ? "" : `<g stroke="${hairLine}" stroke-width="1.2" stroke-linejoin="round">${front}</g>`}
        <g class="prop headband"><rect x="27" y="38" width="66" height="8" rx="4" fill="#f06a6a"/><rect x="27" y="41" width="66" height="2" fill="#fff" opacity=".85"/></g>
        <g class="v gradcap">
          <polygon points="60,6 98,18 60,30 22,18" fill="#2b2b3a"/>
          <rect x="46" y="22" width="28" height="10" fill="#2b2b3a"/>
          <line x1="94" y1="18" x2="96" y2="36" stroke="#f3c24f" stroke-width="2"/>
          <circle cx="96" cy="37" r="3" fill="#f3c24f"/>
        </g>
        <g class="brows" stroke="${shade(l.hairColor, -0.15)}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".85"><path d="M40 50 q6 -3.2 11 -.5"/><path d="M69 49.5 q5 -2.7 11 .5"/></g>
        <g class="v brows-worry" stroke="${shade(l.hairColor, -0.2)}" stroke-width="2.5" stroke-linecap="round">
          <path d="M40 50 L50 46" /><path d="M80 50 L70 46"/>
        </g>
        <g class="v eyes-normal"><g class="look">${eye(46, 60, true)}${eye(74, 60, true)}</g></g>
        <g class="v eyes-happy" stroke="#2f2a2a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M40 62 Q46 54 52 62"/><path d="M68 62 Q74 54 80 62"/></g>
        <g class="v eyes-sad">${eye(46, 62, false)}${eye(74, 62, false)}</g>
        <g class="v eyes-tired" stroke="#2f2a2a" stroke-width="3" stroke-linecap="round"><path d="M40 61 Q46 64.5 52 61" fill="none"/><path d="M68 61 Q74 64.5 80 61" fill="none"/></g>
        <g class="v eyes-x" stroke="#2f2a2a" stroke-width="3" stroke-linecap="round"><path d="M41 56 L51 66 M51 56 L41 66"/><path d="M69 56 L79 66 M79 56 L69 66"/></g>
        <path d="M58.5 67.5 q1.5 1.7 3 0" stroke="${skinLine}" stroke-width="1.4" fill="none" stroke-linecap="round"/>

        <g class="v mouth-smile"><path d="M51 73 Q60 85.5 69 73 Z" fill="#7a2a2a" stroke="#2f2a2a" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M55 79.2 q5 3.4 10 0 q-5 -2.6 -10 0z" fill="#ff8a9a"/><path d="M53 73.6 h14" stroke="#fff" stroke-width="1.6" opacity=".9"/></g>
        <path class="v mouth-flat" d="M53 77 Q60 78.5 67 77" stroke="#2f2a2a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path class="v mouth-frown" d="M51 80 Q60 72 69 80" stroke="#2f2a2a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path class="v mouth-wavy" d="M50 78 q3 -4 6 0 t6 0 t6 0" stroke="#2f2a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <g class="v mouth-open"><ellipse cx="60" cy="77" rx="7" ry="6" fill="#7a2a2a" stroke="#2f2a2a" stroke-width="1.6"/><ellipse cx="60" cy="80" rx="4" ry="2.2" fill="#ff8a9a"/></g>
        <g class="extra extra-face">${(EXTRAS[l.face] || EXTRAS.none)(l)}</g>
        <g class="extra extra-head">${(EXTRAS[l.head] || EXTRAS.none)(l)}</g>
        <g class="prop bulb"><g stroke="#f3c24f" stroke-width="2" stroke-linecap="round"><line x1="104" y1="6" x2="104" y2="2"/><line x1="93" y1="10" x2="90" y2="7"/><line x1="115" y1="10" x2="118" y2="7"/></g>
          <circle cx="104" cy="16" r="7" fill="#ffe066" stroke="#e8b93a" stroke-width="1"/><circle cx="102" cy="13.5" r="2" fill="#fff" opacity=".7"/><rect x="100.5" y="22" width="7" height="5" rx="1.5" fill="#9aa3b5"/></g>
        <g class="prop hearts" font-size="11"><text x="96" y="44">💕</text><text x="6" y="50">💖</text><text x="100" y="78">✨</text></g>
        <path class="v sweat" d="M92 44 q5 8 0 11 q-5 -3 0 -11z" fill="#7cc4ff" stroke="#4fa3e0" stroke-width=".8"/>
        <path class="v tear" d="M44 67 q4 7 0 10 q-4 -3 0 -10z" fill="#7cc4ff" stroke="#4fa3e0" stroke-width=".8"/>
        <g class="v zzz" fill="#2f3b2a" font-weight="900" font-family="sans-serif"><text x="90" y="34" font-size="12">z</text><text x="99" y="24" font-size="9">z</text></g>
      </g>
    </svg>`;
  }

  let drawnLookKey = "";
  function drawPet() {
    const key = JSON.stringify(state.look || DEFAULT_LOOK);
    if (key === drawnLookKey && $("pet")) return;
    drawnLookKey = key;
    $("petHolder").innerHTML = petSVG(state.look, 'id="pet" data-mood="happy"');
    $("stylePreview").innerHTML = petSVG(state.look, 'data-mood="happy"');
    applyShell(Object.assign({}, DEFAULT_LOOK, state.look).shell);
    renderStyleOptions();
  }

  function renderStyleOptions() {
    const look = Object.assign({}, DEFAULT_LOOK, state.look);
    $("styleOptions").innerHTML = Object.entries(LOOK_OPTS).map(([k, o]) => `
      <div class="opt-row"><span>${o.label}</span><div class="opts">
        ${o.values.map((v) => o.kind === "color"
          ? (!isUnlocked(k, v, state.owned)
            ? `<button class="sw locked" style="background:${v}" data-locked="${lockId(k, v)}" aria-label="Locked ${o.label}">🔒</button>`
            : `<button class="sw ${look[k] === v ? "sel" : ""}" style="background:${v}" data-k="${k}" data-v="${v}" aria-label="${o.label} ${v}"></button>`)
          : ((k === "head" || k === "face" || k === "top") && !isUnlocked(k, v, state.owned))
            ? `<button class="chip locked" data-locked="${lockId(k, v)}" title="Locked">🔒 ${CHIP_NAMES[v].replace(/^\S+ /, "")}${RARE_EXTRA[v] ? " (🎁 box)" : ""}</button>`
            : `<button class="chip ${look[k] === v ? "sel" : ""}" data-k="${k}" data-v="${v}">${CHIP_NAMES[v]}</button>`).join("")}
      </div></div>`).join("");
  }

  function setLook(newLook) {
    state.look = newLook;
    save();
    drawPet();
    render();
  }

  // ---------- State ----------
  let state = load();
  if (state) normalize(state);

  function freshState(name, major) {
    const now = Date.now();
    return normalize({
      v: 1, name, major,
      createdAt: now, lastTick: now,
      meters: { study: 70, social: 70, health: 70 },
      vitality: 100, alive: true,
      tokens: [], log: [], cooldowns: {},
      stats: { fed: 0, earned: 0, byCat: { study: 0, social: 0, health: 0 } },
      graduated: false,
      look: randomLook(),
      points: START_POINTS, owned: {}, hidden: {},
    });
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
  function localSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }
  function save() {
    if (!state) return;
    state.updatedAt = Date.now();
    if (state.sync && state.sync.code) state.sync.dirty = true;
    localSave();
    if (state.sync && state.sync.code) pushSave(false);
  }

  // ---------- Simulation ----------
  // Advance the world in small steps so offline time is handled correctly.
  function tick() {
    if (!state || !state.alive) return;
    const now = Date.now();
    let elapsed = (now - state.lastTick) * SPEED;
    if (elapsed <= 0) return;
    const STEP = 10 * MIN;
    let simNow = state.lastTick;
    while (elapsed > 0 && state.alive) {
      const dt = Math.min(STEP, elapsed);
      const hrs = (dt / HOUR) * (isNight(simNow) ? NIGHT_RATE : 1);
      let empties = 0;
      for (const c in CATS) {
        state.meters[c] = Math.max(0, state.meters[c] - CATS[c].decay * hrs);
        if (state.meters[c] <= 0) empties++;
      }
      if (empties > 0) state.vitality = Math.max(0, state.vitality - 5 * empties * hrs);
      else state.vitality = Math.min(100, state.vitality + 2 * hrs);
      if (state.vitality <= 0) {
        state.alive = false;
        state.diedAt = simNow + dt / SPEED;
        addLog("💀", "Burned out", "");
      }
      elapsed -= dt;
      simNow += dt / SPEED;
    }
    state.lastTick = now;
    checkTimer();
    maybeRemind();
    localSave(); // time passing isn't a player change, so it doesn't count as newer for cloud sync
  }

  function gameDays() {
    const end = state.alive ? Date.now() : (state.diedAt || Date.now());
    return Math.floor(((end - state.createdAt) * SPEED) / (24 * HOUR));
  }
  function yearFor(days) {
    let y = YEARS[0];
    for (const yr of YEARS) if (days >= yr.day) y = yr;
    return y;
  }

  let actingUntil = 0, actTimers = [];
  function mood() {
    if (!state.alive) return "fainted";
    if (Date.now() < actingUntil) return "happy";
    if (isNight(Date.now()) && !state.timer) return "sleeping";
    const m = state.meters;
    const min = Math.min(m.study, m.social, m.health);
    if (min >= 60) return "happy";
    if (min >= 30) return "neutral";
    if (min === m.health) return "tired";
    if (min === m.study) return "stressed";
    return "lonely";
  }

  // ---------- Actions ----------
  function earn(cat, label, amt, cdKey, cdMin) {
    if (!state || !state.alive) return;
    const now = Date.now();
    const done = dayRec().acts[cdKey] || 0;
    const max = ACTION_BY_ID[cdKey] ? ACTION_BY_ID[cdKey].max : CUSTOM_MAX;
    if (done >= max) { toast("That's plenty of that for today. Balance it out with something else! ⚖️"); return; }
    if (state.tokens.length >= 12) { toast("You're holding 12 tokens! Feed your student first."); return; }
    if (cdKey) {
      const until = state.cooldowns[cdKey] || 0;
      if (until > now) { toast(`Cooldown: try again in ${fmtWait(until - now)}`); return; }
      state.cooldowns[cdKey] = now + (cdMin * MIN) / SPEED;
    }
    state.tokens.push({ cat, amt, label });
    state.stats.earned++;
    addLog(CATS[cat].icon, label, `+${amt} token`);
    toast(`${CATS[cat].icon} Earned a ${CATS[cat].label} token (+${amt})`);
    sfx("earn");
    registerAction(cat, cdKey || "custom");
    if (!$("sheet").hidden) showSheetTip(cdKey);
    groupPush(false);
    save();
    render();
  }

  // ---------- Log several actions and feed them in one go ----------
  const sheetSel = new Set(); // actions picked in the open sheet
  function canEarn(a) {
    return state.alive && (dayRec().acts[a.id] || 0) < a.max && !((state.cooldowns[a.id] || 0) > Date.now());
  }
  function earnQuiet(a) { // like earn(), but no toast or redraw; the token is fed right away, so no 12-token cap
    state.cooldowns[a.id] = Date.now() + (a.cd * MIN) / SPEED;
    state.tokens.push({ cat: a.cat, amt: a.amt, label: a.label });
    state.stats.earned++;
    addLog(CATS[a.cat].icon, a.label, `+${a.amt} token`);
    registerAction(a.cat, a.id);
  }
  function feedAll(cat) {
    if (!state.alive) return null;
    const toks = state.tokens.filter((t) => t.cat === cat);
    if (!toks.length) return null;
    tick();
    state.tokens = state.tokens.filter((t) => t.cat !== cat);
    const total = toks.reduce((n, t) => n + t.amt, 0);
    const before = state.meters[cat];
    state.meters[cat] = Math.min(100, before + total);
    const gained = Math.round(state.meters[cat] - before);
    const pts = toks.reduce((n, t) => n + Math.max(1, Math.round(t.amt * POINTS_PER_TOKEN)), 0);
    state.stats.fed += toks.length;
    state.stats.byCat[cat] += toks.length;
    state.points = (state.points || 0) + pts;
    dayRec().fed += toks.length;
    sfx("feed");
    bump();
    addXP(total);
    if (Math.random() < 1 - Math.pow(1 - GIFT_DROP, toks.length)) setTimeout(() => { if (state && state.alive) { openBox("Surprise gift", true); save(); render(); } }, 4200);
    addLog("🍽️", toks.length > 1 ? `Fed ${toks.length} ${CATS[cat].label} tokens` : `Fed ${CATS[cat].label} token`, gained < total ? `+${gained} (full!)` : `+${gained}`);
    save();
    playAction(cat);
    const pop = document.createElement("div");
    pop.className = "popup";
    pop.style.color = CATS[cat].color;
    pop.textContent = gained > 0 ? `+${gained} ${CATS[cat].icon}` : "Full! 😮‍💨";
    document.querySelector(".stage").appendChild(pop);
    setTimeout(() => pop.remove(), 1300);
    burst({ study: ["✨", "⭐", "📖"], social: ["💕", "💖", "✨"], health: ["🌿", "💚", "✨"] }[cat]);
    render();
    return { n: toks.length, pts, xp: total };
  }

  function burst(sparks) {
    const stage = document.querySelector(".stage");
    for (let k = 0; k < 7; k++) {
      const sp = document.createElement("span");
      sp.className = "spark";
      sp.textContent = sparks[k % sparks.length];
      const ang = (Math.PI * 2 * k) / 7 + Math.random() * .5;
      sp.style.left = "48%"; sp.style.top = "48%";
      sp.style.setProperty("--dx", Math.cos(ang) * (75 + Math.random() * 30) + "px");
      sp.style.setProperty("--dy", Math.sin(ang) * (55 + Math.random() * 20) - 10 + "px");
      stage.appendChild(sp);
      setTimeout(() => sp.remove(), 1100);
    }
  }

  // eat the token, then act it out (read / wave / jumping jacks)
  function playAction(cat) {
    actTimers.forEach(clearTimeout);
    const ACT_MS = 2800, EAT_MS = 750;
    const clear = () => { const p = $("pet"); if (p) p.classList.remove("eating", "act-study", "act-social", "act-health"); };
    clear();
    $("pet").classList.add("eating");
    actingUntil = Date.now() + EAT_MS + ACT_MS;
    actTimers = [
      setTimeout(() => { clear(); $("pet").classList.add("act-" + cat); say(pick(ACT_LINES[cat]), ACT_MS); render(); }, EAT_MS),
      setTimeout(() => { clear(); actingUntil = 0; render(); }, EAT_MS + ACT_MS),
    ];
  }
  const ACT_LINES = {
    study:  ["Ooh, I get it now! 💡", "Reading up! 📖", "Big brain time! 🧠"],
    social: ["Hiii friends! 👋", "Love my people! 💕", "Good vibes! ✨"],
    health: ["Jumping jacks! 💪", "Feel the burn! 🔥", "Healthy body, happy mind! 🌿"],
  };

  // ---------- Shop item artwork ----------
  // Furniture and pets reuse their real in-room drawing; styles show your student wearing them;
  // shells show a mini device; boosts get their own little drawings.
  const thumbCache = {};
  let thumbUid = 0;
  function sceneThumb(id) {
    if (thumbCache[id]) return thumbCache[id];
    const src = document.querySelector(id === "cat" ? '#scene [data-pet="cat"]' : `#scene [data-item="${id}"]`), meas = $("thumbMeasure");
    if (!src || !meas) return "";
    meas.innerHTML = `<g>${src.outerHTML}</g>`;
    const bb = meas.firstElementChild.getBBox();
    meas.innerHTML = "";
    if (!bb.width || !bb.height) return "";
    const size = Math.max(bb.width, bb.height) * 1.18, cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    let art = src.outerHTML.replace(/\sdata-item="[^"]*"/, "").replace(/\sclass="([^"]*)\bon\b([^"]*)"/, ' class="$1$2"');
    // the room can be hidden (another tab is open), and gradients inside a hidden SVG don't paint,
    // so each picture carries its own copies of the gradients and patterns it uses
    let defs = "";
    for (const gid of new Set([...art.matchAll(/url\(#([\w-]+)\)/g)].map((m) => m[1]))) {
      const el = document.getElementById(gid);
      if (!el) continue;
      const nid = `${gid}-t${++thumbUid}`;
      defs += el.outerHTML.replace(`id="${gid}"`, `id="${nid}"`);
      art = art.split(`url(#${gid})`).join(`url(#${nid})`);
    }
    return (thumbCache[id] = `<svg class="thumb" viewBox="${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}" aria-hidden="true">${defs ? `<defs>${defs}</defs>` : ""}${art}</svg>`);
  }
  function headThumb(extra) {
    const look = Object.assign(withSlots(Object.assign({}, DEFAULT_LOOK, state.look)), { head: "none", face: "none" }, { [slotOf(extra)]: extra });
    return petSVG(look, 'class="thumb head-thumb" data-mood="happy"').replace('viewBox="0 0 120 140"', 'viewBox="8 -10 104 100"');
  }
  function topThumb(top) {
    const look = Object.assign(withSlots(Object.assign({}, DEFAULT_LOOK, state.look)), { top, head: "none", face: "none" });
    return petSVG(look, 'class="thumb head-thumb" data-mood="happy"').replace('viewBox="0 0 120 140"', 'viewBox="22 84 76 54"');
  }
  function shellThumb(color) {
    const t = SHELLS[color] || SHELLS["#f6b0cb"];
    return `<svg class="thumb" viewBox="0 0 40 48" aria-hidden="true"><ellipse cx="20" cy="26" rx="16" ry="20" fill="${t[3]}"/><ellipse cx="20" cy="24.5" rx="16" ry="20" fill="${t[1]}"/>
      <ellipse cx="13" cy="12" rx="6" ry="3.5" fill="${t[0]}" opacity=".9" transform="rotate(-25 13 12)"/>
      <rect x="10" y="15" width="20" height="16" rx="3" fill="#e9f3df" stroke="${t[4]}" stroke-width="2"/><circle cx="20" cy="23" r="3.5" fill="#ffd7b8"/>
      <circle cx="13" cy="37" r="2.6" fill="#4f8ff7"/><circle cx="20" cy="38" r="2.6" fill="#f06aa0"/><circle cx="27" cy="37" r="2.6" fill="#3fb67a"/></svg>`;
  }
  const BOOST_ART = {
    freeze: `<svg class="thumb" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="9" width="26" height="24" rx="5" fill="#bfe6ff" stroke="#7cc4ff" stroke-width="2"/>
      <path d="M11 13 l6 0 M11 13 l0 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><g stroke="#4f8ff7" stroke-width="1.6" stroke-linecap="round"><path d="M20 15v12M14.8 18l10.4 6M14.8 24l10.4-6"/></g>
      <path d="M8 33 q12 4 24 0" stroke="#7cc4ff" stroke-width="1.6" fill="none"/></svg>`,
    mystery: `<svg class="thumb" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="16" width="26" height="18" rx="3" fill="#f06aa0"/><rect x="5" y="11" width="30" height="7" rx="2.5" fill="#ff8fb8"/>
      <rect x="18" y="11" width="4" height="23" fill="#ffd166"/><path d="M20 11 q-9 -9 -10 -2 q1 3 10 2 q9 1 10 -2 q-1 -7 -10 2z" fill="#ffd166"/>
      <text x="20" y="30.5" font-size="10" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">?</text></svg>`,
  };
  function itemArt(x) {
    if (x.cat === "wallpaper") return wallThumb(x.id);
    if (x.shell) return shellThumb(x.shell);
    if (x.extra) return headThumb(x.extra);
    if (x.top) return topThumb(x.top);
    if (BOOST_ART[x.id]) return BOOST_ART[x.id];
    return sceneThumb(x.id) || x.icon;
  }

  // ---------- Shop ----------
  let shopCat = "furniture";
  function applyRoom() {
    document.querySelectorAll("#scene [data-item]").forEach((el) => {
      if (el.closest(".pet-spot")) return; // pets: only the chosen one shows (renderPetSpot)
      const id = el.dataset.item;
      el.classList.toggle("on", !!(state && state.owned[id] && !state.hidden[id]));
    });
    if (state) { paintWall($("scene"), state.wallpaper); renderPetSpot(); renderTrash(false); placeTrash(); }
  }
  function renderShop() {
    $("shopPoints").textContent = state.points;
    document.querySelectorAll("[data-shop]").forEach((b) => b.classList.toggle("sel", b.dataset.shop === shopCat));
    const lookNow = withSlots(Object.assign({}, DEFAULT_LOOK, state.look));
    const month = new Date().getMonth() + 1;
    $("shopGrid").innerHTML = (shopCat === "boost" ? `<div class="item-card free-card ${freeBoxReady() ? "ready" : ""}"><span class="tag gold">Every 2 days</span><div class="item-icon">${BOOST_ART.mystery}</div><div class="item-name">Free Mystery Box</div>${freeBoxReady() ? `<button class="buy" data-freebox>🎁 Open free</button>` : `<button class="own" disabled>⏳ ${fmtWait(freeBoxReadyAt() - Date.now())}</button>`}</div>` : "") + SHOP.filter((x) => x.cat === shopCat && (!x.months || x.months.includes(month) || state.owned[x.id])).map((x) => {
      const owned = !!state.owned[x.id];
      let action;
      if (x.instant) {
        return `<div class="item-card"><div class="item-icon">${itemArt(x)}</div><div class="item-name">${x.name}</div><button class="buy ${state.points >= x.price ? "" : "poor"}" data-buy="${x.id}">⭐ ${x.price}</button><small class="have">${x.note}</small></div>`;
      }
      if (x.consumable) {
        const full = state.freezes >= x.max;
        action = full ? `<button class="own on" disabled>Have ${state.freezes}/${x.max}</button>`
          : `<button class="buy ${state.points >= x.price ? "" : "poor"}" data-buy="${x.id}">⭐ ${x.price}</button><small class="have">Have ${state.freezes}/${x.max}</small>`;
        return `<div class="item-card"><div class="item-icon">${itemArt(x)}</div><div class="item-name">${x.name}</div>${action}<small class="have">Saves your streak if you miss a day</small></div>`;
      }
      if (!owned && x.exclusive) {
        action = `<button class="buy box-only" disabled title="Only from Mystery Boxes and surprise gifts">🎁 Box only</button>`;
      } else if (!owned) {
        const afford = state.points >= x.price;
        action = `<button class="buy ${afford ? "" : "poor"}" data-buy="${x.id}">⭐ ${x.price}</button>`;
      } else if (x.cat === "pet") {
        action = activePet() === x.id ? `<button class="own on" data-showpet="${x.id}">Out with you ✓</button>` : `<button class="own" data-showpet="${x.id}">Bring out</button>`;
      } else if (x.cat === "wallpaper") {
        const isOn = (state.wallpaper || "wpclassic") === x.id;
        action = isOn ? `<button class="own on" data-wall="${x.id}">Using ✓</button>` : `<button class="own" data-wall="${x.id}">Use</button>`;
      } else if (x.cat === "style" || x.cat === "clothes") {
        const isOn = x.shell ? lookNow.shell === x.shell : x.top ? lookNow.top === x.top : lookNow[slotOf(x.extra)] === x.extra;
        action = isOn
          ? `<button class="own on" data-wear="${x.id}">Wearing ✓</button>`
          : `<button class="own" data-wear="${x.id}">Wear</button>`;
      } else {
        action = state.hidden[x.id]
          ? `<button class="own" data-toggle="${x.id}">Show</button>`
          : `<button class="own on" data-toggle="${x.id}">In room ✓</button>`;
      }
      return `<div class="item-card ${owned ? "owned" : ""}">${x.exclusive ? '<span class="tag gold">🎁 Exclusive</span>' : x.months ? '<span class="tag">❄️ Limited</span>' : x.tag ? `<span class="tag gold">${x.tag}</span>` : ""}<div class="item-icon">${itemArt(x)}</div><div class="item-name">${x.name}</div>${action}</div>`;
    }).join("");
  }
  function buyItem(id) {
    const x = SHOP.find((i) => i.id === id);
    if (!x || x.exclusive || (state.owned[id] && !x.consumable)) return;
    if (x.consumable && state.freezes >= x.max) return;
    if (x.instant && state.points >= x.price) {
      state.points -= x.price;
      sfx("buy");
      addLog("🛍️", `Bought ${x.name}`, `-${x.price} ⭐`);
      openBox(x.name, false);
      save(); render();
      return;
    }
    if (state.points < x.price) {
      sfx("error");
      toast(`Need ${x.price - state.points} more ⭐. Feed tokens to earn points!`);
      const b = document.querySelector(`[data-buy="${id}"]`);
      if (b) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
      return;
    }
    state.points -= x.price;
    sfx("buy");
    if (x.consumable) {
      state.freezes++;
      addLog("🛍️", `Bought ${x.name}`, `-${x.price} ⭐`);
      save(); toast(`🧊 Streak Freeze ready (${state.freezes}/${x.max}). It's used automatically if you miss a day.`); render();
      return;
    }
    state.owned[id] = true;
    addLog("🛍️", `Bought ${x.name}`, `-${x.price} ⭐`);
    if (x.extra) state.look = Object.assign(withSlots(Object.assign({}, DEFAULT_LOOK, state.look)), { [slotOf(x.extra)]: x.extra });
    if (x.shell) state.look = Object.assign({}, DEFAULT_LOOK, state.look, { shell: x.shell });
    if (x.top) state.look = Object.assign(withSlots(Object.assign({}, DEFAULT_LOOK, state.look)), { top: x.top });
    if (x.cat === "wallpaper") state.wallpaper = x.id;
    if (x.cat === "pet") state.activePet = x.id;
    save();
    drawPet();
    const where = x.cat === "style" || x.cat === "clothes" ? "Wearing it now!" : x.cat === "pet" ? "They're right next to you!" : x.cat === "wallpaper" ? "Your walls look brand new!" : "Placed in your room!";
    toast(`${x.icon} Bought ${x.name}! ${where}`);
    say(x.cat === "pet" ? `A ${x.name.toLowerCase()}! I love it! 🥰` : `Ooh, ${x.name.toLowerCase()}! ✨`, 4000);
    render();
  }

  function addLog(icon, text, detail) {
    state.log.unshift({ t: Date.now(), icon, text, detail });
    state.log = state.log.slice(0, 80);
  }

  // ---------- Rendering ----------
  const $ = (id) => document.getElementById(id);
  let bubbleLock = 0;

  function render() {
    $("setup").classList.toggle("show", !state);
    $("gameover").classList.toggle("show", !!state && !state.alive);
    if (!state) return;
    processDays();

    const days = gameDays();
    const year = yearFor(days);
    if (year.day >= 28 && !state.graduated && state.alive) {
      state.graduated = true;
      addLog("🎓", "GRADUATED!", `Day ${days}`);
      save();
      setTimeout(showGraduation, 400);
    }

    $("nameBadge").textContent = `${state.name} · ${state.major}`;
    $("yearBadge").textContent = `${year.name} · Day ${days + 1}`;

    drawPet();
    const pet = $("pet");
    const md = mood();
    pet.dataset.mood = md;
    $("led").dataset.mood = md;
    const hr = new Date().getHours();
    $("scene").dataset.time = hr >= 20 || hr < 6 ? "night" : (hr >= 17 || hr < 8) ? "sunset" : "day";
    $("scene").dataset.season = [12, 1, 2].includes(new Date().getMonth() + 1) ? "winter" : "";
    ["study", "social", "health"].forEach((c) => pet.classList.toggle("timer-" + c, !!(state.timer && state.timer.cat === c)));
    const nowD = new Date(), mins = nowD.getMinutes();
    $("clockH").setAttribute("transform", `rotate(${(hr % 12) * 30 + mins * 0.5} 222 38)`);
    $("clockM").setAttribute("transform", `rotate(${mins * 6} 222 38)`);
    pet.classList.toggle("grad", state.graduated);

    updateBubble();

    // meters
    const rows = Object.entries(CATS).map(([c, info]) => meterRow(ic(c, 15), info.label, state.meters[c], info.color));
    rows.push(meterRow(ic("vitality", 15), "Vitality", state.vitality, "var(--vital)"));
    $("meters").innerHTML = rows.join("");
    flashMeters();

    // tray
    checkRings();
    animatePoints();
    applyRoom();
    renderShop();
    if (state.stats.earned === 0) {
      $("feedHint").textContent = "Tap a button below to earn ↓";
    } else {
      const li = levelInfo(), st = streakNow();
      $("feedHint").innerHTML = `🔥 ${st} · Lv ${li.lvl} <span class="xpbar" title="${li.rest}/${li.need} XP"><i style="width:${Math.round((li.rest / li.need) * 100)}%"></i></span>`;
    }
    renderToday(); renderEvent(); renderFreeBox(); renderRings();
    if (!editingSched) renderSchedule();
    if (!($("friendsCard").contains(document.activeElement) && document.activeElement.tagName === "INPUT")) renderFriends();
    $("ybCard").hidden = !state.graduated;
    pushSync(); dormPush(); checkGifts(); loadFriends();
    checkAchievements(); renderTrophies();
    renderWeek();
    renderCloud();
    updateTimerUI();
    renderEdu();
    {
      const sc = $("sheet").dataset.cat;
      const held = state.tokens.filter((t) => t.cat === sc), picked = [...sheetSel].map((id) => ACTION_BY_ID[id]);
      const total = held.reduce((n, t) => n + t.amt, 0) + picked.reduce((n, a) => n + a.amt, 0);
      const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
      $("feedCount").textContent = total ? `+${total}` : "0";
      $("feedBtn").disabled = !total || !state.alive;
      $("feedBtn").firstChild.textContent = picked.length
        ? `✅ Log & feed ${pl(picked.length, "action")}${held.length ? ` + ${pl(held.length, "token")}` : ""} `
        : held.length ? `Feed ${held.length > 1 ? `all ${held.length}` : "your"} ${CATS[sc].label} token${held.length > 1 ? "s" : ""} ` : "Tap everything you did below ";
    }
    document.querySelectorAll(".btn-round[data-cat]").forEach((b) => {
      const n = state.tokens.filter((t) => t.cat === b.dataset.cat).length;
      const c = b.querySelector(".count");
      if (c.textContent !== String(n)) {
        c.textContent = n;
        b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
      }
      b.classList.toggle("empty", n === 0);
    });

    // action buttons + cooldowns
    const now = Date.now();
    const todayActs = dayRec().acts;
    document.querySelectorAll(".act").forEach((b) => {
      const a = ACTION_BY_ID[b.dataset.id];
      const until = state.cooldowns[b.dataset.id] || 0;
      const cooling = until > now, done = todayActs[a.id] || 0, full = done >= a.max;
      b.disabled = cooling || full || !state.alive;
      if (b.disabled) sheetSel.delete(a.id);
      b.classList.toggle("sel", sheetSel.has(a.id));
      b.setAttribute("aria-pressed", sheetSel.has(a.id));
      b.querySelector(".plus").textContent = full ? "✓ today" : cooling ? `⏳ ${fmtWait(until - now)}` : sheetSel.has(a.id) ? `✓ +${a.amt}` : `+${a.amt}`;
      b.querySelector(".count-today").textContent = a.max > 1 && done && !full ? `${done}/${a.max}` : "";
    });

    // stats
    const m = state.meters;
    $("statList").innerHTML = [
      ["Student", `${esc(state.name)} (${esc(state.major)})`],
      ["Year", year.name],
      ["Days alive", days + 1],
      ["Mood", md[0].toUpperCase() + md.slice(1)],
      ["Overall wellbeing", Math.round((m.study + m.social + m.health) / 3) + "%"],
      ["Tokens earned", state.stats.earned],
      ["Tokens fed", state.stats.fed],
      ["⭐ Points", state.points],
      ["Level", `${levelInfo().lvl} (${levelInfo().rest}/${levelInfo().need} XP)`],
      ["🔥 Streak / best", `${streakNow()} / ${state.bestStreak} days`],
      ["🧊 Streak freezes", state.freezes],
      ["Shop items owned", `${SHOP.filter((x) => !x.consumable && state.owned[x.id]).length} / ${SHOP.filter((x) => !x.consumable).length}`],
      ["📚 / 💬 / 🍎 fed", `${state.stats.byCat.study} / ${state.stats.byCat.social} / ${state.stats.byCat.health}`],
      ["Next milestone", nextMilestone(days)],
    ].map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join("");

    // journal
    $("journal").innerHTML = state.log.length
      ? state.log.map((e) => `<li><span>${e.icon}</span><span>${esc(e.text)} <small>${esc(e.detail || "")}</small></span><time>${fmtTime(e.t)}</time></li>`).join("")
      : `<li><span></span><span>Nothing yet. Go live your life!</span><span></span></li>`;

    // game over
    $("gameover").classList.toggle("show", !state.alive);
    if (!state.alive) {
      $("gameoverText").textContent = `${state.name} ran out of energy and needs a day at the health center. Recovering keeps your room, pets and style, but resets your streak and costs ${recoverCost()} ⭐. Every meter matters!`;
    }
  }

  function meterRow(icon, label, val, color) {
    const v = Math.round(val);
    return `<div class="meter ${v < 25 ? "low" : ""}" role="img" aria-label="${label}: ${v} out of 100"><span class="mi" style="color:${color}" aria-hidden="true">${icon}</span><span aria-hidden="true">${label}</span>
      <div class="bar"><div class="fill" style="width:${v}%;--c:${color}"></div></div><span class="num">${v}</span></div>`;
  }

  function nextMilestone(days) {
    const next = YEARS.find((y) => y.day > days);
    return next ? `${next.name} in ${next.day - days} day${next.day - days === 1 ? "" : "s"}` : "You made it! 🎉";
  }

  let lineCache = { mood: null, text: "", at: 0 };
  function currentLine(md) {
    const now = Date.now();
    if (lineCache.mood !== md || now - lineCache.at > 15000) {
      const pattern = (md !== "fainted" && md !== "sleeping") ? patternLines() : [];
      const text = pattern.length && Math.random() < 0.5 ? pick(pattern) : pick(LINES[md] || LINES.neutral);
      lineCache = { mood: md, text, at: now };
    }
    return lineCache.text;
  }
  function say(text, ms) {
    $("bubble").textContent = text;
    bubbleLock = Date.now() + Math.min(ms || 3000, 4000); // event lines show for up to 4s
    updateBubble();
  }
  // The bubble is hidden most of the time: it appears for events (say) and for
  // an occasional idle comment every 1-2 minutes, then hides again.
  const IDLE_MIN = 60000, IDLE_MAX = 120000, IDLE_SHOW = 4500;
  let idleUntil = 0, nextIdle = Date.now() + 20000;
  function updateBubble() {
    const b = $("bubble"), now = Date.now();
    if (!state) { b.classList.add("hide"); return; }
    if (now >= bubbleLock && now >= idleUntil && now >= nextIdle && !document.hidden) {
      lineCache = { mood: null, text: "", at: 0 };
      b.textContent = currentLine(mood());
      idleUntil = now + IDLE_SHOW;
      nextIdle = now + IDLE_MIN + Math.random() * (IDLE_MAX - IDLE_MIN);
    }
    b.classList.toggle("hide", !(now < bubbleLock || now < idleUntil));
  }
  setInterval(updateBubble, 1000);

  function buildPanel() {
    $("cats").innerHTML = Object.entries(CATS).map(([c, info]) => `
      <div class="cat ${c}">
        <h3>${info.icon} ${info.label} <small>${info.hint}</small></h3>
        <div class="actions">
          ${ACTIONS.filter((a) => a.cat === c).map((a) =>
            `<button class="act" data-id="${a.id}" data-amt="${a.amt}">${a.label}<span class="count-today"></span><span class="plus">+${a.amt}</span></button>`).join("")}
        </div>
      </div>`).join("");
  }

  // ---------- Helpers ----------
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }
  function fmtWait(ms) {
    const m = Math.ceil(ms / MIN);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60), r = m % 60;
    return r ? `${h}h ${r}m` : `${h}h`;
  }
  function fmtTime(t) {
    const d = new Date(t);
    const today = new Date().toDateString() === d.toDateString();
    return today ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
                 : d.toLocaleDateString([], { month: "short", day: "numeric" });
  }
  let toastTimer;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---------- Events ----------
  buildPanel();

  $("cats").addEventListener("click", (e) => {
    const b = e.target.closest(".act");
    if (!b) return;
    const a = ACTIONS.find((x) => x.id === b.dataset.id);
    if (!state || !canEarn(a)) return;
    if (sheetSel.has(a.id)) { sheetSel.delete(a.id); $("sheetTip").hidden = true; }
    else { sheetSel.add(a.id); showSheetTip(a.id); sfx("earn"); }
    render();
  });

  document.querySelectorAll(".btn-round[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state || !state.alive) return;
      openSheet(btn.dataset.cat);
    });
  });

  let lastFocus = null;
  function openSheet(cat) {
    const sh = $("sheet"), info = CATS[cat];
    sh.dataset.cat = cat;
    $("sheetIcon").innerHTML = ic(cat, 28);
    $("sheetTip").hidden = true;
    $("sheetTitle").textContent = info.label;
    $("sheetHint").textContent = info.hint;
    document.querySelectorAll("#cats .cat").forEach((c) => c.classList.toggle("on", c.classList.contains(cat)));
    $("customText").value = "";
    sheetSel.clear();
    lastFocus = document.activeElement;
    sh.hidden = false;
    render();
    $("sheetClose").focus();
  }
  function closeSheet() {
    if ($("sheet").hidden) return;
    $("sheet").hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  $("sheetClose").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  $("feedBtn").addEventListener("click", () => {
    if (!state || !state.alive) return;
    const cat = $("sheet").dataset.cat;
    const acts = [...sheetSel].map((id) => ACTION_BY_ID[id]).filter((a) => a && a.cat === cat && canEarn(a));
    sheetSel.clear();
    acts.forEach(earnQuiet);
    if (acts.length) { groupPush(false); save(); }
    if (!state.tokens.some((t) => t.cat === cat)) { render(); return; }
    closeSheet();
    showView("home");
    const btn = document.querySelector(`.btn-round[data-cat="${cat}"]`);
    flyToken(btn, CATS[cat].icon, () => {
      const r = feedAll(cat);
      if (!r) return;
      if (acts.length >= 2) {
        const bonus = 5 * (acts.length - 1);
        addXP(bonus);
        popBanner(`COMBO ×${acts.length}!`, `+${bonus} bonus XP`, "combo");
        sfx("combo");
        save();
      }
      const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
      setTimeout(() => toast(`${CATS[cat].icon} ${acts.length ? `Logged ${pl(acts.length, "action")} · ` : `Fed ${pl(r.n, "token")} · `}⭐ +${pl(r.pts, "point")} · +${r.xp} XP`), 400);
    });
  });

  $("customBtn").addEventListener("click", () => {
    const text = $("customText").value.trim();
    if (!text) { toast("Describe what you did first ✏️"); return; }
    const cat = $("sheet").dataset.cat;
    earn(cat, text, CUSTOM_AMT, "custom-" + cat, CUSTOM_CD);
    $("customText").value = "";
  });
  $("customText").addEventListener("keydown", (e) => { if (e.key === "Enter") $("customBtn").click(); });

  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.view));
  });

  $("styleOptions").addEventListener("click", (e) => {
    const lk = e.target.closest("[data-locked]");
    if (lk && SHOP.some((x) => x.id === lk.dataset.locked && x.exclusive)) { toast("🎁 Box exclusive! It can turn up in Mystery Boxes and surprise gifts."); return; }
    if (lk) { shopCat = "style"; showView("shop"); render(); toast("🔒 Unlock it in the Shop with ⭐ points!"); return; }
    const b = e.target.closest("[data-k]");
    if (!b || !state) return;
    setLook(Object.assign({}, DEFAULT_LOOK, state.look, { [b.dataset.k]: b.dataset.v }));
  });
  $("randomLook").addEventListener("click", () => { if (state) setLook(randomLook(state.owned)); });

  document.querySelectorAll("[data-shop]").forEach((b) => b.addEventListener("click", () => { shopCat = b.dataset.shop; render(); }));
  $("shopGrid").addEventListener("click", (e) => {
    if (!state) return;
    const buy = e.target.closest("[data-buy]"), tog = e.target.closest("[data-toggle]"), wear = e.target.closest("[data-wear]");
    if (buy) buyItem(buy.dataset.buy);
    if (tog) { const id = tog.dataset.toggle; state.hidden[id] = !state.hidden[id]; save(); render(); }
    if (wear) {
      const x = SHOP.find((i) => i.id === wear.dataset.wear);
      const cur = Object.assign({}, DEFAULT_LOOK, state.look);
      if (x.shell) setLook(Object.assign(cur, { shell: cur.shell === x.shell ? DEFAULT_LOOK.shell : x.shell }));
      else if (x.top) { withSlots(cur); setLook(Object.assign(cur, { top: cur.top === x.top ? "hoodie" : x.top })); }
      else { const k = slotOf(x.extra); withSlots(cur); setLook(Object.assign(cur, { [k]: cur[k] === x.extra ? "none" : x.extra })); }
    }
  });

  let flying = false;
  function flyToken(fromEl, icon, done) {
    const pet = $("pet");
    if (flying || !pet || !Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion")) { done(); return; }
    flying = true;
    const a = fromEl.getBoundingClientRect(), b = pet.getBoundingClientRect();
    const x0 = a.left + a.width / 2 - 14, y0 = a.top + a.height / 2 - 16;
    const x1 = b.left + b.width / 2 - 14, y1 = b.top + b.height * 0.5 - 16;
    const f = document.createElement("div");
    f.className = "flyer"; f.textContent = icon;
    document.body.appendChild(f);
    const midY = Math.min(y0, y1) - 60;
    f.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${midY}px) scale(1.3) rotate(-20deg)`, offset: .5 },
      { transform: `translate(${x1}px, ${y1}px) scale(.4) rotate(10deg)`, opacity: .6 },
    ], { duration: 550, easing: "cubic-bezier(.4,0,.6,1)" }).onfinish = () => { f.remove(); flying = false; done(); };
  }

  function showView(name) {
    document.querySelectorAll(".tab").forEach((b) => { b.classList.toggle("on", b.dataset.view === name); if (b.dataset.view === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
    if (name === "home") requestAnimationFrame(() => { renderPetSpot(); placeTrash(); });
    if (name === "home" && state && !state.tour && tourStep < 0) setTimeout(() => { if (state && !state.tour && tourStep < 0) startTour(); }, 500);
  }

  $("startBtn").addEventListener("click", () => {
    const name = $("nameInput").value.trim() || "Tomo";
    state = freshState(name, $("majorInput").value);
    addLog("🏠", `${name} moved into the dorm`, "");
    save();
    say(`Hi, I'm ${name}! Help me survive college?`, 5000);
    render();
    showView("style");
    toast("👕 Make them yours! Pick a look, then tap Home.");
  });
  $("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("startBtn").click(); });

  $("restartBtn").addEventListener("click", () => { state = null; try { localStorage.removeItem(STORAGE_KEY); } catch {} render(); });
  $("recoverBtn").addEventListener("click", recover);
  let resetArmed = 0;
  $("resetBtn").addEventListener("click", () => {
    if (!state) return;
    if (Date.now() > resetArmed) {
      resetArmed = Date.now() + 4000;
      $("resetBtn").textContent = "Tap again to really reset";
      setTimeout(() => { $("resetBtn").textContent = "Reset game"; }, 4000);
      return;
    }
    $("resetBtn").textContent = "Reset game";
    state = null;
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    render();
  });

  // ================= Daily systems =================
  // Dates are local "YYYY-MM-DD" keys so a "day" matches the player's own midnight.
  function pad2(n) { return String(n).padStart(2, "0"); }
  function dateKey(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function keyToDate(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(k, n) { const d = keyToDate(k); d.setDate(d.getDate() + n); return dateKey(d); }
  function weekStart(k = dateKey()) { const d = keyToDate(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dateKey(d); }

  function normalize(s) {
    if (s.points == null) s.points = START_POINTS;
    s.owned = s.owned || {};
    s.hidden = s.hidden || {};
    s.owned.wpclassic = true;
    if (s.look) s.look = withSlots(Object.assign({}, s.look)); // one "extra" -> a head slot and a face slot
    s.owned.cat = true;
    s.activePet = s.activePet || "cat";
    s.trash = Array.isArray(s.trash) ? s.trash.slice(0, 3) : [];
    s.freeBoxAt = s.freeBoxAt || 0; // 0 = the first free box is ready right away
    s.wallpaper = s.wallpaper || null;
    s.days = s.days || {};
    s.streak = s.streak || 0;
    s.bestStreak = s.bestStreak || 0;
    s.freezes = s.freezes || 0;
    s.lastProcessed = s.lastProcessed || addDays(dateKey(), -1);
    s.gift = s.gift || { last: null, day: 0 };
    s.xp = s.xp || 0;
    s.weekClaimed = s.weekClaimed || {};
    s.actCounts = s.actCounts || {};
    s.lastCat = s.lastCat || {};
    s.reflections = s.reflections || {};
    s.goals = s.goals || {};
    s.lessons = s.lessons || {};
    s.campus = s.campus || {};
    s.settings = s.settings || {};
    s.schedule = s.schedule || null;
    s.eventsClaimed = s.eventsClaimed || {};
    s.friends = s.friends || [];
    s.giftsSent = s.giftsSent || {};
    s.achievements = s.achievements || {};
    if (s.group === undefined) s.group = null;
    if (s.tour == null && s.stats && s.stats.earned > 0) s.tour = true; // existing players skip the tour
    if (s.sound == null) s.sound = true;
    if (s.sync === undefined) s.sync = null;
    if (s.timer === undefined) s.timer = null;
    return s;
  }

  function dayRec(k = dateKey()) {
    if (!state.days[k]) state.days[k] = { study: 0, social: 0, health: 0, acts: {}, fed: 0, timers: 0, mood: null, claimed: [] };
    return state.days[k];
  }
  function balanced(r) { return !!(r && r.study && r.social && r.health); }
  function pruneDays() {
    const ks = Object.keys(state.days).sort();
    while (ks.length > 60) delete state.days[ks.shift()];
  }

  // ---------- Sleep mode ----------
  const NIGHT_RATE = 0.25; // needs drain at a quarter speed overnight
  function isNight(t) { const h = new Date(t).getHours(); return h >= 23 || h < 7; }

  // ---------- Streaks ----------
  // A day counts toward the streak when it has at least one action in every category.
  function processDays() {
    const today = dateKey();
    let next = addDays(state.lastProcessed, 1), guard = 0, changed = false;
    while (next < today && guard++ < 400) {
      changed = true;
      const r = state.days[next];
      if (balanced(r)) state.streak++;
      else if (state.streak > 0 && state.freezes > 0) {
        state.freezes--;
        addLog("🧊", "Streak freeze used", `kept your ${state.streak}-day streak`);
      } else {
        if (state.streak > 1) addLog("💔", "Streak ended", `${state.streak} days`);
        state.streak = 0;
      }
      state.lastProcessed = next;
      next = addDays(next, 1);
    }
    state.bestStreak = Math.max(state.bestStreak, streakNow());
    if (changed) localSave();
  }
  function streakNow() { return state.streak + (balanced(state.days[dateKey()]) ? 1 : 0); }

  function registerAction(cat, id) {
    const r = dayRec();
    r[cat]++;
    r.acts[id] = (r.acts[id] || 0) + 1;
    state.actCounts[id] = (state.actCounts[id] || 0) + 1;
    state.lastCat[cat] = Date.now();
    if (balanced(r) && !r.bal) {
      r.bal = true;
      state.points += BALANCED_POINTS;
      addXP(20);
      const st = streakNow();
      state.bestStreak = Math.max(state.bestStreak, st);
      addLog("🔥", "Balanced day!", `${st}-day streak · +${BALANCED_POINTS} ⭐`);
      setTimeout(() => { toast(`🔥 Balanced day! ${st}-day streak · +${BALANCED_POINTS} ⭐`); sfx("streak"); burst(["🔥", "⭐", "✨"]); say(`${st}-day streak! We're on fire! 🔥`, 4000); }, 1200);
    }
    pruneDays();
  }

  // ---------- XP & levels ----------
  function levelInfo(xp = state.xp) {
    let lvl = 1, need = 80, rest = xp;
    while (rest >= need) { rest -= need; lvl++; need = 80 + (lvl - 1) * 40; } // each level needs 40 XP more than the last
    return { lvl, rest, need };
  }
  function addXP(n) {
    const before = levelInfo().lvl;
    state.xp += n;
    const after = levelInfo().lvl;
    if (after > before) {
      const bonus = 10 + 5 * after; // level 2: 20 ⭐, level 10: 60 ⭐
      state.points += bonus;
      addLog("⬆️", `Reached level ${after}`, `+${bonus} ⭐`);
      const moved = homeTier(before) !== homeTier(after), nm = HOME_NAMES[homeTier(after)];
      if (moved) addLog("🏠", `Moved up: ${nm}`, `level ${after}`);
      setTimeout(() => celebrate({ kind: "level", title: "LEVEL UP!", big: String(after), sub: `+${bonus} ⭐ bonus`,
        extra: moved ? `🏠 Moving day! Welcome to your ${nm.toLowerCase()}!` : "Your student is growing up! 🎉" }), 900);
    }
  }

  // ---------- Quests ----------
  const Q_POOL = [
    { id: "q-study2",  k: "cat", cat: "study",  n: 2, text: "Log 2 Study/Work actions" },
    { id: "q-social2", k: "cat", cat: "social", n: 2, text: "Log 2 Social actions" },
    { id: "q-health3", k: "cat", cat: "health", n: 3, text: "Log 3 Health actions" },
    { id: "q-water",   k: "act", act: "water",   n: 3, text: "Drink water 3 times 💧" },
    { id: "q-walk",    k: "act", act: "outside", n: 1, text: "Take a walk outside 🌳" },
    { id: "q-friends", k: "act", act: "text",    n: 2, text: "Check in on 2 friends 💬" },
    { id: "q-study30", k: "act", act: "study30", n: 2, text: "Do 2 focused study blocks 📚" },
    { id: "q-meals",   k: "act", act: "food",    n: 2, text: "Eat 2 balanced meals 🍽️" },
    { id: "q-break",   k: "act", act: "break",   n: 1, text: "Take a real break ☕" },
    { id: "q-plan",    k: "act", act: "plan",    n: 1, text: "Plan tomorrow 📝" },
    { id: "q-logoff",  k: "act", act: "logoff",  n: 1, text: "Stop working on time 🌙" },
    { id: "q-hobby",   k: "act", act: "hobby",   n: 1, text: "Do something just for fun 🎨" },
    { id: "q-mind",    k: "act", act: "mind",    n: 1, text: "Meditate or journal 🧘" },
    { id: "q-fed",     k: "fed", n: 4, text: "Feed your student 4 tokens" },
    { id: "q-bal",     k: "balanced", n: 1, text: "Log something in every category" },
    { id: "q-timer",   k: "timer", n: 1, text: "Finish a focus, workout or hangout timer ⏱️" },
    { id: "q-mood",    k: "mood", n: 1, text: "Do today's mood check-in" },
  ];
  const QUEST_REWARD = 15, QUEST_XP = 20, WEEK_TARGET = 4, WEEK_REWARD = 80, BALANCED_POINTS = 10;
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  }
  function questsFor(k = dateKey()) {
    const rnd = seeded("quests-" + k);
    const list = Q_POOL.map((q) => ({ q, r: rnd() })).sort((a, b) => a.r - b.r).slice(0, 3).map((x) => x.q);
    const sq = k === dateKey() && state && state.schedule ? scheduleQuest() : null;
    return sq ? list.concat(sq) : list;
  }
  function questProgress(q, r) {
    const v = q.k === "cat" ? r[q.cat] : q.k === "act" ? (r.acts[q.act] || 0) : q.k === "fed" ? r.fed
      : q.k === "balanced" ? (balanced(r) ? 1 : 0) : q.k === "timer" ? r.timers : q.k === "mood" ? (r.mood ? 1 : 0) : 0;
    return Math.min(q.n, v);
  }
  function weekProgress() {
    const ws = weekStart();
    let n = 0;
    for (let i = 0; i < 7; i++) if (balanced(state.days[addDays(ws, i)])) n++;
    return Math.min(WEEK_TARGET, n);
  }
  function claimable() {
    const r = dayRec();
    const daily = questsFor().some((q) => questProgress(q, r) >= q.n && !r.claimed.includes(q.id));
    const weekly = weekProgress() >= WEEK_TARGET && !state.weekClaimed[weekStart()];
    const ev = currentEvent(), evDone = eventProgress(ev) >= ev.n && !state.eventsClaimed[ev.id + "@" + weekStart()];
    return daily || weekly || evDone || freeBoxReady();
  }
  function claimQuest(id) {
    const r = dayRec();
    if (id === "event") return claimEvent();
    if (id === "weekly") {
      if (weekProgress() < WEEK_TARGET || state.weekClaimed[weekStart()]) return;
      state.weekClaimed[weekStart()] = true;
      state.points += WEEK_REWARD; addXP(60);
      addLog("🏅", "Weekly quest complete", `+${WEEK_REWARD} ⭐`);
      toast(`🏅 Weekly quest complete! +${WEEK_REWARD} ⭐`);
    } else {
      const q = questsFor().find((x) => x.id === id);
      if (!q || questProgress(q, r) < q.n || r.claimed.includes(id)) return;
      r.claimed.push(id);
      state.points += QUEST_REWARD; addXP(QUEST_XP);
      addLog("🎯", `Quest: ${q.text}`, `+${QUEST_REWARD} ⭐`);
      toast(`🎯 Quest complete! +${QUEST_REWARD} ⭐`);
    }
    sfx("claim"); burst(["🎯", "⭐", "✨"]);
    save(); render();
  }

  // ---------- Daily gift & mystery boxes ----------
  const GIFT_REWARDS = [5, 8, 10, 12, 15, 20, "box"];
  const GIFT_DROP = 0.12; // chance of a surprise gift after feeding
  function giftReady() { return state.gift.last !== dateKey(); }
  function giftNextDay() { return state.gift.last === addDays(dateKey(), -1) ? (state.gift.day % 7) + 1 : 1; }
  function claimGift() {
    if (!giftReady()) return;
    const d = giftNextDay();
    state.gift = { last: dateKey(), day: d };
    const r = GIFT_REWARDS[d - 1];
    if (r === "box") openBox("Day 7 mystery box", false);
    else { state.points += r; toast(`🎁 Daily gift (day ${d}): +${r} ⭐`); addLog("🎁", "Daily gift", `day ${d} · +${r} ⭐`); sfx("claim"); burst(["🎁", "⭐", "✨"]); }
    save(); render();
  }
  function openBox(src, small) {
    const roll = Math.random();
    let prize;
    const pool = SHOP.filter((x) => x.exclusive && !state.owned[x.id]);
    if (pool.length && roll < (small ? 0.05 : 0.25)) {
      // the golden pet is the rarest find: a third as likely as each exclusive item
      const x = pick(pool.flatMap((it) => (it.cat === "pet" ? [it] : [it, it, it])));
      state.owned[x.id] = true;
      const legendary = x.cat === "pet";
      if (legendary) state.activePet = x.id;
      prize = { rarity: legendary ? "legendary" : "epic", name: x.name, art: itemArt(x),
        sub: legendary ? "Your golden companion is out with you!" : x.cat === "wallpaper" ? "Box exclusive! Use it from Shop → Walls" : "Box exclusive! Wear it in Style" };
    } else if (roll < (small ? 0.14 : 0.45) && state.freezes < 2) {
      state.freezes++;
      prize = { rarity: "rare", name: "Streak Freeze", sub: "Saves your streak on a day you miss", art: BOOST_ART.freeze };
    } else {
      const p = small ? 5 + Math.floor(Math.random() * 16) : 30 + Math.floor(Math.random() * 31); // surprise 5-20, box 30-60
      state.points += p;
      prize = { rarity: "common", name: `${p} Stars`, art: starArt(p) };
    }
    addLog("🎁", src, `${RARITY[prize.rarity].label}: ${prize.name}`);
    showLoot(Object.assign({ src }, prize));
  }

  // ---------- Mood check-in ----------
  const MOODS = [["😞", 1], ["😕", 2], ["😐", 3], ["🙂", 4], ["😄", 5]];
  function setMood(v) {
    const r = dayRec(), first = !r.mood;
    r.mood = v;
    if (first) addXP(5);
    say(v <= 2 ? "Sending you a big hug 💕 Maybe text a friend or get some fresh air?"
      : v === 3 ? "Thanks for telling me. Small steps today! 🌱" : "Yay! Let's keep that energy going! ✨", 5000);
    addLog(MOODS[v - 1][0], "Mood check-in", "");
    sfx("claim");
    save(); render();
    maybeCare(v);
  }

  // ---------- Timers ----------
  const TIMERS = {
    study:  { mins: 25, label: "Focus session",      start: "⏱️ 25-min focus timer",        line: "Focus mode! Let's study together 📚" },
    health: { mins: 15, label: "Workout",            start: "⏱️ 15-min workout timer",      line: "Let's get moving! 💪" },
    social: { mins: 30, label: "Phone-free hangout", start: "⏱️ 30-min phone-free hangout", line: "Go enjoy your people! 💕" },
  };
  const TIMER_AMT = 18;
  function startTimer(cat) {
    if (state.timer) return;
    const t = TIMERS[cat];
    state.timer = { cat, endsAt: Date.now() + (t.mins * MIN) / SPEED, mins: t.mins };
    addLog("⏱️", `Started ${t.label}`, `${t.mins} min`);
    save();
    closeSheet(); showView("home");
    say(t.line, 4000);
    render();
  }
  function cancelTimer() {
    if (!state.timer) return;
    addLog("⏹️", `Stopped ${TIMERS[state.timer.cat].label}`, "");
    state.timer = null;
    toast("Timer stopped. No token this time.");
    save(); render();
  }
  function checkTimer() {
    if (!state || !state.timer || Date.now() < state.timer.endsAt) return;
    const { cat, coop } = state.timer, t = TIMERS[cat];
    state.timer = null;
    dayRec().timers++;
    if (state.tokens.length < 12) state.tokens.push({ cat, amt: TIMER_AMT, label: t.label + " ✓" });
    else state.points += TIMER_AMT;
    state.stats.earned++;
    registerAction(cat, "timer-" + cat);
    addLog("✅", `${t.label} complete`, `+${TIMER_AMT} token`);
    toast(`✅ ${t.label} complete! +${TIMER_AMT} ${CATS[cat].label} token`);
    notify(`✅ ${t.label} complete!`, `${state.name} earned a +${TIMER_AMT} token. Come feed them!`);
    sfx("level"); burst(["✅", "⭐", "✨"]);
    save(); render();
    if (coop) coopFinish(coop);
  }
  function updateTimerUI() {
    const pill = $("timerPill"), btn = $("timerBtn");
    const cat = $("sheet").dataset.cat;
    if (state && state.timer) {
      const left = Math.max(0, state.timer.endsAt - Date.now()) * SPEED;
      const m = Math.floor(left / MIN), sec = Math.floor((left % MIN) / 1000);
      pill.hidden = false;
      $("timerText").textContent = `⏱️ ${m}:${pad2(sec)} ${TIMERS[state.timer.cat].label}`;
      btn.textContent = `⏱️ ${TIMERS[state.timer.cat].label} running: ${m}:${pad2(sec)} left`;
      btn.disabled = true;
    } else {
      pill.hidden = true;
      btn.textContent = `${TIMERS[cat].start} (+${TIMER_AMT})`;
      btn.disabled = !state || !state.alive;
    }
  }

  // ---------- Burnout recovery ----------
  function recoverCost() { return Math.floor((state.points || 0) * 0.25); }
  function recover() {
    const cost = recoverCost();
    state.points -= cost;
    state.alive = true;
    state.diedAt = null;
    state.meters = { study: 40, social: 40, health: 40 };
    state.vitality = 60;
    state.lastTick = Date.now();
    state.streak = 0;
    state.lastProcessed = addDays(dateKey(), -1);
    addLog("🏥", "Recovered at the health center", cost ? `-${cost} ⭐` : "");
    save();
    say("I'm back! Let's take better care of all three this time 💪", 5000);
    render();
  }

  // ---------- Personality ----------
  function patternLines() {
    const sched = state.schedule ? scheduleLines() : [];
    if (sched.length) return sched;
    const out = [], now = Date.now();
    const st = streakNow();
    if (st >= 2) out.push(`${st}-day streak! Let's keep it going 🔥`);
    if (giftReady()) out.push("There's a gift waiting in Today! 🎁");
    if (claimable()) out.push("A quest is ready to claim! 🎯");
    if (!dayRec().mood) out.push("How are you feeling today? Check in with me 💭");
    if (state.timer) out.push("We've got this! Stay focused 💪");
    const td = dayRec();
    if (td.study >= 7 && td.study >= (td.social + td.health) * 2) out.push("That's a LOT of work today… maybe take a break? ☕");
    if (td.study >= 4 && !td.health) out.push("Let's eat something and drink some water too 🍎");
    if (td.social >= 5 && !td.study) out.push("Fun day! Maybe one study block later? 📚");
    for (const c in CATS) {
      const last = state.lastCat[c];
      if (!last) continue;
      const d = Math.floor((now - last) / (24 * HOUR));
      if (d >= 2) out.push(`We haven't done anything ${CATS[c].label.toLowerCase()} in ${d} days…`);
    }
    const lvl = levelInfo().lvl;
    if (lvl >= 3) out.push(`Level ${lvl} and counting! Thanks for looking after me 💕`);
    return out;
  }

  // ---------- Sound & haptics ----------
  let actx = null;
  function sfx(kind) {
    if (!state || !state.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const seq = { feed: [523, 659], earn: [659, 784], buy: [784, 988, 1175], level: [523, 659, 784, 1047],
                    claim: [659, 880], error: [220, 185], streak: [587, 740, 880],
                    boop: [880, 1175], woof: [294, 247], tweet: [1568, 1865, 1568], meow: [784, 659], splash: [523, 880, 1319],
                    squeak: [1319, 1568], hoot: [392, 330], roar: [196, 147],
                    coin: [1568, 2093], ring: [784, 988, 1175, 1568], combo: [523, 659, 784, 1047, 1319],
                    fanfare: [523, 659, 784, 1047, 784, 1047, 1319, 1568], perfect: [523, 659, 784, 1047, 1319, 1568, 2093] }[kind] || [600];
      seq.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * 0.09;
        o.type = document.body.classList.contains("retro") || kind === "error" || kind === "roar" ? "square" : kind === "woof" || kind === "hoot" ? "sine" : "triangle";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(kind === "coin" ? 0.035 : kind === "error" || document.body.classList.contains("retro") ? 0.05 : 0.11, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
        o.connect(g).connect(actx.destination);
        o.start(t0); o.stop(t0 + 0.2);
      });
    } catch {}
    try { if (navigator.vibrate) navigator.vibrate(kind === "level" ? [20, 40, 20] : 12); } catch {}
  }

  // ---------- Install & reminders ----------
  let deferredInstall = null;
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; if (state) render(); });
  addEventListener("appinstalled", () => { deferredInstall = null; toast("📲 Installed! Find Tomodachi on your home screen."); });

  function notify(title, body) {
    if (!state || !state.remind || !("Notification" in window) || Notification.permission !== "granted") return;
    const opts = { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "tomodachi" };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((r) => r.showNotification(title, opts)).catch(() => {});
    } else {
      try { new Notification(title, opts); } catch {}
    }
  }
  function maybeRemind() {
    if (!state || !state.alive || !state.remind || !document.hidden || isNight(Date.now())) return;
    const low = Object.keys(CATS).filter((c) => state.meters[c] < 30);
    if (!low.length || Date.now() - (state.lastRemind || 0) < 3 * HOUR) return;
    state.lastRemind = Date.now();
    const c = low[0];
    notify(`${state.name} needs you! ${CATS[c].icon}`, `${CATS[c].label} is getting low. Do something real and log it 💕`);
  }
  async function toggleReminders() {
    if (state.remind) { await pushOff(); state.remind = false; save(); render(); return; }
    if (!("Notification" in window)) { toast("This browser doesn't support notifications."); return; }
    const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (perm !== "granted") { toast("Notifications are blocked. You can allow them in your browser settings."); return; }
    state.remind = true;
    if (!state.pushId) state.pushId = newMemberId();
    save(); render();
    if (pushSupported()) { pushSync(true); toast("🔔 Reminders on! I'll nudge you even when the app is closed."); }
    else toast("🔔 Reminders on! I'll nudge you when a need gets low.");
  }

  // ---------- Cloud save ----------
  const API = "/api/save/";
  const SYNC_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function newCode() { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, (b) => SYNC_ALPHA[b % 32]).join(""); }
  const fmtCode = (c) => c.replace(/(.{4})(?=.)/g, "$1-");
  const cleanCode = (c) => (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const cloudAvailable = () => location.protocol.startsWith("http");
  let lastPush = 0, pushTimer = null, pushing = false;

  async function pushSave(force) {
    if (!state || !state.sync || !state.sync.code || !cloudAvailable()) return false;
    if (!state.sync.dirty) return true; // nothing new to upload
    const now = Date.now();
    if (!force && now - lastPush < 60000) {
      clearTimeout(pushTimer);
      pushTimer = setTimeout(() => pushSave(true), 60000 - (now - lastPush));
      return false;
    }
    if (pushing) return false;
    pushing = true; lastPush = now;
    try {
      const res = await fetch(API + state.sync.code, {
        method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify({ updatedAt: state.updatedAt || now, state }), keepalive: true,
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      state.sync.last = Date.now(); state.sync.error = null; state.sync.dirty = false;
      return true;
    } catch (e) {
      if (state.sync) state.sync.error = "Couldn't reach cloud save. Will retry.";
      return false;
    } finally {
      pushing = false;
      localSave();
      renderCloud();
    }
  }
  async function fetchSave(code) {
    const res = await fetch(API + code, { cache: "no-store" });
    if (res.status === 404) throw new Error("No save found for that code.");
    if (!res.ok) throw new Error("Cloud save isn't available right now.");
    const data = await res.json();
    if (!data || !data.state) throw new Error("That save looks broken.");
    return data;
  }
  async function enableCloud() {
    if (!cloudAvailable()) { toast("☁️ Cloud save works on the live website, not in this preview."); return; }
    state.sync = { code: newCode(), last: null, dirty: true };
    const ok = await pushSave(true);
    if (!ok) { state.sync = null; localSave(); render(); toast("☁️ Cloud save isn't available on this site yet."); return; }
    toast("☁️ Cloud save is on! Write down your code.");
    render();
  }
  function disableCloud() { state.sync = null; save(); render(); toast("Cloud save turned off on this device."); }
  async function loadFromCode(raw) {
    const code = cleanCode(raw);
    if (code.length !== 12) { toast("A save code has 12 letters and numbers."); return; }
    if (!cloudAvailable()) { toast("☁️ Cloud save works on the live website, not in this preview."); return; }
    try {
      const data = await fetchSave(code);
      state = normalize(data.state);
      state.sync = { code, last: Date.now() };
      localSave();
      drawnLookKey = "";
      tick(); render(); showView("home");
      toast(`☁️ Welcome back, ${state.name}!`);
    } catch (e) { toast("☁️ " + e.message); }
  }
  let pulledAt = 0;
  async function pullOnOpen() {
    if (!state || !state.sync || !state.sync.code || !cloudAvailable() || Date.now() - pulledAt < 30000) return;
    pulledAt = Date.now();
    try {
      const data = await fetchSave(state.sync.code);
      if ((data.updatedAt || 0) > (state.updatedAt || 0) + 2000) {
        const code = state.sync.code;
        state = normalize(data.state);
        state.sync = { code, last: Date.now() };
        localSave(); drawnLookKey = ""; tick(); render();
        toast("☁️ Loaded your newer save from another device.");
      }
    } catch {}
  }

  // ---------- Today / week / cloud rendering ----------
  function renderToday() {
    const r = dayRec();
    const st = streakNow();
    $("streakPill").textContent = `🔥 ${st} day${st === 1 ? "" : "s"}${state.freezes ? ` · 🧊${state.freezes}` : ""}`;

    // gift
    const ready = giftReady(), gd = ready ? giftNextDay() : state.gift.day;
    $("giftCard").innerHTML = `<div class="card-title">🎁 Daily gift <small>day ${gd} of 7</small></div>
      <div class="gift-days">${GIFT_REWARDS.map((g, i) => `<span class="${i + 1 < gd || (!ready && i + 1 === gd) ? "got" : ""} ${i + 1 === gd ? "cur" : ""}">${g === "box" ? "🎁" : g}</span>`).join("")}</div>
      ${ready ? `<button class="claim" id="giftBtn">Open today's gift</button>` : `<small class="muted">Come back tomorrow for day ${(gd % 7) + 1}! Don't break the chain.</small>`}`;

    // mood
    $("moodCard").innerHTML = `<div class="card-title">💭 How are you feeling?</div>
      <div class="moods">${MOODS.map(([e, v]) => `<button class="mood ${r.mood === v ? "sel" : ""}" data-mood="${v}" aria-label="Mood ${v} of 5">${e}</button>`).join("")}</div>`;

    // quests
    const qs = questsFor();
    const rows = qs.map((q) => {
      const pr = questProgress(q, r), done = pr >= q.n, got = r.claimed.includes(q.id);
      return questRow(q.id, q.text, pr, q.n, done, got, QUEST_REWARD);
    });
    const wp = weekProgress(), wgot = !!state.weekClaimed[weekStart()];
    rows.push(questRow("weekly", `Weekly: ${WEEK_TARGET} balanced days this week`, wp, WEEK_TARGET, wp >= WEEK_TARGET, wgot, WEEK_REWARD, true));
    $("questList").innerHTML = rows.join("");

    // quick log (most-used actions)
    const byUse = ACTIONS.slice().sort((a, b) => (state.actCounts[b.id] || 0) - (state.actCounts[a.id] || 0));
    const fav = (Object.keys(state.actCounts).length ? byUse : ["water", "study30", "text", "outside"].map((id) => ACTIONS.find((a) => a.id === id))).slice(0, 4);
    const now = Date.now();
    $("quickLog").innerHTML = fav.map((a) => {
      const until = state.cooldowns[a.id] || 0, full = (r.acts[a.id] || 0) >= a.max;
      return `<button class="chip ql" data-ql="${a.id}" ${until > now || full || !state.alive ? "disabled" : ""}>${CATS[a.cat].icon} ${a.label}${full ? " ✓" : until > now ? ` ⏳${fmtWait(until - now)}` : ""}</button>`;
    }).join("");

    // app card
    let install = "";
    if (!isStandalone()) {
      install = deferredInstall ? `<button class="chip" id="installBtn">📲 Install app</button>`
        : isIOS() ? `<small class="muted">📲 To install: tap Share, then “Add to Home Screen”.</small>` : "";
    }
    $("appCard").innerHTML = `<div class="card-title">📱 Stay on track</div>
      <div class="opts">${install}<button class="chip ${state.remind ? "sel" : ""}" id="remindBtn">🔔 Reminders: ${state.remind ? "On" : "Off"}</button></div>
      <small class="muted">${pushSupported() ? "Reminders arrive even when the app is closed: low needs, timers, classes and bedtime." : "Reminders appear while the app is open or in the background."}${isIOS() && !isStandalone() ? " On iPhone, install the app first." : ""}</small>`;

    $("todayDot").hidden = !(giftReady() || claimable() || !r.mood);
  }
  function questRow(id, text, pr, n, done, got, reward, weekly) {
    const pct = Math.round((pr / n) * 100);
    const btn = got ? `<span class="q-done">✓</span>`
      : done ? `<button class="claim small" data-claim="${id}">+${reward} ⭐</button>`
      : `<span class="q-rew">+${reward} ⭐</span>`;
    return `<div class="quest ${got ? "got" : ""} ${weekly ? "weekly" : ""}"><div class="q-text">${text}<div class="q-bar"><i style="width:${pct}%"></i></div></div><div class="q-side"><small>${pr}/${n}</small>${btn}</div></div>`;
  }

  function renderWeek() {
    const k0 = addDays(dateKey(), -6);
    let pts = 0, bal = 0, moods = "";
    const counts = { study: 0, social: 0, health: 0 };
    for (let i = 0; i < 7; i++) {
      const r = state.days[addDays(k0, i)];
      if (r) {
        pts += (r.study ? 1 : 0) + (r.social ? 1 : 0) + (r.health ? 1 : 0);
        if (balanced(r)) bal++;
        for (const c in counts) counts[c] += r[c];
      }
      moods += r && r.mood ? MOODS[r.mood - 1][0] : "·";
    }
    const gpa = (pts / 21) * 4;
    const letter = gpa >= 3.7 ? "A" : gpa >= 3.3 ? "A-" : gpa >= 3.0 ? "B+" : gpa >= 2.7 ? "B" : gpa >= 2.3 ? "B-" : gpa >= 2.0 ? "C+" : gpa >= 1.7 ? "C" : gpa >= 1.0 ? "D" : "F";
    $("weekList").innerHTML = [
      ["Balance GPA (last 7 days)", `${gpa.toFixed(2)} · ${letter}`],
      ["Balanced days", `${bal} / 7`],
      ["📚 / 💬 / 🍎 actions", `${counts.study} / ${counts.social} / ${counts.health}`],
      ["Mood", `<span class="mood-strip">${moods}</span>`],
    ].map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join("");
  }

  function renderCloud() {
    if (!state) return;
    const box = $("cloudBox");
    if (state.sync && state.sync.code) {
      const when = state.sync.last ? `Last saved ${fmtTime(state.sync.last)}` : "Not saved yet";
      box.innerHTML = `<div class="card-title">☁️ Cloud save is on</div>
        <div class="code">${fmtCode(state.sync.code)}</div>
        <small class="muted">Enter this code on another device to load ${esc(state.name)}. Keep it private: anyone with it can change your save.</small>
        <small class="muted">${state.sync.error ? "⚠️ " + esc(state.sync.error) : when}</small>
        <div class="opts"><button class="chip" id="copyCode">📋 Copy</button><button class="chip" id="syncNow">🔄 Save now</button><button class="chip" id="cloudOff">Turn off</button></div>`;
    } else {
      box.innerHTML = `<div class="card-title">☁️ Cloud save</div>
        <small class="muted">Keep ${esc(state.name)} safe and play on any device.</small>
        <div class="opts"><button class="chip" id="cloudOn">Turn on cloud save</button></div>
        <div class="code-row"><input id="codeInput2" placeholder="Load a code: XXXX-XXXX-XXXX" maxlength="16" autocomplete="off"><button class="chip" id="codeLoad2">Load</button></div>`;
    }
  }

  // ---------- Events for daily systems ----------
  $("view-today").addEventListener("click", (e) => {
    if (!state) return;
    const t = e.target;
    if (t.closest("#giftBtn")) claimGift();
    const mb = t.closest("[data-mood]"); if (mb) setMood(Number(mb.dataset.mood));
    const cb = t.closest("[data-claim]"); if (cb) claimQuest(cb.dataset.claim);
    const ql = t.closest("[data-ql]");
    if (ql) { const a = ACTIONS.find((x) => x.id === ql.dataset.ql); if (a) earn(a.cat, a.label, a.amt, a.id, a.cd); }
    if (t.closest("#installBtn") && deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.finally(() => { deferredInstall = null; render(); }); }
    if (t.closest("#remindBtn")) toggleReminders();
  });
  $("view-stats").addEventListener("click", (e) => {
    if (!state) return;
    const t = e.target;
    if (t.closest("#soundBtn")) { state.sound = !state.sound; save(); render(); sfx("claim"); }
    if (t.closest("#cloudOn")) enableCloud();
    if (t.closest("#cloudOff")) disableCloud();
    if (t.closest("#syncNow")) pushSave(true).then((ok) => toast(ok ? "☁️ Saved to the cloud" : "☁️ Couldn't reach cloud save"));
    if (t.closest("#copyCode")) { navigator.clipboard && navigator.clipboard.writeText(fmtCode(state.sync.code)).then(() => toast("📋 Code copied")); }
    if (t.closest("#codeLoad2")) loadFromCode($("codeInput2").value);
  });
  $("codeLoad").addEventListener("click", () => loadFromCode($("codeInput").value));
  $("timerBtn").addEventListener("click", () => { if (state && state.alive) startTimer($("sheet").dataset.cat); });
  $("timerCancel").addEventListener("click", cancelTimer);


  // ---------- Interactive pets ----------
  const PET_REACT = {
    cat:      { name: "Cat",         icon: "🐱", say: ["Mrrp? 😺", "Purrrr…", "*big stretch*"],          fx: ["💕", "💤"], sound: "meow" },
    goldfish: { name: "Goldfish",    icon: "🐠", say: ["Blub blub!", "*splash!*"],                       fx: ["🫧", "💦"], sound: "splash" },
    hamster:  { name: "Hamster",     icon: "🐹", say: ["Squeak!", "Wheee!"],                             fx: ["💨", "💛"], sound: "squeak" },
    bunny:    { name: "Bunny",       icon: "🐰", say: ["*binky!*", "*nose wiggle*"],                     fx: ["💕", "🥕"], sound: "boop" },
    puppy:    { name: "Puppy",       icon: "🐶", say: ["Woof! 🐶", "Bork bork!", "*happy wiggles*"],      fx: ["💕", "🦴"], sound: "woof" },
    snail:    { name: "Snail",       icon: "🐌", say: ["…hi… (slowly)", "*hides*"],                      fx: ["🐚", "✨"], sound: "boop" },
    parakeet: { name: "Parakeet",    icon: "🦜", say: ["Tweet tweet!", "Pretty bird!"],                  fx: ["🎵", "🪶"], sound: "tweet" },
    turtle:   { name: "Turtle",      icon: "🐢", say: ["*hides in shell*", "Slow and steady!"],          fx: ["💚", "✨"], sound: "boop" },
    owl:      { name: "Owl",         icon: "🦉", say: ["Hoo hoo!", "Whooo's there?"],                    fx: ["🌙", "✨"], sound: "hoot" },
    dragon:   { name: "Baby Dragon", icon: "🐉", say: ["Rawr! 🔥", "*tiny fire puff*"],                  fx: ["🔥", "✨"], sound: "roar" },
    phoenix:  { name: "Golden Phoenix", icon: "🔥", say: ["*golden sparkle*", "Caw! ✨"],               fx: ["✨", "🌟", "🔥"], sound: "tweet" },
  };
  const POKE_LINES = ["Hehe, that tickles! 😆", "Boop! 😄", "Hi hi! 👋", "You're the best! 💕", "Hey, I'm trying to look cool 😎", "*giggles*"];
  const PET_BONUS = 1; // +1 ⭐ the first time you play with each pet each day

  function popAt(evt, text, cls) {
    const stage = document.querySelector(".stage"), r = stage.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "pet-pop " + (cls || "");
    el.textContent = text;
    el.style.left = Math.min(r.width - 30, Math.max(30, evt.clientX - r.left)) + "px";
    el.style.top = Math.max(38, evt.clientY - r.top - 10) + "px"; // keep pops near the top fully visible
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
  function pokeClass(el, cls, ms) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); clearTimeout(el._pokeT); el._pokeT = setTimeout(() => el.classList.remove(cls), ms); }

  $("scene").addEventListener("click", (e) => {
    if (!state || !state.alive) return;
    const el = e.target.closest("[data-pet], [data-item]");
    if (!el) return;
    const id = el.dataset.pet || el.dataset.item;
    const R = PET_REACT[id];
    if (!R) return;
    pokeClass(el, "poked", 1300);
    popAt(e, pick(R.fx), "fx");
    sfx(R.sound);
    const r = dayRec();
    r.pets = r.pets || {};
    if (!r.pets[id]) {
      r.pets[id] = true;
      state.points += PET_BONUS;
      addLog(R.icon, `Played with the ${R.name.toLowerCase()}`, `+${PET_BONUS} ⭐`);
      toast(`${R.icon} The ${R.name.toLowerCase()} loved that! +${PET_BONUS} ⭐ (once a day per pet)`);
      save(); render();
    }
  });
  // a mouse or finger press shouldn't focus pets, trash or the trophy shelf (that drew a focus ring around them);
  // the click still goes through, and keyboard users can still Tab to them
  $("scene").addEventListener("mousedown", (e) => { if (e.target.closest("[tabindex]")) e.preventDefault(); });
  // tap the student
  $("petHolder").addEventListener("click", (e) => {
    if (!state || !state.alive || !e.target.closest(".bob")) return;
    if (Date.now() < actingUntil) return;
    pokeClass($("pet"), "poked-me", 800);
    say(state.timer ? "Shh, we're on a timer! ⏱️" : pick(POKE_LINES), 2500);
    popAt(e, pick(["💕", "✨", "😆"]), "fx");
    sfx("boop");
  });
  document.querySelectorAll('#scene [data-pet], #scene [data-item]').forEach((el) => {
    const R = PET_REACT[el.dataset.pet || el.dataset.item];
    if (!R) return;
    el.classList.add("pettable");
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `Play with the ${R.name.toLowerCase()}`);
    el.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      const b = el.getBoundingClientRect();
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 }));
    });
  });

  // ================= Learning & wellbeing =================
  // ---------- Icons (one consistent set instead of emoji in the UI chrome) ----------
  const ICONS = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    today: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="1.8" fill="currentColor"/>',
    stats: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
    journal: '<path d="M6 3h11a2 2 0 0 1 2 2v15H8a2 2 0 0 1-2-2z"/><path d="M6 18a2 2 0 0 1 2-2h11M10 7h5M10 10.5h5"/>',
    style: '<path d="M8 3l4 2.5L16 3l5 4-3 4-2-1.2V21H8V9.8L6 11 3 7z"/>',
    shop: '<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    learn: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6"/>',
    help: '<path d="M12 20s-7-4.4-8.6-8.6C2.2 8.4 4 5 7.4 5c2 0 3.4 1.2 4.6 2.8C13.2 6.2 14.6 5 16.6 5 20 5 21.8 8.4 20.6 11.4 19 15.6 12 20 12 20z"/><path d="M8.5 11.5h2l1-2 1.6 4 1-2h1.4"/>',
    study: '<path d="M2 5.5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v13.5c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6.5V20"/>',
    social: '<path d="M4 4.5h10a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-1V20l-3-2.5h-3"/>',
    health: '<path d="M12 7.5c-2-2-7-1.5-7 4.3S8.5 21 12 19.5c3.5 1.5 7-2 7-7.7S14 5.5 12 7.5z"/><path d="M12 7.5c0-2 1-3.5 3-4.2"/>',
    vitality: '<path d="M12 20s-7-4.4-8.6-8.6C2.2 8.4 4 5 7.4 5c2 0 3.4 1.2 4.6 2.8C13.2 6.2 14.6 5 16.6 5 20 5 21.8 8.4 20.6 11.4 19 15.6 12 20 12 20z"/>',
  };
  function ic(name, size = 20) {
    return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }
  document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = ic(el.dataset.icon, Number(el.dataset.size) || 20); });

  // ---------- Why it matters (one short, sourced tip per action) ----------
  const ACTION_TIPS = {
    class:    ["Going to class is one of the strongest predictors of college grades. Showing up beats catching up from slides later.", "Credé, Roch & Kieszczynka, Review of Educational Research (2010)"],
    study30:  ["Short, focused sessions spread over several days help you remember far more than one long cram session.", "Dunlosky et al., Psychological Science in the Public Interest (2013)"],
    assign:   ["Finishing work in small pieces keeps stress down, and seeing progress is one of the biggest boosts to motivation.", "Amabile & Kramer, The Progress Principle (2011)"],
    office:   ["Asking for help early is a study skill, not a weakness. Office hours and tutoring are built for exactly this.", ""],
    shift:    ["Working can build skills and pay the bills. Watch that long work weeks don't crowd out sleep and study time.", ""],
    plan:     ["Writing tomorrow's to-do list before bed helped people fall asleep faster in a sleep-lab study.", "Scullin et al., Journal of Experimental Psychology: General (2018)"],
    meal:     ["Strong social ties are linked to better health and a longer life. Sharing a meal is an easy way to build them.", "Holt-Lunstad, Smith & Layton, PLOS Medicine (2010)"],
    quality:  ["Some studies found that even a phone on the table made conversations feel less close (later studies were mixed). Putting phones away removes the distraction either way.", "Przybylski & Weinstein, Journal of Social and Personal Relationships (2013)"],
    family:   ["Staying in touch with family and home friends is a key source of support during the college transition.", ""],
    club:     ["Getting involved on campus builds a sense of belonging, which helps students stick with college.", "Astin, Journal of College Student Personnel (1984)"],
    text:     ["People underestimate how much others appreciate a quick check-in. A short message matters more than you think.", "Liu et al., Journal of Personality and Social Psychology (2023)"],
    help:     ["Helping others tends to lift your own mood and lower stress, too.", ""],
    sleep:    ["Young adults need about 7–9 hours. Sleep is when your brain locks in what you learned that day.", "National Sleep Foundation recommendations (Hirshkowitz et al., 2015)"],
    exercise: ["Adults are advised to get at least 150 minutes of moderate activity a week. Exercise also eases stress and anxiety.", "U.S. Physical Activity Guidelines, 2nd ed. (2018)"],
    food:     ["Regular, balanced meals keep your energy and focus steady. Skipping meals makes it harder to concentrate.", ""],
    water:    ["Even mild dehydration can leave you tired and less focused. Keep a water bottle with your books.", ""],
    outside:  ["Time outdoors and daylight are linked to lower stress, and morning light helps set your sleep rhythm.", ""],
    break:    ["Short breaks during long study sessions boost energy and reduce fatigue.", "Albulescu et al., PLOS ONE (2022)"],
    mind:     ["Mindfulness practice and expressive writing have both been shown to reduce stress for many people.", "American Psychological Association"],
    hobby:    ["Doing something just for fun helps you recover from stress and protects against burnout.", ""],
    logoff:   ["Mentally switching off after work is what lets rest actually restore you.", "Sonnentag & Fritz, Journal of Occupational Health Psychology (2007)"],
  };
  function tipHTML(id) {
    const t = ACTION_TIPS[id];
    if (!t) return "";
    return `💡 <b>Why it matters:</b> ${t[0]}${t[1] ? ` <small class="src">Source: ${t[1]}</small>` : ""}`;
  }
  function showSheetTip(id) {
    const el = $("sheetTip");
    if (!ACTION_TIPS[id]) { el.hidden = true; return; }
    el.innerHTML = tipHTML(id);
    el.hidden = false;
  }

  // ---------- Weekly focus goals ----------
  const GOALS = [
    { id: "sleep4",    act: "sleep",    n: 4, text: "Sleep 7–9 hours on 4 nights 😴" },
    { id: "exercise3", act: "exercise", n: 3, text: "Exercise 3 times 🏃" },
    { id: "break5",    act: "break",    n: 5, text: "Take 5 real breaks ☕" },
    { id: "logoff4",   act: "logoff",   n: 4, text: "Stop working on time 4 days 🌙" },
    { id: "plan4",     act: "plan",     n: 4, text: "Plan tomorrow 4 times 📝" },
    { id: "quality2",  act: "quality",  n: 2, text: "Phone-free time with people, twice 💬" },
    { id: "family2",   act: "family",   n: 2, text: "Call or visit family twice 📞" },
    { id: "outside5",  act: "outside",  n: 5, text: "Get outside 5 times 🌳" },
  ];
  const GOAL_REWARD = 60;
  function weekActCount(act) {
    const ws = weekStart();
    let n = 0;
    for (let i = 0; i < 7; i++) { const r = state.days[addDays(ws, i)]; if (r) n += r.acts[act] || 0; }
    return n;
  }

  // ---------- Year lessons ----------
  const LESSONS = [
    { id: "time", year: "Freshman", day: 0, title: "Time management basics", icon: "⏰",
      points: ["Block out your week: classes, study, work <b>and</b> rest all get a spot.",
               "Study in short sessions spread over days instead of cramming the night before.",
               "Break big assignments into small steps, each with its own mini-deadline.",
               "Protect your sleep. All-nighters hurt memory and focus the next day."],
      quiz: [["Which study plan helps you remember the most?", ["Several short sessions spread over a few days", "One long session the night before", "Rereading your notes once", "Only studying when you feel motivated"], 0],
             ["What's the best first step for a big paper?", ["Break it into small tasks with dates", "Wait until inspiration strikes", "Start the night before it's due", "Skip the outline to save time"], 0],
             ["An all-nighter before an exam usually…", ["Hurts memory and focus", "Improves recall", "Has no real effect", "Helps if you drink enough coffee"], 0]] },
    { id: "stress", year: "Sophomore", day: 7, title: "Stress & burnout", icon: "🔋",
      points: ["Some stress is normal and can even help you focus for a deadline.",
               "Burnout is different: ongoing exhaustion, feeling detached or cynical, and feeling like nothing you do works.",
               "Recovery needs real breaks, sleep, and things you enjoy, not just more effort.",
               "Counseling isn't only for emergencies. It's for everyday stress, too."],
      quiz: [["Which are signs of burnout?", ["Exhaustion, feeling detached, feeling ineffective", "Feeling excited about a new class", "Being busy for one week of finals", "Wanting a snack while studying"], 0],
             ["What helps most with recovering from burnout?", ["Real breaks, sleep and things you enjoy", "Working through every weekend", "More caffeine", "Ignoring it until it passes"], 0],
             ["Campus counseling is for…", ["Everyday stress as well as bigger struggles", "Emergencies only", "Only people with a diagnosis", "Only first-year students"], 0]] },
    { id: "people", year: "Junior", day: 14, title: "Healthy relationships", icon: "🤝",
      points: ["A few close, supportive connections matter more than a huge number of contacts.",
               "Boundaries are healthy. It's okay to say no to things that drain you.",
               "People appreciate check-ins more than we expect, so reach out first.",
               "Healthy relationships include respect, trust and honest communication."],
      quiz: [["What matters most for feeling supported?", ["A few close, supportive connections", "Having the most followers", "Never saying no to plans", "Being busy every night"], 0],
             ["Setting a boundary means…", ["Saying no to protect your time and energy", "Being rude to people", "Ending every friendship", "Never asking for help"], 0],
             ["When you text a friend just to check in, they usually…", ["Appreciate it more than you'd guess", "Find it annoying", "Don't notice", "Expect a favor"], 0]] },
    { id: "balance", year: "Senior", day: 21, title: "Balancing work, school & life", icon: "⚖️",
      points: ["Know your limits. Very long work weeks crowd out sleep and study.",
               "Set a stopping time each day so your brain can switch off.",
               "Schedule fun and friends like you'd schedule a class.",
               "Plan ahead for big transitions, and use your campus career center early."],
      quiz: [["Why set a daily stopping time?", ["So rest actually restores you", "To work faster", "Because breaks are lazy", "It makes no difference"], 0],
             ["The best way to make sure fun happens is to…", ["Put it on your schedule", "Wait until everything else is done", "Skip it until graduation", "Only do it on holidays"], 0],
             ["A sign your work hours are too high is…", ["You keep cutting sleep and study to fit shifts", "You get paid on time", "You like your coworkers", "Your shift starts in the afternoon"], 0]] },
  ];
  const LESSON_REWARD = 40;
  let openLesson = null, lessonAnswers = {}, lessonResult = null;

  // ---------- Weekly reflection ----------
  const REFLECT_REWARD = 25;
  function reflectOpen() { const d = new Date().getDay(); return d === 5 || d === 6 || d === 0; } // Fri–Sun
  function renderReflect() {
    const wk = weekStart(), done = state.reflections[wk];
    let html = `<div class="card-title">📝 Weekly reflection <small>+${REFLECT_REWARD} ⭐</small></div>`;
    if (done) html += `<small class="muted">✓ Saved for this week. Read it any time in your Journal.</small>`;
    else if (!reflectOpen()) html += `<small class="muted">Opens Friday. Take two minutes to look back on your week and plan the next one.</small>`;
    else html += `<label class="rq">What made your best day this week good?<textarea id="rf1" maxlength="280" rows="2"></textarea></label>
      <label class="rq">What got in the way of balance?<textarea id="rf2" maxlength="280" rows="2"></textarea></label>
      <label class="rq">One small thing to try next week:<textarea id="rf3" maxlength="280" rows="2"></textarea></label>
      <button class="claim" id="rfSave">Save reflection</button>`;
    // keep anything already typed if we re-render while the form is open
    const keep = ["rf1", "rf2", "rf3"].map((id) => $(id) ? $(id).value : null);
    $("reflectCard").innerHTML = html;
    ["rf1", "rf2", "rf3"].forEach((id, i) => { if (keep[i] && $(id)) $(id).value = keep[i]; });
  }
  function saveReflection() {
    const a = ["rf1", "rf2", "rf3"].map((id) => ($(id).value || "").trim());
    if (!a.some(Boolean)) { toast("Write at least one answer ✏️"); return; }
    state.reflections[weekStart()] = { best: a[0], hard: a[1], next: a[2], at: Date.now() };
    state.points += REFLECT_REWARD; addXP(20);
    addLog("📝", "Weekly reflection", `+${REFLECT_REWARD} ⭐`);
    toast(`📝 Reflection saved · +${REFLECT_REWARD} ⭐`); sfx("claim");
    say(a[2] ? `Next week: "${a[2].slice(0, 60)}". We've got this! 💪` : "Thanks for reflecting with me 💕", 5000);
    save(); render();
  }
  function renderReflectList() {
    const ks = Object.keys(state.reflections).sort().reverse();
    $("reflectList").innerHTML = ks.length ? ks.map((k) => {
      const r = state.reflections[k];
      return `<details class="refl"><summary>📝 Week of ${keyToDate(k).toLocaleDateString([], { month: "short", day: "numeric" })}</summary>
        ${r.best ? `<p><b>Best day:</b> ${esc(r.best)}</p>` : ""}${r.hard ? `<p><b>Got in the way:</b> ${esc(r.hard)}</p>` : ""}${r.next ? `<p><b>Try next:</b> ${esc(r.next)}</p>` : ""}</details>`;
    }).join("") : "";
  }

  // ---------- Weekly focus goal ----------
  function renderGoal() {
    const wk = weekStart(), g = state.goals[wk];
    let html = `<div class="card-title">🎯 This week's focus <small>+${GOAL_REWARD} ⭐</small></div>`;
    if (!g) {
      html += `<small class="muted">Pick one habit to work on this week:</small><div class="opts goal-opts">${GOALS.map((x) => `<button class="chip" data-goal="${x.id}">${x.text}</button>`).join("")}</div>`;
    } else {
      const x = GOALS.find((y) => y.id === g.id), pr = Math.min(x.n, weekActCount(x.act));
      html += `<div class="quest ${g.claimed ? "got" : ""}"><div class="q-text">${x.text}<div class="q-bar"><i style="width:${Math.round((pr / x.n) * 100)}%"></i></div></div>
        <div class="q-side"><small>${pr}/${x.n}</small>${g.claimed ? `<span class="q-done">✓</span>` : pr >= x.n ? `<button class="claim small" id="goalClaim">+${GOAL_REWARD} ⭐</button>` : ""}</div></div>
        ${pr === 0 && !g.claimed ? `<button class="link-btn" id="goalChange">Change focus</button>` : ""}`;
    }
    $("goalCard").innerHTML = html;
  }

  // ---------- Insights from your own data ----------
  function computeInsights() {
    const days = [];
    for (let i = 0; i < 28; i++) { const k = addDays(dateKey(), -i), r = state.days[k]; if (r && r.mood) days.push(r); }
    const out = [];
    if (days.length < 5) return { ready: false, have: days.length };
    const avg = (a) => a.reduce((s, r) => s + r.mood, 0) / a.length;
    const tests = [
      ["slept 7–9 hours", (r) => r.acts.sleep],
      ["exercised", (r) => r.acts.exercise],
      ["got outside", (r) => r.acts.outside],
      ["took a real break", (r) => r.acts.break],
      ["spent time with people (2+ social actions)", (r) => r.social >= 2],
      ["logged something in all three areas", (r) => balanced(r)],
    ];
    for (const [label, f] of tests) {
      const yes = days.filter(f), no = days.filter((r) => !f(r));
      if (yes.length < 2 || no.length < 2) continue;
      const a = avg(yes), b = avg(no);
      if (a - b >= 0.5) out.push(`😊 Your mood averages <b>${a.toFixed(1)}</b> on days you ${label}, vs <b>${b.toFixed(1)}</b> on days you don't.`);
    }
    const heavy = days.filter((r) => r.study >= 4 && r.study >= 2 * (r.social + r.health)), rest = days.filter((r) => !heavy.includes(r));
    if (heavy.length >= 2 && rest.length >= 2 && avg(rest) - avg(heavy) >= 0.5)
      out.push(`📚 Your mood is lower on work-heavy days (<b>${avg(heavy).toFixed(1)}</b> vs <b>${avg(rest).toFixed(1)}</b>). Breaks and people help.`);
    const studyDays = Object.values(state.days).filter((r) => r.study >= 3);
    if (studyDays.length >= 3) {
      const withBreak = studyDays.filter((r) => r.acts.break).length;
      out.push(`☕ You took a break on <b>${withBreak} of ${studyDays.length}</b> study-heavy days.`);
    }
    return { ready: true, list: out };
  }
  function renderInsights() {
    const res = computeInsights();
    $("insightBox").innerHTML = `<div class="card-title">🔍 Your patterns</div>` + (!res.ready
      ? `<small class="muted">Do the mood check-in on 5 days to unlock insights about what helps you (${res.have}/5).</small>`
      : res.list.length ? res.list.map((t) => `<p class="insight">${t}</p>`).join("") + `<small class="muted">Patterns, not proof. Still worth noticing!</small>`
      : `<small class="muted">No clear patterns yet. Keep checking in and logging; they'll show up.</small>`);
  }

  // ---------- 7-day chart ----------
  function renderChart() {
    const W = 236, H = 118, top = 10, base = 92, bw = 20, gap = (W - 7 * bw) / 8;
    const days = [];
    for (let i = 6; i >= 0; i--) { const k = addDays(dateKey(), -i); days.push([k, state.days[k]]); }
    const maxCount = Math.max(6, ...days.map(([, r]) => r ? r.study + r.social + r.health : 0));
    const sc = (base - top) / maxCount;
    let bars = "", line = "", dots = "", labels = "";
    days.forEach(([k, r], i) => {
      const x = gap + i * (bw + gap);
      let y = base;
      if (r) for (const [c, v] of [["health", r.health], ["social", r.social], ["study", r.study]]) {
        if (!v) continue;
        const h = v * sc; y -= h;
        bars += `<rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" style="fill:var(--${c})"/>`;
      }
      if (r && balanced(r)) bars += `<text x="${x + bw / 2}" y="${(y - 3).toFixed(1)}" font-size="9" text-anchor="middle">🔥</text>`;
      labels += `<text x="${x + bw / 2}" y="${base + 12}" font-size="9" text-anchor="middle" class="ch-l">${"SMTWTFS"[keyToDate(k).getDay()]}</text>`;
      if (r && r.mood) {
        const my = base - ((r.mood - 1) / 4) * (base - top);
        line += `${line ? "L" : "M"}${x + bw / 2} ${my.toFixed(1)} `;
        dots += `<circle cx="${x + bw / 2}" cy="${my.toFixed(1)}" r="3" class="ch-dot"/>`;
      }
    });
    $("weekChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Actions per day this week, with mood">
      <line x1="0" y1="${base}" x2="${W}" y2="${base}" class="ch-axis"/>${bars}${line ? `<path d="${line}" class="ch-line"/>` : ""}${dots}${labels}</svg>
      <div class="ch-key"><span><i style="background:var(--study)"></i>Study</span><span><i style="background:var(--social)"></i>Social</span><span><i style="background:var(--health)"></i>Health</span><span><i class="ln"></i>Mood</span></div>`;
  }

  // ---------- Wellbeing support ----------
  function maybeCare(v) {
    if (state.careShown === dateKey()) return;
    const recent = [];
    for (let i = 0; i < 7 && recent.length < 5; i++) { const r = state.days[addDays(dateKey(), -i)]; if (r && r.mood) recent.push(r.mood); }
    const lows = recent.filter((m) => m <= 2).length;
    if (v === 1 || lows >= 3) { state.careShown = dateKey(); save(); setTimeout(() => { $("care").hidden = false; }, 900); }
  }
  $("care").addEventListener("click", (e) => {
    if (e.target.closest("#careHelp")) { $("care").hidden = true; showView("help"); }
    if (e.target.closest("#careOk") || e.target === $("care")) $("care").hidden = true;
  });

  // ---------- Campus resources ----------
  const CAMPUS = [
    ["counseling", "🧠 Counseling center"], ["health", "🩺 Health center"], ["tutoring", "📖 Tutoring / learning center"],
    ["writing", "✍️ Writing center"], ["rec", "🏀 Rec center"], ["career", "💼 Career center"], ["involve", "🎉 Clubs & involvement"],
  ];
  let editingCampus = false;
  function linkFor(v) {
    v = (v || "").trim();
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) return v;
    if (/^[\d\s()+.-]{7,}$/.test(v)) return "tel:" + v.replace(/[^\d+]/g, "");
    if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(v)) return "https://" + v;
    return "";
  }
  function renderCampus() {
    $("campusList").innerHTML = editingCampus
      ? CAMPUS.map(([k, label]) => `<label class="camp-edit">${label}<input data-camp="${k}" value="${esc(state.campus[k] || "")}" placeholder="Website or phone" maxlength="200"></label>`).join("")
        + `<button class="claim small" id="saveCampus">Save</button>`
      : CAMPUS.map(([k, label]) => {
          const href = linkFor(state.campus[k]);
          return `<div class="camp-row"><span>${label}</span>${href ? `<a class="chip" href="${esc(href)}" target="_blank" rel="noopener">Open</a>` : `<small class="muted">Not set</small>`}</div>`;
        }).join("");
    $("editCampus").textContent = editingCampus ? "Cancel" : "Edit";
  }

  // ---------- Lessons ----------
  function yearIndex() { const d = gameDays(); return d >= 21 ? 3 : d >= 14 ? 2 : d >= 7 ? 1 : 0; }
  function renderLearn() {
    const yi = yearIndex();
    $("lessonList").innerHTML = LESSONS.map((L, i) => {
      const st = state.lessons[L.id];
      const locked = i > yi;
      return `<button class="lesson-row ${locked ? "locked" : ""}" data-lesson="${L.id}" ${locked ? "disabled" : ""}>
        <span class="l-ic">${locked ? "🔒" : L.icon}</span><span class="l-t"><b>${L.title}</b><small>${locked ? `Unlocks as a ${L.year}` : st && st.passed ? `✓ Passed (${st.best}/3)` : `${L.year} lesson · +${LESSON_REWARD} ⭐`}</small></span></button>`;
    }).join("");
    if (openLesson) {
      const L = LESSONS.find((x) => x.id === openLesson);
      $("lessonBox").innerHTML = `<div class="card lesson"><div class="card-title">${L.icon} ${L.title} <button class="link-btn" id="lessonClose">Close</button></div>
        <ul class="l-points">${L.points.map((p) => `<li>${p}</li>`).join("")}</ul>
        <div class="card-title">✅ Quick check</div>
        ${L.quiz.map(([q, opts, ans], qi) => `<div class="qz"><p>${qi + 1}. ${q}</p>${shuffleFor(L.id + qi, opts.map((o, oi) => [o, oi])).map(([o, oi]) => {
          const picked = lessonAnswers[qi] === oi, show = lessonResult !== null;
          const cls = show ? (oi === ans ? "right" : picked ? "wrong" : "") : picked ? "sel" : "";
          return `<button class="qopt ${cls}" data-q="${qi}" data-o="${oi}" ${show ? "disabled" : ""}>${o}</button>`;
        }).join("")}</div>`).join("")}
        ${lessonResult === null ? `<button class="claim" id="quizSubmit">Check answers</button>`
          : `<p class="q-res">${lessonResult}/3 correct ${lessonResult >= 2 ? "🎉" : "· Try again!"}</p><button class="chip" id="quizRetry">Try again</button>`}
      </div>`;
    } else $("lessonBox").innerHTML = "";
    $("habitLib").innerHTML = Object.entries(CATS).map(([c, info]) => `<details class="hab"><summary>${info.icon} ${info.label}</summary>
      ${ACTIONS.filter((a) => a.cat === c).map((a) => `<p><b>${a.label}.</b> ${ACTION_TIPS[a.id][0]}${ACTION_TIPS[a.id][1] ? ` <small class="src">${ACTION_TIPS[a.id][1]}</small>` : ""}</p>`).join("")}</details>`).join("");
  }
  function shuffleFor(seed, arr) { const r = seeded("q" + seed); return arr.map((x) => [x, r()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); }
  function submitQuiz() {
    const L = LESSONS.find((x) => x.id === openLesson);
    if (Object.keys(lessonAnswers).length < L.quiz.length) { toast("Answer all 3 questions first ✏️"); return; }
    lessonResult = L.quiz.filter(([, , ans], qi) => lessonAnswers[qi] === ans).length;
    const prev = state.lessons[L.id] || { passed: false, best: 0 };
    const firstPass = lessonResult >= 2 && !prev.passed;
    state.lessons[L.id] = { passed: prev.passed || lessonResult >= 2, best: Math.max(prev.best, lessonResult) };
    if (firstPass) {
      state.points += LESSON_REWARD; addXP(30);
      addLog("🎓", `Lesson passed: ${L.title}`, `+${LESSON_REWARD} ⭐`);
      toast(`🎓 Lesson passed! +${LESSON_REWARD} ⭐`); sfx("level"); burst(["🎓", "⭐", "✨"]);
    } else sfx(lessonResult >= 2 ? "claim" : "error");
    save(); render();
  }

  // ---------- Class challenge ----------
  const GAPI = "/api/group";
  let groupData = null, groupPushAt = 0, groupFetchAt = 0;
  function weekTotals() {
    const ws = weekStart();
    let bal = 0, acts = 0;
    for (let i = 0; i < 7; i++) { const r = state.days[addDays(ws, i)]; if (r) { if (balanced(r)) bal++; acts += r.study + r.social + r.health; } }
    return { balanced: bal, actions: acts };
  }
  async function groupPush(force) {
    if (!state || !state.group || !cloudAvailable()) return;
    if (!force && Date.now() - groupPushAt < 120000) return;
    groupPushAt = Date.now();
    try {
      await fetch(`${GAPI}/${state.group.code}/member/${state.group.mid}`, { method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify({ week: weekStart(), ...weekTotals() }), keepalive: true });
    } catch {}
  }
  async function groupFetch(force) {
    if (!state || !state.group || !cloudAvailable()) return;
    if (!force && Date.now() - groupFetchAt < 60000) return;
    groupFetchAt = Date.now();
    try {
      const res = await fetch(`${GAPI}/${state.group.code}?week=${weekStart()}`, { cache: "no-store" });
      if (res.ok) { groupData = await res.json(); renderGroup(); }
    } catch {}
  }
  function newMemberId() { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join(""); }
  async function joinGroup(raw) {
    const code = (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 6) { toast("A class code has 6 letters and numbers."); return; }
    if (!cloudAvailable()) { toast("Class challenges work on the live website, not in this preview."); return; }
    try {
      const res = await fetch(`${GAPI}/${code}?week=${weekStart()}`, { cache: "no-store" });
      if (!res.ok) { toast(res.status === 404 ? "No class with that code." : "Couldn't reach the class challenge."); return; }
      groupData = await res.json();
      state.group = { code, mid: newMemberId() };
      save(); await groupPush(true); await groupFetch(true);
      toast(`👥 Joined “${groupData.name}”!`); render();
    } catch { toast("Couldn't reach the class challenge."); }
  }
  async function createGroup() {
    if (!cloudAvailable()) { toast("Class challenges work on the live website, not in this preview."); return; }
    const name = $("gName").value.trim(), goal = Number($("gGoal").value) || 50;
    try {
      const res = await fetch(GAPI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, goal }) });
      if (!res.ok) throw 0;
      const g = await res.json();
      state.group = { code: g.code, mid: newMemberId(), owner: true };
      save(); await groupPush(true); await groupFetch(true);
      toast(`👥 Class created! Share code ${g.code}`); render();
    } catch { toast("Couldn't create the class challenge."); }
  }
  async function leaveGroup() {
    if (!state.group) return;
    try { await fetch(`${GAPI}/${state.group.code}/member/${state.group.mid}`, { method: "DELETE" }); } catch {}
    state.group = null; groupData = null; save(); render(); toast("You left the class challenge.");
  }
  function renderGroup() {
    if (!state) return;
    const box = $("groupCard");
    if (state.group) {
      const g = groupData;
      const pct = g ? Math.min(100, Math.round((g.balanced / g.goal) * 100)) : 0;
      box.innerHTML = `<div class="card-title">👥 Class challenge <small>code ${state.group.code}</small></div>
        ${g ? `<p class="g-name">${esc(g.name)}</p>
          <div class="q-bar big"><i style="width:${pct}%"></i></div>
          <small class="muted"><b>${g.balanced} / ${g.goal}</b> balanced days this week · ${g.actions} actions · ${g.members} of ${g.joined} students active</small>`
          : `<small class="muted">Loading class totals…</small>`}
        ${g ? groupHistoryHTML(g) : ""}
        <small class="muted">Only weekly totals are shared. Nobody sees your name, mood or journal.</small>
        <div class="opts"><button class="chip" id="gRefresh">🔄 Refresh</button>${g && g.history ? `<button class="chip" id="gCsv">⬇️ Trends CSV</button>` : ""}<button class="chip" id="gLeave">Leave</button></div>`;
    } else {
      box.innerHTML = `<div class="card-title">👥 Class challenge</div>
        <small class="muted">Join your class or advisor's weekly balance challenge. Only totals are shared: never your name, mood or journal.</small>
        <div class="code-row"><input id="gCode" placeholder="Class code" maxlength="8" autocomplete="off"><button class="chip" id="gJoin">Join</button></div>
        <details class="g-create"><summary>Instructor? Create a challenge</summary>
          <div class="code-row"><input id="gName" placeholder="Class name" maxlength="40"></div>
          <label class="muted g-goal">Weekly class goal (balanced days) <input id="gGoal" type="number" min="1" max="5000" value="50"></label>
          <button class="chip" id="gCreate">Create</button></details>`;
    }
  }

  // ---------- Privacy ----------
  let deleteArmed = 0;
  function renderPrivacy() {
    $("privacyCard").innerHTML = `<div class="card-title">🔒 Your data</div>
      <small class="muted">Your student, moods and journal are saved in this browser only.${state.sync ? " Cloud save is on, so a copy is also stored under your save code." : ""}${state.group ? " Your class challenge only receives weekly totals." : ""} Nothing is sold or shown to anyone else.</small>
      <div class="opts"><button class="chip" id="exportBtn">⬇️ Export my data</button><button class="chip danger" id="wipeBtn">🗑️ Delete everything</button></div>`;
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tomodachi-${(state.name || "student").replace(/[^\w-]+/g, "_")}-${dateKey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("⬇️ Exported your data");
  }
  async function wipeAll() {
    if (Date.now() > deleteArmed) { deleteArmed = Date.now() + 4000; toast("Tap “Delete everything” again to erase all your data."); return; }
    if (state.sync && state.sync.code && cloudAvailable()) { try { await fetch(API + state.sync.code, { method: "DELETE" }); } catch {} }
    if (state.group && cloudAvailable()) { try { await fetch(`${GAPI}/${state.group.code}/member/${state.group.mid}`, { method: "DELETE" }); } catch {} }
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    state = null; render(); toast("🗑️ All your data was deleted.");
  }

  // ---------- Settings ----------
  const SETTINGS = [["dark", "🌙 Dark mode"], ["big", "🔠 Larger text"], ["cb", "🎨 Color-blind-safe colors"], ["calm", "🧘 Reduce motion"], ["lite", "⚡ Lite mode"]];
  // Lite mode turns off heavy effects. It switches on by itself on slow devices unless set.
  const SLOW_DEVICE = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)
    || !!(navigator.connection && navigator.connection.saveData);
  function liteOn() { const v = state && state.settings ? state.settings.lite : undefined; return v === undefined ? SLOW_DEVICE : !!v; }
  function applySettings() {
    const s = (state && state.settings) || {};
    document.body.classList.toggle("theme-dark", !!s.dark);
    document.documentElement.classList.toggle("text-lg", !!s.big);
    document.body.classList.toggle("cb-safe", !!s.cb);
    document.body.classList.toggle("reduce-motion", !!s.calm);
    document.body.classList.toggle("lite", liteOn());
  }
  function renderSettings() {
    $("settingsOpts").innerHTML = SETTINGS.map(([k, label]) => { const on = k === "lite" ? liteOn() : !!state.settings[k];
      return `<button class="chip ${on ? "sel" : ""}" data-set="${k}" aria-pressed="${on}">${label}${on ? " ✓" : ""}${k === "lite" && state.settings.lite === undefined ? " (auto)" : ""}</button>`; }).join("")
      + `<button class="chip" id="soundBtn">${state.sound ? "🔊" : "🔇"} Sound: ${state.sound ? "On" : "Off"}</button>`
      + `<button class="chip ${isRetro() ? "sel" : ""}" id="retroChip">🕹️ 8-bit mode${isRetro() ? " ✓" : ""}</button>`;
  }

  // ---------- Home upgrades by level ----------
  function homeTier(lvl = levelInfo().lvl) { return lvl >= 10 ? "house" : lvl >= 5 ? "apartment" : "dorm"; }
  const HOME_NAMES = { dorm: "Dorm room", apartment: "Apartment", house: "Your own place" };

  // ================= My week (personal schedule) =================
  const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let editingSched = false;
  function schedItemsOn(dow) {
    const sc = state.schedule || {};
    const out = [];
    (sc.classes || []).forEach((c) => { if (c.d.includes(dow) && c.t) out.push({ kind: "class", name: c.name || "Class", t: c.t }); });
    (sc.shifts || []).forEach((c) => { if (c.d.includes(dow) && c.t) out.push({ kind: "shift", name: c.name || "Work shift", t: c.t }); });
    return out.sort((a, b) => a.t.localeCompare(b.t));
  }
  function atTime(t, base = new Date()) { const [h, m] = t.split(":").map(Number); const d = new Date(base); d.setHours(h, m, 0, 0); return d; }
  function fmtClock(t) { return atTime(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  function scheduleLines() {
    const out = [], now = new Date(), items = schedItemsOn(now.getDay());
    for (const it of items) {
      const mins = (atTime(it.t) - now) / MIN;
      if (mins > 0 && mins <= 60) out.push(it.kind === "class" ? `${it.name} at ${fmtClock(it.t)}. Grab your bag! 🎒` : `Shift at ${fmtClock(it.t)}. Plan a real break after ☕`);
      if (it.kind === "class" && mins < -60 && mins > -300 && !(dayRec().acts.class)) out.push(`Did you make it to ${it.name}? Log it! 📚`);
    }
    const bed = state.schedule && state.schedule.bed;
    if (bed) {
      let mins = (atTime(bed) - now) / MIN;
      if (mins < -720) mins += 1440;
      if (mins > 0 && mins <= 45) out.push("Bedtime soon 🌙 Stop working, plan tomorrow, wind down.");
    }
    return out;
  }
  function renderSchedule() {
    const sc = state.schedule || {};
    if (editingSched) {
      const row = (kind, c, i) => `<div class="sch-row" data-kind="${kind}" data-i="${i}">
          <input class="sch-name" value="${esc(c.name || "")}" placeholder="${kind === "class" ? "Class name" : "Job"}" maxlength="24" aria-label="${kind} name">
          <input class="sch-time" type="time" value="${c.t || ""}" aria-label="${kind} time">
          <div class="sch-days">${DAY_LETTERS.map((L, d) => `<button class="day ${c.d.includes(d) ? "on" : ""}" data-day="${d}" aria-label="${DAY_NAMES[d]}" aria-pressed="${c.d.includes(d)}">${L}</button>`).join("")}</div>
          <button class="link-btn sch-del" aria-label="Remove">✕</button></div>`;
      $("schedCard").innerHTML = `<div class="card-title">🗓️ My week <button class="link-btn" id="schedDone">Save</button></div>
        <label class="rq">Usual bedtime <input id="schBed" type="time" value="${sc.bed || ""}"></label>
        <div class="card-title sub-title">📚 Classes</div>${(sc.classes || []).map((c, i) => row("class", c, i)).join("")}
        <button class="chip" id="addClass">+ Add class</button>
        <div class="card-title sub-title">💼 Work shifts</div>${(sc.shifts || []).map((c, i) => row("shift", c, i)).join("")}
        <button class="chip" id="addShift">+ Add shift</button>`;
      return;
    }
    const today = schedItemsOn(new Date().getDay());
    const has = (sc.classes || []).length || (sc.shifts || []).length || sc.bed;
    $("schedCard").innerHTML = `<div class="card-title">🗓️ My week <button class="link-btn" id="schedEdit">${has ? "Edit" : "Set up"}</button></div>`
      + (has ? (today.length ? today.map((it) => `<div class="sch-today"><b>${fmtClock(it.t)}</b> ${it.kind === "class" ? "📚" : "💼"} ${esc(it.name)}</div>`).join("") : `<small class="muted">Nothing scheduled today.</small>`)
        + (sc.bed ? `<small class="muted">🌙 Bedtime ${fmtClock(sc.bed)}</small>` : "")
      : `<small class="muted">Add your classes, work shifts and bedtime. Your student will remind you, plan breaks around them, and nudge you to wind down.</small>`);
  }
  function readSchedForm() {
    const sc = { bed: $("schBed").value || "", classes: [], shifts: [] };
    document.querySelectorAll(".sch-row").forEach((r) => {
      const item = { name: r.querySelector(".sch-name").value.trim(), t: r.querySelector(".sch-time").value,
        d: [...r.querySelectorAll(".day.on")].map((b) => Number(b.dataset.day)) };
      (r.dataset.kind === "class" ? sc.classes : sc.shifts).push(item);
    });
    return sc;
  }
  function scheduleQuest() {
    const n = schedItemsOn(new Date().getDay()).filter((x) => x.kind === "class").length;
    return n ? { id: "q-sched", k: "act", act: "class", n, text: `Go to your ${n} class${n > 1 ? "es" : ""} today 🎒` } : null;
  }

  // ================= Campus events =================
  // Checked in order: the first matching date range wins. [startMonth, startDay, endMonth, endDay]
  const EVENTS = [
    { id: "finals", name: "Finals Week", icon: "📚", color: "#7d6bd6", banner: "FINALS WEEK · YOU GOT THIS", ranges: [[12, 7, 12, 20], [5, 1, 5, 15]],
      text: "Big exams, big stress. Study in focused blocks and protect your breaks and sleep.", acts: ["break"], n: 4, quest: "Take 4 real breaks this week" },
    { id: "winterbreak", name: "Winter Break", icon: "❄️", color: "#5aa9e6", banner: "WINTER BREAK · RECHARGE", ranges: [[12, 21, 12, 31], [1, 1, 1, 9]],
      text: "No classes! Rest for real: family, hobbies and sleep.", acts: ["family", "hobby", "sleep"], n: 4, quest: "See family, do a hobby or sleep well 4 times" },
    { id: "welcome", name: "Welcome Week", icon: "🎉", color: "#f06aa0", banner: "WELCOME WEEK", ranges: [[8, 20, 9, 3], [1, 10, 1, 20]],
      text: "New term, new people. Try a club or campus event.", acts: ["club"], n: 1, quest: "Go to a club or campus event" },
    { id: "summer", name: "Summer Mode", icon: "☀️", color: "#f3a43b", banner: "SUMMER · INTERNSHIP MODE", ranges: [[5, 16, 8, 19]],
      text: "Internship or summer job season. Show up, plan your week, and still get outside.", acts: ["shift", "plan", "outside"], n: 5, quest: "Work, plan or get outside 5 times" },
    { id: "midterms", name: "Midterms", icon: "📝", color: "#4f8ff7", banner: "MIDTERMS · STEADY WINS", ranges: [[10, 15, 10, 28], [2, 23, 3, 7]],
      text: "Midterm season. Short focus blocks and office hours beat all-nighters.", acts: ["study30", "office"], n: 4, quest: "Do 4 focus blocks or office hours" },
    { id: "springbreak", name: "Spring Break", icon: "🌴", color: "#2fbfa8", banner: "SPRING BREAK", ranges: [[3, 14, 3, 28]],
      text: "Recharge before the final stretch: get outside, do a hobby, see people.", acts: ["outside", "hobby", "quality"], n: 4, quest: "Recharge 4 ways this week" },
    { id: "homecoming", name: "Homecoming", icon: "🏈", color: "#f3a43b", banner: "HOMECOMING WEEK", ranges: [[10, 1, 10, 14]],
      text: "Show some school spirit with friends.", acts: ["club", "meal", "quality"], n: 3, quest: "Do 3 things with people this week" },
    { id: "thankful", name: "Thankful Week", icon: "🦃", color: "#d9822b", banner: "THANKFUL WEEK", ranges: [[11, 22, 11, 30]],
      text: "Break time. Reach out to the people you're grateful for.", acts: ["family", "text", "help"], n: 3, quest: "Call family, text a friend or help someone 3 times" },
    { id: "wellness", name: "Wellness Week", icon: "🌿", color: "#3fb67a", banner: "WELLNESS WEEK", ranges: [[11, 1, 11, 7], [4, 1, 4, 7]],
      text: "Small habits, big difference.", acts: ["mind", "exercise", "outside"], n: 4, quest: "Move, get outside or meditate 4 times" },
  ];

  const WEEKLY_THEMES = [
    { id: "sleep", name: "Sleep Week", icon: "😴", color: "#6c8cff", banner: "SLEEP WEEK", text: "Rested brains learn faster.", acts: ["sleep"], n: 4, quest: "Sleep 7–9 hours on 4 nights" },
    { id: "kind", name: "Kindness Week", icon: "💛", color: "#f3c24f", banner: "KINDNESS WEEK", text: "A little kindness goes a long way.", acts: ["help", "text"], n: 3, quest: "Help someone or check in on a friend 3 times" },
    { id: "move", name: "Move Week", icon: "🏃", color: "#3fb67a", banner: "MOVE WEEK", text: "Get your body moving, any way you like.", acts: ["exercise", "outside"], n: 3, quest: "Exercise or get outside 3 times" },
    { id: "focus", name: "Focus Week", icon: "🎯", color: "#4f8ff7", banner: "FOCUS WEEK", text: "Fewer distractions, deeper work, real breaks.", acts: ["study30"], n: 4, quest: "Do 4 focused study blocks" },
  ];
  const EVENT_REWARD = 50;
  function currentEvent(d = new Date()) {
    const md = (m, day) => m * 100 + day, today = md(d.getMonth() + 1, d.getDate());
    for (const e of EVENTS) for (const [m1, d1, m2, d2] of e.ranges) if (today >= md(m1, d1) && today <= md(m2, d2)) return e;
    const wk = Math.floor((keyToDate(weekStart()) - new Date(2026, 0, 5)) / (7 * 24 * HOUR));
    return WEEKLY_THEMES[((wk % WEEKLY_THEMES.length) + WEEKLY_THEMES.length) % WEEKLY_THEMES.length];
  }
  function eventProgress(e) { return Math.min(e.n, e.acts.reduce((s, a) => s + weekActCount(a), 0)); }
  function renderEvent() {
    const e = currentEvent(), key = e.id + "@" + weekStart(), got = state.eventsClaimed[key], pr = eventProgress(e);
    $("eventCard").style.setProperty("--ev", e.color);
    $("eventCard").innerHTML = `<div class="card-title">${e.icon} ${e.name} <small>this week</small></div><small class="muted">${e.text}</small>
      ${questRow("event", e.quest, pr, e.n, pr >= e.n, !!got, EVENT_REWARD)}`;
    $("eventBannerText").textContent = e.banner;
    $("eventBanner").style.setProperty("--ev", e.color);
  }
  function claimEvent() {
    const e = currentEvent(), key = e.id + "@" + weekStart();
    if (state.eventsClaimed[key] || eventProgress(e) < e.n) return;
    state.eventsClaimed[key] = true;
    state.points += EVENT_REWARD; addXP(40);
    addLog(e.icon, `${e.name} challenge complete`, `+${EVENT_REWARD} ⭐`);
    toast(`${e.icon} ${e.name} challenge complete! +${EVENT_REWARD} ⭐`); sfx("level"); burst([e.icon, "⭐", "✨"]);
    save(); render();
  }

  // ================= Graduation & yearbook =================
  function yearbookStats() {
    const days = Object.values(state.days);
    const balancedDays = days.filter(balanced).length;
    const moods = days.filter((r) => r.mood).map((r) => r.mood);
    const avgMood = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 0;
    const top = Object.entries(state.actCounts).filter(([id]) => ACTION_BY_ID[id]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => ACTION_BY_ID[id].label);
    const pets = SHOP.filter((x) => x.cat === "pet" && x.price > 0 && state.owned[x.id]).length;
    const lessons = Object.values(state.lessons).filter((l) => l.passed).length;
    return { days: gameDays() + 1, best: state.bestStreak, balancedDays, avgMood, top, pets, lessons, level: levelInfo().lvl, fed: state.stats.fed };
  }
  function studentImageSVG(extraLook) {
    const look = Object.assign({}, DEFAULT_LOOK, state.look, extraLook || {});
    const css = `<style>.v{display:none}.eyes-happy,.mouth-smile,.gradcap{display:inline}.prop{opacity:0}</style>`;
    return petSVG(look, 'xmlns="http://www.w3.org/2000/svg" width="480" height="560"').replace(/(<svg[^>]*>)/, `$1${css}`);
  }
  function renderYearbook() {
    const y = yearbookStats(), moodFace = y.avgMood ? MOODS[Math.min(4, Math.max(0, Math.round(y.avgMood) - 1))][0] : "—";
    $("ybBody").innerHTML = `<div class="yb-photo">${petSVG(state.look, 'class="yb-pet grad" data-mood="happy"')}</div>
      <h2>${esc(state.name)}</h2><p class="yb-major">${esc(state.major)} · Class of ${new Date().getFullYear()}</p>
      <div class="yb-grid">
        <div><b>${y.days}</b><span>days of college</span></div><div><b>🔥 ${y.best}</b><span>best streak</span></div>
        <div><b>${y.balancedDays}</b><span>balanced days</span></div><div><b>${moodFace}</b><span>average mood</span></div>
        <div><b>Lv ${y.level}</b><span>level</span></div><div><b>${y.lessons}/4</b><span>lessons passed</span></div>
      </div>
      ${y.top.length ? `<p class="yb-top"><b>Favorite habits:</b> ${y.top.map(esc).join(" · ")}</p>` : ""}
      <p class="yb-quote">“Balance beats grinding.” 🎓</p>`;
  }
  function showGraduation() {
    renderYearbook();
    $("yearbook").hidden = false;
    burst(["🎓", "🎉", "⭐", "✨"]);
    sfx("level");
  }
  async function yearbookImage() {
    const y = yearbookStats(), W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#ffe9f2"); bg.addColorStop(1, "#e7e0ff");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff"; roundRect(g, 60, 60, W - 120, H - 120, 48); g.fill();
    g.fillStyle = "#d2558a"; g.font = "800 44px 'Baloo 2', sans-serif"; g.textAlign = "center";
    g.fillText("TOMODACHI COLLEGE · YEARBOOK", W / 2, 140);
    const img = new Image();
    const blob = new Blob([studentImageSVG()], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    await new Promise((res) => { img.onload = res; img.onerror = res; img.src = url; });
    g.fillStyle = "#fbeff4"; g.beginPath(); g.arc(W / 2, 420, 220, 0, Math.PI * 2); g.fill();
    try { g.drawImage(img, W / 2 - 200, 190, 400, 466); } catch {}
    URL.revokeObjectURL(url);
    g.fillStyle = "#3a2c36"; g.font = "800 72px 'Baloo 2', sans-serif"; g.fillText(state.name, W / 2, 730);
    g.fillStyle = "#8a7383"; g.font = "700 36px Nunito, sans-serif"; g.fillText(`${state.major} · Class of ${new Date().getFullYear()}`, W / 2, 785);
    const cells = [[`${y.days}`, "days of college"], [`${y.best}`, "best streak"], [`${y.balancedDays}`, "balanced days"],
                   [`Lv ${y.level}`, "level"], [`${y.lessons}/4`, "lessons passed"], [`${y.fed}`, "tokens fed"]];
    cells.forEach(([v, l], i) => {
      const cx = 230 + (i % 3) * 310, cy = 880 + Math.floor(i / 3) * 170;
      g.fillStyle = "#f6f0f4"; roundRect(g, cx - 130, cy - 60, 260, 140, 28); g.fill();
      g.fillStyle = "#3a2c36"; g.font = "800 56px 'Baloo 2', sans-serif"; g.fillText(v, cx, cy + 10);
      g.fillStyle = "#8a7383"; g.font = "700 26px Nunito, sans-serif"; g.fillText(l, cx, cy + 50);
    });
    if (y.top.length) { g.fillStyle = "#5a4a20"; g.font = "700 30px Nunito, sans-serif"; g.fillText("Favorite habits: " + y.top.join(" · "), W / 2, 1220, W - 200); }
    return await new Promise((res) => c.toBlob(res, "image/png"));
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  async function shareYearbook(download) {
    const blob = await yearbookImage();
    if (!blob) { toast("Couldn't make the image on this browser."); return; }
    const file = new File([blob], `${(state.name || "student").replace(/[^\w-]+/g, "_")}-yearbook.png`, { type: "image/png" });
    if (!download && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "My Tomodachi College yearbook" }); return; } catch {}
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast("📖 Yearbook image saved");
  }
  $("yearbook").addEventListener("click", (e) => {
    if (e.target.closest("#ybSave")) shareYearbook(true);
    if (e.target.closest("#ybShare")) shareYearbook(false);
    if (e.target.closest("#ybClose") || e.target === $("yearbook")) $("yearbook").hidden = true;
  });

  // ================= Events for this module =================
  $("view-today").addEventListener("click", (e) => {
    if (!state) return;
    if (e.target.closest("#schedEdit")) { editingSched = true; renderSchedule(); return; }
    if (e.target.closest("#schedDone")) { state.schedule = readSchedForm(); editingSched = false; save(); render(); toast("🗓️ Your week is saved"); pushSync(true); return; }
    if (e.target.closest("#addClass") || e.target.closest("#addShift")) {
      const sc = readSchedForm(); (e.target.closest("#addClass") ? sc.classes : sc.shifts).push({ name: "", t: "", d: [] });
      state.schedule = sc; renderSchedule(); return;
    }
    const del = e.target.closest(".sch-del");
    if (del) { const r = del.closest(".sch-row"); r.remove(); return; }
    const day = e.target.closest(".day");
    if (day) { day.classList.toggle("on"); day.setAttribute("aria-pressed", day.classList.contains("on")); return; }
  });
  $("view-stats").addEventListener("click", (e) => { if (state && e.target.closest("#ybOpen")) showGraduation(); });

  // ================= Push reminders (work with the app closed) =================
  // The server keeps a short list of upcoming reminder times and sends them with Web Push.
  const PUSH_API = "/api/push/";
  let pushSyncAt = 0, pushSig = "";
  const pushSupported = () => cloudAvailable() && "serviceWorker" in navigator && "PushManager" in window;
  function b64uToBytes(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); }
  function upcomingReminders() {
    const out = [], now = Date.now(), name = state.name || "Your student";
    // when each need will reach 30 (drain is slower overnight, so walk forward in steps)
    for (const c in CATS) {
      let v = state.meters[c], t = now;
      if (v <= 30) continue;
      while (v > 30 && t < now + 48 * HOUR) { const step = 15 * MIN; v -= CATS[c].decay * (step / HOUR) * (isNight(t) ? NIGHT_RATE : 1) * SPEED; t += step; }
      if (v <= 30) {
        let at = t;
        if (isNight(at)) { const d = new Date(at); if (d.getHours() >= 23) d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); at = d.getTime(); }
        out.push({ at, title: `${name} needs you! ${CATS[c].icon}`, body: `${CATS[c].label} is getting low. Do something real and log it 💕`, tag: "need-" + c });
      }
    }
    if (freeBoxReadyAt() > now) out.push({ at: freeBoxReadyAt(), title: "🎁 Your free Mystery Box is ready!", body: "Open it for a chance at an exclusive item or the Golden Phoenix.", tag: "freebox" });
    if (state.timer) out.push({ at: state.timer.endsAt, title: "⏱️ Timer done!", body: `Your ${TIMERS[state.timer.cat].label} is finished. Come collect your token.`, tag: "timer" });
    // classes (15 minutes before) and bedtime (30 minutes before) for the next 3 days
    const sc = state.schedule || {};
    for (let i = 0; i < 3; i++) {
      const day = new Date(now); day.setDate(day.getDate() + i);
      for (const it of schedItemsOn(day.getDay())) {
        const at = atTime(it.t, day).getTime() - 15 * MIN;
        if (at > now) out.push({ at, title: it.kind === "class" ? `📚 ${it.name} in 15 minutes` : "💼 Shift in 15 minutes", body: it.kind === "class" ? "Grab your bag! Log it when you're there." : "Plan a real break during it.", tag: "sched" });
      }
      if (sc.bed) {
        const at = atTime(sc.bed, day).getTime() - 30 * MIN;
        if (at > now) out.push({ at, title: "🌙 Wind-down time", body: "Bedtime in 30 minutes. Screens down, plan tomorrow, rest up.", tag: "bed" });
      }
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 20);
  }
  async function pushSubscription(create) {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub && create) {
      const res = await fetch(PUSH_API + "key", { cache: "no-store" });
      if (!res.ok) throw new Error("no key");
      const { key } = await res.json();
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(key) });
    }
    return sub;
  }
  async function pushSync(force) {
    if (!state || !state.remind || !state.pushId || !pushSupported()) return;
    if (!force && Date.now() - pushSyncAt < 10 * MIN) return;
    const reminders = upcomingReminders(), sig = JSON.stringify(reminders.map((r) => [r.tag, Math.round(r.at / (5 * MIN))]));
    if (!force && sig === pushSig) return;
    pushSyncAt = Date.now();
    try {
      const sub = await pushSubscription(true);
      const res = await fetch(PUSH_API + state.pushId, { method: "PUT", headers: { "content-type": "application/json" }, keepalive: true,
        body: JSON.stringify({ sub: sub.toJSON(), reminders, site: location.origin }) });
      if (res.ok) pushSig = sig;
    } catch {}
  }
  async function pushOff() {
    if (!state.pushId || !pushSupported()) return;
    try { await fetch(PUSH_API + state.pushId, { method: "DELETE" }); const sub = await pushSubscription(false); if (sub) await sub.unsubscribe(); } catch {}
  }

  // ================= Friends: visit dorms and send gifts =================
  const DORM_API = "/api/dorm";
  const FRIEND_GIFT = 5;
  let friendView = null, dormPushAt = 0, giftCheckAt = 0;
  function dormSnapshot() {
    return {
      name: state.name, major: state.major, look: state.look, level: levelInfo().lvl, streak: streakNow(), home: homeTier(), year: yearLabel(),
      items: [...document.querySelectorAll("#scene [data-item].on")].map((el) => el.dataset.item),
      wk: weekStart(), bw: weekBalanced(), bd: balancedKeys(60), wp: state.wallpaper || "", ap: activePet(),
    };
  }
  function yearLabel() { try { return yearFor(gameDays()).name; } catch { return ""; } }
  async function dormPush(force) {
    if (!state || !state.dorm || !cloudAvailable()) return;
    if (!force && Date.now() - dormPushAt < 5 * MIN) return;
    dormPushAt = Date.now();
    try { await fetch(`${DORM_API}/${state.dorm.code}`, { method: "PUT", headers: { "content-type": "application/json", "x-dorm-key": state.dorm.key }, keepalive: true, body: JSON.stringify({ snap: dormSnapshot() }) }); } catch {}
  }
  async function checkGifts(force) {
    if (!state || !state.dorm || !cloudAvailable() || !state.alive) return;
    if (!force && Date.now() - giftCheckAt < 5 * MIN) return;
    giftCheckAt = Date.now();
    try {
      const res = await fetch(`${DORM_API}/${state.dorm.code}/gifts`, { headers: { "x-dorm-key": state.dorm.key }, cache: "no-store" });
      if (!res.ok) return;
      const { gifts } = await res.json();
      if (!gifts.length) return;
      const pts = gifts.length * FRIEND_GIFT;
      state.points += pts;
      const names = [...new Set(gifts.map((g) => g.from))];
      addLog("💌", `Gift from ${names.slice(0, 3).join(", ")}${names.length > 3 ? "…" : ""}`, `+${pts} ⭐`);
      toast(`💌 ${names[0]}${names.length > 1 ? ` and ${names.length - 1} more` : ""} sent you a gift! +${pts} ⭐`);
      burst(["💌", "⭐"]); save(); render();
    } catch {}
  }
  async function makeDorm() {
    if (!cloudAvailable()) { toast("Friends work on the live website, not in this preview."); return; }
    try {
      const res = await fetch(DORM_API, { method: "POST" });
      if (!res.ok) throw 0;
      state.dorm = await res.json();
      save(); await dormPush(true); render();
      toast(`🏠 Your dorm code is ${state.dorm.code}`);
    } catch { toast("Couldn't reach the server. Try again later."); }
  }
  // Secret codes typed into the dorm-code box. Only a SHA-256 fingerprint is kept here, never the code itself.
  // Real dorm codes are always 6 characters, so an 8-character code can't clash with one.
  const SECRET_CODES = { "659b737fc80d0322722756af919723d3f471b5025283f4a2c99cc96c50cc1c6b": 999 };
  async function secretStars(code) {
    if (code.length !== 8 || !crypto.subtle) return 0;
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    return SECRET_CODES[hash] || 0;
  }
  async function visitDorm(raw) {
    const code = (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const bonus = await secretStars(code);
    if (bonus) {
      state.points += bonus;
      addLog("🎁", "Secret code", `+${bonus} ⭐`);
      toast(`🤫 Secret code! +${bonus} ⭐`);
      sfx("level"); burst(["⭐", "🌟", "✨"]);
      const box = $("visitCode"); if (box) box.value = "";
      save(); render();
      return;
    }
    if (code.length !== 6) { toast("A dorm code has 6 letters and numbers."); return; }
    if (!cloudAvailable()) { toast("Friends work on the live website, not in this preview."); return; }
    if (state.dorm && code === state.dorm.code) { toast("That's your own dorm! 😄"); return; }
    try {
      const res = await fetch(`${DORM_API}/${code}`, { cache: "no-store" });
      if (!res.ok) { toast(res.status === 404 ? "No dorm with that code yet." : "Couldn't reach that dorm."); return; }
      const { snap, study } = await res.json();
      friendView = { code, snap, study };
      friendSnaps[code] = { snap, study };
      state.friends = [{ code, name: snap.name }].concat((state.friends || []).filter((f) => f.code !== code)).slice(0, 12);
      save(); showVisit(); render();
    } catch { toast("Couldn't reach that dorm."); }
  }
  function showVisit() {
    const { snap, code } = friendView;
    const room = $("scene").cloneNode(true);
    room.removeAttribute("id");
    room.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    room.querySelectorAll("[data-item]").forEach((el) => el.classList.toggle("on", snap.items.includes(el.dataset.item)));
    room.querySelectorAll(".trash").forEach((el) => el.remove());
    room.querySelectorAll("[tabindex]").forEach((el) => { el.removeAttribute("tabindex"); el.removeAttribute("role"); });
    room.setAttribute("data-home", snap.home);
    paintWall(room, snap.wp);
    // older snapshots have no chosen pet: use the first pet in their room, or the cat
    const ap = snap.ap || PET_IDS.find((id) => id !== "cat" && snap.items.includes(id)) || "cat";
    showOnlyPet(room, ap, (sid) => snap.items.includes(sid));
    room.setAttribute("aria-label", `${snap.name}'s room`);
    const sent = (state.giftsSent || {})[code] === dateKey();
    const st = friendView.study && friendView.study.endsAt > Date.now() ? friendView.study : null, buddy = buddyStreak(snap.bd);
    $("visitBody").innerHTML = `<div class="visit-room">${room.outerHTML}<div class="visit-pet">${petSVG(snap.look, 'data-mood="happy"')}</div></div>
      <h2>${esc(snap.name)}'s ${esc(HOME_NAMES[snap.home] || "room").toLowerCase()}</h2>
      <p class="muted">${esc(snap.major)}${snap.year ? " · " + esc(snap.year) : ""} · Lv ${snap.level} · 🔥 ${snap.streak} day streak${buddy ? ` · 🤝 ${buddy}-day buddy streak` : ""}</p>
      ${st ? `<div class="coop-on">📚 ${esc(snap.name)} is studying until ${new Date(st.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}${st.members.length ? ` with ${esc(st.members.join(", "))}` : ""} <button class="claim" data-join="${code}">Join</button></div>` : ""}
      <div class="opts"><button class="claim" id="sendGift" ${sent ? "disabled" : ""}>${sent ? "💌 Gift sent today" : `💌 Send a gift (+${FRIEND_GIFT} ⭐ for them)`}</button><button class="chip" id="visitClose">Back home</button></div>`;
    $("visit").hidden = false;
    if (ap !== "none") placePet($("visitBody").querySelector(".visit-room > svg"), ap, $("visitBody").querySelector(".visit-pet svg"));
  }
  async function sendFriendGift() {
    if (!friendView) return;
    const code = friendView.code;
    state.giftsSent = state.giftsSent || {};
    if (state.giftsSent[code] === dateKey()) return;
    if (!state.memberId) state.memberId = newMemberId();
    try {
      const res = await fetch(`${DORM_API}/${code}/gift`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from: state.name, fromId: state.memberId }) });
      if (res.ok || res.status === 429) {
        state.giftsSent[code] = dateKey();
        if (res.ok) state.stats.giftsSent = (state.stats.giftsSent || 0) + 1;
        // being kind counts as a small social win for you too
        addLog("💌", `Sent a gift to ${friendView.snap.name}`, "");
        toast(res.ok ? `💌 Gift sent to ${friendView.snap.name}!` : "You already sent them a gift today.");
        save(); showVisit();
      } else toast("Couldn't send the gift.");
    } catch { toast("Couldn't send the gift."); }
  }
  function renderFriends() {
    const d = state.dorm;
    $("friendsCard").innerHTML = `<div class="card-title">👋 Friends</div>
      ${d ? `<small class="muted">Your dorm code: <b class="code">${d.code}</b>. Share it so friends can visit your room and send gifts.</small>
             <div class="opts"><button class="chip" id="shareDorm">📤 Share my code</button></div>`
          : `<small class="muted">Get a dorm code to let friends visit your room. They see your student, room and streak: never your moods or journal.</small>
             <div class="opts"><button class="chip" id="makeDorm">🏠 Get my dorm code</button></div>`}
      <div class="code-row"><input id="visitCode" placeholder="Friend's dorm code" maxlength="8" autocomplete="off" aria-label="Friend's dorm code"><button class="chip" id="visitBtn">Visit</button></div>
      ${(state.friends || []).length ? `<div class="opts">${state.friends.map((f) => `<button class="chip" data-visit="${f.code}">🏠 ${esc(f.name)}</button>`).join("")}</div>` : ""}
      ${studyStatusHTML() ? `<div class="opts">${studyStatusHTML()}</div>` : ""}
      ${leaderboardHTML()}
      ${(state.friends || []).length ? `<div class="opts"><button class="link-btn" id="lbRefresh">🔄 Refresh friends</button></div>` : ""}`;
  }
  $("visit").addEventListener("click", (e) => {
    if (e.target.closest("#sendGift")) sendFriendGift();
    if (e.target.closest("#visitClose") || e.target === $("visit")) { $("visit").hidden = true; friendView = null; }
  });
  $("view-today").addEventListener("click", async (e) => {
    if (!state) return;
    if (e.target.closest("#makeDorm")) makeDorm();
    if (e.target.closest("#visitBtn")) visitDorm($("visitCode").value);
    const fv = e.target.closest("[data-visit]"); if (fv) visitDorm(fv.dataset.visit);
    if (e.target.closest("#shareDorm")) {
      const text = `Visit my Tomodachi College dorm! Code: ${state.dorm.code}`, url = location.origin + "/?dorm=" + state.dorm.code;
      if (navigator.share) { try { await navigator.share({ title: "Tomodachi College", text, url }); } catch {} }
      else { try { await navigator.clipboard.writeText(`${text} ${url}`); toast("📋 Copied!"); } catch { toast(`Your code: ${state.dorm.code}`); } }
    }
  });

  // ================= Instructor view: trends and CSV =================
  function groupHistoryHTML(g) {
    if (!g || !g.history || !g.history.length) return "";
    const max = Math.max(g.goal, ...g.history.map((h) => h.balanced), 1);
    const bars = g.history.map((h) => {
      const pct = Math.round((h.balanced / max) * 100), d = keyToDate(h.week);
      return `<div class="gh-col" title="Week of ${d.toLocaleDateString()}: ${h.balanced} balanced days, ${h.members} active"><i style="height:${pct}%"></i><span>${d.getMonth() + 1}/${d.getDate()}</span></div>`;
    }).join("");
    return `<div class="gh" role="img" aria-label="Balanced days for the last ${g.history.length} weeks: ${g.history.map((h) => h.balanced).join(", ")}">${bars}<div class="gh-goal" style="bottom:${Math.round((g.goal / max) * 100)}%"></div></div>`;
  }
  function groupCSV() {
    const g = groupData; if (!g) return;
    const rows = [["week_start", "active_students", "joined_students", "balanced_days", "actions", "goal", "balanced_per_active_student"]];
    for (const h of g.history || []) rows.push([h.week, h.members, g.joined, h.balanced, h.actions, g.goal, h.members ? (h.balanced / h.members).toFixed(2) : ""]);
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n") + "\n"], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `class-${state.group.code}-${dateKey()}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("⬇️ Class trends downloaded");
  }

  // ================= Achievements & trophy shelf =================
  const ACH_REWARD = 20;
  const TIER_COLORS = { bronze: ["#e0a06a", "#a8652f"], silver: ["#e3e8ef", "#97a3b4"], gold: ["#ffd45e", "#c9982a"] };
  const TIER_RANK = { gold: 3, silver: 2, bronze: 1 };
  function achData() {
    const days = Object.values(state.days);
    let bestWeek = 0;
    const weeks = {};
    for (const [k, r] of Object.entries(state.days)) if (balanced(r)) { const w = weekStart(k); weeks[w] = (weeks[w] || 0) + 1; bestWeek = Math.max(bestWeek, weeks[w]); }
    return {
      balancedDays: days.filter(balanced).length, bestWeek,
      quests: days.reduce((n, r) => n + (r.claimed || []).length, 0),
      timers: days.reduce((n, r) => n + (r.timers || 0), 0),
      moods: days.filter((r) => r.mood).length,
      owned: SHOP.filter((x) => state.owned[x.id] && x.price > 0).length,
      pets: SHOP.filter((x) => x.cat === "pet" && x.id !== "cat" && state.owned[x.id]).length,
      lessons: Object.values(state.lessons).filter((l) => l.passed).length,
    };
  }
  const ACHIEVEMENTS = [
    { id: "fed1", icon: "🍙", name: "First bite", desc: "Feed your student a token", tier: "bronze", goal: 1, cur: () => state.stats.fed },
    { id: "streak7", icon: "🔥", name: "On a roll", desc: "Reach a 7-day streak", tier: "silver", goal: 7, cur: () => state.bestStreak },
    { id: "streak30", icon: "🌋", name: "Unstoppable", desc: "Reach a 30-day streak", tier: "gold", goal: 30, cur: () => state.bestStreak },
    { id: "bal10", icon: "⚖️", name: "Finding balance", desc: "Have 10 balanced days", tier: "bronze", goal: 10, cur: (d) => d.balancedDays },
    { id: "balweek", icon: "🌈", name: "Balanced week", desc: "Balance all 7 days of one week", tier: "gold", goal: 7, cur: (d) => d.bestWeek },
    { id: "quests25", icon: "📜", name: "Quest hero", desc: "Finish 25 daily quests", tier: "silver", goal: 25, cur: (d) => d.quests },
    { id: "timers10", icon: "⏱️", name: "Deep focus", desc: "Finish 10 timers", tier: "silver", goal: 10, cur: (d) => d.timers },
    { id: "moods30", icon: "🪞", name: "Self-aware", desc: "Check in your mood 30 times", tier: "silver", goal: 30, cur: (d) => d.moods },
    { id: "lessons", icon: "🧠", name: "Scholar", desc: "Pass all 4 lessons", tier: "gold", goal: 4, cur: (d) => d.lessons },
    { id: "events3", icon: "🎉", name: "Campus regular", desc: "Complete 3 campus event challenges", tier: "silver", goal: 3, cur: () => Object.keys(state.eventsClaimed).length },
    { id: "kind10", icon: "💌", name: "Good friend", desc: "Send 10 gifts to friends", tier: "gold", goal: 10, cur: () => state.stats.giftsSent || 0 },
    { id: "buddy", icon: "🤝", name: "Study buddy", desc: "Finish a study-together session", tier: "bronze", goal: 1, cur: () => state.stats.coop || 0 },
    { id: "friends3", icon: "🏘️", name: "Neighbors", desc: "Visit 3 friends' dorms", tier: "bronze", goal: 3, cur: () => (state.friends || []).length },
    { id: "pets3", icon: "🐾", name: "Pet parent", desc: "Adopt 3 pets", tier: "silver", goal: 3, cur: (d) => d.pets },
    { id: "collector", icon: "🛍️", name: "Decorator", desc: "Own 15 shop items", tier: "silver", goal: 15, cur: (d) => d.owned },
    { id: "tidy25", icon: "🧹", name: "Neat freak", desc: "Clean up 25 piles of trash", tier: "silver", goal: 25, cur: () => state.stats.cleaned || 0 },
    { id: "lucky3", icon: "🍀", name: "Lucky", desc: "Find 3 box-exclusive items", tier: "gold", goal: 3, cur: () => SHOP.filter((x) => x.exclusive && state.owned[x.id]).length },
    { id: "walls3", icon: "🖼️", name: "Interior designer", desc: "Buy 3 wallpapers", tier: "bronze", goal: 3, cur: () => SHOP.filter((x) => x.cat === "wallpaper" && x.price > 0 && state.owned[x.id]).length },
    { id: "lvl10", icon: "⭐", name: "Level 10", desc: "Reach level 10", tier: "silver", goal: 10, cur: () => levelInfo().lvl },
    { id: "lvl20", icon: "🌟", name: "Level 20", desc: "Reach level 20", tier: "gold", goal: 20, cur: () => levelInfo().lvl },
    { id: "grad", icon: "🎓", name: "Graduate", desc: "Graduate from college", tier: "gold", goal: 1, cur: () => (state.graduated ? 1 : 0) },
  ];
  function checkAchievements() {
    if (!state || !state.alive) return;
    const d = achData(), fresh = [];
    for (const a of ACHIEVEMENTS) {
      if (state.achievements[a.id] || a.cur(d) < a.goal) continue;
      state.achievements[a.id] = dateKey();
      state.points += ACH_REWARD;
      addLog(a.icon, `Achievement: ${a.name}`, `+${ACH_REWARD} ⭐`);
      fresh.push(a);
    }
    if (!fresh.length) return;
    toast(fresh.length === 1 ? `🏆 Achievement unlocked: ${fresh[0].name}! +${ACH_REWARD} ⭐` : `🏆 ${fresh.length} achievements unlocked! +${fresh.length * ACH_REWARD} ⭐`);
    sfx("level"); burst(["🏆", fresh[0].icon, "✨"]);
    save();
  }
  function cupSVG(cx, tier) {
    const [hi, lo] = TIER_COLORS[tier];
    return `<g transform="translate(${cx} 104)"><rect x="-2.6" y="-1.8" width="5.2" height="1.8" rx=".5" fill="${lo}"/><rect x="-.6" y="-3.8" width="1.2" height="2.2" fill="${hi}"/>
      <path d="M-3.4 -9.6 h6.8 v1.4 a3.4 3.4 0 0 1 -6.8 0z" fill="${hi}"/><path d="M-3.3 -9 q-2 0 -1.3 2 q.6 1 1.6 .7 M3.3 -9 q2 0 1.3 2 q-.6 1 -1.6 .7" stroke="${hi}" stroke-width=".8" fill="none"/>
      <path d="M-1.8 -9 v2" stroke="#fff" stroke-width=".7" opacity=".7"/></g>`;
  }
  function renderTrophies() {
    const got = ACHIEVEMENTS.filter((a) => state.achievements[a.id])
      .sort((a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier] || state.achievements[b.id].localeCompare(state.achievements[a.id])).slice(0, 4);
    const shelf = $("trophyShelf");
    shelf.classList.toggle("on", got.length > 0);
    $("trophyCups").innerHTML = got.map((a, i) => cupSVG(201 + i * 8.5, a.tier)).join("");
    shelf.setAttribute("aria-label", `Trophy shelf: ${Object.keys(state.achievements).length} achievements. Open achievements`);
    const n = Object.keys(state.achievements).length;
    $("achCard").innerHTML = `<div class="card-title">🏆 Achievements <small>${n}/${ACHIEVEMENTS.length}</small></div>
      <div class="ach-grid">${(() => { const d = achData(); return ACHIEVEMENTS.map((a) => {
        const on = !!state.achievements[a.id], cur = Math.min(a.goal, a.cur(d));
        return `<div class="ach ${on ? "on" : ""} t-${a.tier}" title="${esc(a.desc)}"><span class="ach-i">${on ? a.icon : "🔒"}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small>${on ? "" : `<i class="ach-bar"><i style="width:${Math.round((cur / a.goal) * 100)}%"></i></i><small class="ach-p">${cur}/${a.goal}</small>`}</div>`;
      }).join(""); })()}</div>`;
  }
  function openAchievements() { showView("stats"); setTimeout(() => $("achCard").scrollIntoView({ behavior: "smooth", block: "start" }), 60); }
  $("trophyShelf").addEventListener("click", openAchievements);
  $("trophyShelf").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAchievements(); } });

  // ================= Friends: weekly leaderboard, buddy streaks, study together =================
  const COOP_BONUS = 8, FRIEND_REFRESH = 10 * MIN;
  const friendSnaps = {};
  let friendsLoadedAt = 0, ownStudy = null;
  function balancedKeys(n = 60) { return Object.keys(state.days).filter((k) => balanced(state.days[k])).sort().slice(-n); }
  function weekBalanced() { const ws = weekStart(); let n = 0; for (let i = 0; i < 7; i++) if (balanced(state.days[addDays(ws, i)])) n++; return n; }
  function buddyStreak(bd) {
    const theirs = new Set(bd || []), both = (k) => theirs.has(k) && balanced(state.days[k]);
    let k = dateKey(), n = 0;
    if (!both(k)) k = addDays(k, -1);
    while (both(k) && n < 999) { n++; k = addDays(k, -1); }
    return n;
  }
  async function loadFriends(force) {
    if (!state || !cloudAvailable() || (!force && Date.now() - friendsLoadedAt < FRIEND_REFRESH)) return;
    friendsLoadedAt = Date.now();
    const list = (state.friends || []).slice(0, 12);
    await Promise.all(list.map(async (f) => {
      try { const r = await fetch(`${DORM_API}/${f.code}`, { cache: "no-store" }); if (r.ok) friendSnaps[f.code] = await r.json(); } catch {}
    }));
    if (state.dorm) { try { const r = await fetch(`${DORM_API}/${state.dorm.code}`, { cache: "no-store" }); if (r.ok) ownStudy = (await r.json()).study; } catch {} }
    if (!($("friendsCard").contains(document.activeElement) && document.activeElement.tagName === "INPUT")) renderFriends();
  }
  function leaderboardHTML() {
    const ws = weekStart();
    const rows = [{ name: state.name, bw: weekBalanced(), me: true }];
    for (const f of state.friends || []) {
      const d = friendSnaps[f.code]; if (!d) continue;
      rows.push({ code: f.code, name: d.snap.name, bw: d.snap.wk === ws ? d.snap.bw : 0, buddy: buddyStreak(d.snap.bd), study: d.study && d.study.endsAt > Date.now() ? d.study : null });
    }
    if (rows.length < 2) return "";
    rows.sort((a, b) => b.bw - a.bw || (a.me ? -1 : 1));
    const medal = ["🥇", "🥈", "🥉"];
    return `<div class="card-title sub-title">🏁 This week: balanced days</div><div class="lb">${rows.map((r, i) => `
      <div class="lb-row ${r.me ? "me" : ""}"><span class="lb-rank">${medal[i] || i + 1}</span><span class="lb-name">${esc(r.name)}${r.me ? " (you)" : ""}</span>
        ${r.buddy ? `<span class="lb-buddy" title="Days in a row you were both balanced">🤝 ${r.buddy}</span>` : ""}
        ${r.study ? `<button class="chip lb-join" data-join="${r.code}" title="Study together until ${new Date(r.study.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}">📚 Join</button>` : ""}
        <span class="lb-bar"><i style="width:${Math.round((r.bw / 7) * 100)}%"></i></span><b>${r.bw}/7</b></div>`).join("")}</div>
      <small class="muted">🤝 = buddy streak: days in a row you were both balanced.</small>`;
  }
  function studyStatusHTML() {
    const t = state.timer;
    if (t && t.coop) {
      const until = new Date(t.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      if (t.coop.host) {
        const who = ownStudy && ownStudy.members.length ? ownStudy.members.join(", ") : "";
        return `<div class="coop-on">📚 Studying together until ${until}${who ? ` with <b>${esc(who)}</b>` : ". Share your code so friends can join"}</div>`;
      }
      return `<div class="coop-on">📚 Studying with <b>${esc(t.coop.with)}</b> until ${until}</div>`;
    }
    if (!state.dorm || t) return "";
    return `<button class="chip" id="coopStart">📚 Study together (25 min)</button>`;
  }
  async function startCoopStudy() {
    if (state.timer) { toast("Finish your current timer first."); return; }
    if (!state.dorm || !cloudAvailable()) return;
    const endsAt = Date.now() + (TIMERS.study.mins * MIN) / SPEED;
    try {
      const r = await fetch(`${DORM_API}/${state.dorm.code}/study`, { method: "POST", headers: { "content-type": "application/json", "x-dorm-key": state.dorm.key }, body: JSON.stringify({ endsAt }) });
      if (!r.ok) throw 0;
      ownStudy = (await r.json()).study;
    } catch { toast("Couldn't reach the server. Try again later."); return; }
    state.timer = { cat: "study", endsAt, mins: TIMERS.study.mins, coop: { code: state.dorm.code, host: true } };
    addLog("📚", "Started a study-together session", `${TIMERS.study.mins} min`);
    toast("📚 Study session started! Friends can join from your dorm.");
    save(); render(); dormPush(true);
  }
  async function joinStudy(code) {
    if (state.timer) { toast("Finish your current timer first."); return; }
    if (!state.memberId) state.memberId = newMemberId();
    try {
      const r = await fetch(`${DORM_API}/${code}/join`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from: state.name, fromId: state.memberId }) });
      if (!r.ok) { toast(r.status === 404 ? "That study session already ended." : "Couldn't join."); return; }
      const { study } = await r.json();
      const snap = (friendSnaps[code] && friendSnaps[code].snap) || (friendView && friendView.snap) || { name: "a friend" };
      state.timer = { cat: "study", endsAt: study.endsAt, mins: Math.max(1, Math.round(((study.endsAt - Date.now()) * SPEED) / MIN)), coop: { code, host: false, with: snap.name } };
      addLog("📚", `Joined ${snap.name}'s study session`, "");
      toast(`📚 Studying with ${snap.name}! Phones down, focus up.`);
      $("visit").hidden = true; friendView = null;
      save(); showView("home"); render();
    } catch { toast("Couldn't join."); }
  }
  async function coopFinish(coop) {
    let names = coop.host ? [] : [coop.with];
    if (coop.host && cloudAvailable()) {
      try { const r = await fetch(`${DORM_API}/${coop.code}`, { cache: "no-store" }); if (r.ok) { const s = (await r.json()).study; names = s ? s.members : []; } } catch {}
    }
    if (!names.length) return;
    state.points += COOP_BONUS;
    state.stats.coop = (state.stats.coop || 0) + 1;
    addLog("🤝", `Studied together with ${names.slice(0, 3).join(", ")}`, `+${COOP_BONUS} ⭐`);
    toast(`🤝 Studied together! +${COOP_BONUS} ⭐ bonus`);
    save(); render();
  }
  $("view-today").addEventListener("click", (e) => {
    if (!state) return;
    if (e.target.closest("#coopStart")) startCoopStudy();
    const j = e.target.closest("[data-join]"); if (j) joinStudy(j.dataset.join);
    if (e.target.closest("#lbRefresh")) loadFriends(true);
  });
  $("visit").addEventListener("click", (e) => { const j = e.target.closest("[data-join]"); if (j) joinStudy(j.dataset.join); });

  // ================= Wallpapers =================
  // Each wallpaper is a wall gradient (top → bottom), a repeating pattern and a color for the lower wall band.
  const WALLPAPERS = {
    wpmint: { top: "#effaf4", bot: "#d3eedf", band: "#bde3cc", w: 12, h: 12,
      pat: `<rect width="5" height="12" fill="#c2e6d1" opacity=".65"/><rect x="6.5" width="1" height="12" fill="#fff" opacity=".6"/>` },
    wplemon: { top: "#fffbe8", bot: "#fff0bd", band: "#f4d98c", w: 20, h: 20,
      pat: `<ellipse cx="5" cy="6" rx="2.7" ry="2" fill="#f7d54a"/><ellipse cx="4.3" cy="5.4" rx=".9" ry=".5" fill="#fff6c0"/><path d="M7 4.4 q1.8 -1.6 2.9 -.2 q-1.6 1.1 -2.9 .2z" fill="#8cc67a"/>
        <ellipse cx="15" cy="16" rx="2.7" ry="2" fill="#f7d54a"/><ellipse cx="14.3" cy="15.4" rx=".9" ry=".5" fill="#fff6c0"/><path d="M17 14.4 q1.8 -1.6 2.9 -.2 q-1.6 1.1 -2.9 .2z" fill="#8cc67a"/>
        <circle cx="15" cy="6" r=".8" fill="#f3c24f" opacity=".6"/><circle cx="5" cy="16" r=".8" fill="#f3c24f" opacity=".6"/>` },
    wpcheck: { top: "#f7f4ff", bot: "#e7e1fb", band: "#d3caf2", w: 16, h: 16,
      pat: `<rect width="8" height="8" fill="#e2daf9"/><rect x="8" y="8" width="8" height="8" fill="#e2daf9"/>` },
    wpplaid: { top: "#f4f7fc", bot: "#dde6f2", band: "#c3d1e6", w: 22, h: 22,
      pat: `<rect y="8" width="22" height="5" fill="#9fb6dc" opacity=".32"/><rect x="8" width="5" height="22" fill="#9fb6dc" opacity=".32"/>
        <rect y="2" width="22" height=".8" fill="#e5798b" opacity=".45"/><rect x="2" width=".8" height="22" fill="#e5798b" opacity=".45"/>
        <rect y="17" width="22" height=".6" fill="#fff" opacity=".7"/><rect x="17" width=".6" height="22" fill="#fff" opacity=".7"/>` },
    wpsakura: { top: "#fff4f8", bot: "#fddbe7", band: "#f5bdd0", w: 24, h: 24,
      pat: `<g fill="#f7a6c6"><circle cx="6" cy="4.6" r="1.5"/><circle cx="7.5" cy="5.8" r="1.5"/><circle cx="6.9" cy="7.6" r="1.5"/><circle cx="5.1" cy="7.6" r="1.5"/><circle cx="4.5" cy="5.8" r="1.5"/></g><circle cx="6" cy="6.3" r=".9" fill="#ffe79a"/>
        <g fill="#f9bdd3"><circle cx="18" cy="16.6" r="1.2"/><circle cx="19.2" cy="17.6" r="1.2"/><circle cx="18.7" cy="19" r="1.2"/><circle cx="17.3" cy="19" r="1.2"/><circle cx="16.8" cy="17.6" r="1.2"/></g><circle cx="18" cy="18" r=".7" fill="#ffe79a"/>
        <ellipse cx="17" cy="6" rx="1.2" ry=".6" fill="#f7a6c6" opacity=".7" transform="rotate(30 17 6)"/><ellipse cx="6" cy="18" rx="1.2" ry=".6" fill="#f7a6c6" opacity=".7" transform="rotate(-25 6 18)"/>` },
    wpsunset: { top: "#ffdcbc", bot: "#f6a9bb", band: "#e58aa6", w: 30, h: 12,
      pat: `<path d="M0 6 q7.5 -4 15 0 t15 0" stroke="#fff" stroke-width="1.1" fill="none" opacity=".4"/><path d="M0 11 q7.5 -3 15 0 t15 0" stroke="#ffb38a" stroke-width=".8" fill="none" opacity=".45"/>` },
    wphearts: { top: "#fff1f5", bot: "#ffd9e5", band: "#f4b6c9", w: 16, h: 16,
      pat: `<g fill="#f78fb0"><rect x="3" y="3" width="2" height="1"/><rect x="6" y="3" width="2" height="1"/><rect x="2" y="4" width="7" height="2"/><rect x="3" y="6" width="5" height="1"/><rect x="4" y="7" width="3" height="1"/><rect x="5" y="8" width="1" height="1"/></g>
        <rect x="3" y="4" width="1" height="1" fill="#fff" opacity=".8"/><rect x="12" y="12" width="1" height="1" fill="#f9b3c9"/>` },
    wpclouds: { top: "#dcefff", bot: "#bfdffa", band: "#a6cff1", w: 44, h: 32,
      pat: `<g fill="#fff" opacity=".85"><ellipse cx="10" cy="9" rx="6" ry="3"/><ellipse cx="7" cy="8" rx="3.4" ry="2.6"/><ellipse cx="13" cy="7.2" rx="3.6" ry="3"/>
        <ellipse cx="32" cy="25" rx="5" ry="2.5"/><ellipse cx="29.5" cy="24" rx="2.8" ry="2.2"/><ellipse cx="34.5" cy="23.4" rx="3" ry="2.5"/></g>` },
    wpsnow: { top: "#eff7ff", bot: "#d6e8fb", band: "#bad6f1", w: 24, h: 24, months: [12, 1, 2],
      pat: `<g stroke="#a7c8ee" stroke-width=".7" stroke-linecap="round"><path d="M6 2.5v7M2.8 4.3l6.4 3.4M2.8 7.7l6.4 -3.4"/><path d="M18 14.5v5M15.8 15.7l4.4 2.6M15.8 18.3l4.4 -2.6"/></g>
        <circle cx="18" cy="5" r=".7" fill="#c5dcf6"/><circle cx="6" cy="19" r=".7" fill="#c5dcf6"/>` },
    wpbrick: { top: "#f2dccf", bot: "#e6c2ae", band: "#cf9f88", w: 24, h: 12,
      pat: `<g fill="#d48a6c" opacity=".55"><rect x=".6" y=".6" width="10.8" height="4.8" rx=".7"/><rect x="12.6" y=".6" width="10.8" height="4.8" rx=".7"/>
        <rect x="-5.4" y="6.6" width="10.8" height="4.8" rx=".7"/><rect x="6.6" y="6.6" width="10.8" height="4.8" rx=".7"/><rect x="18.6" y="6.6" width="10.8" height="4.8" rx=".7"/></g>
        <g fill="#fff" opacity=".18"><rect x="1.4" y="1.2" width="6" height=".8"/><rect x="7.4" y="7.2" width="6" height=".8"/></g>` },
    wpgalaxy: { top: "#1a1440", bot: "#3b1d5e", band: "#29174a", w: 40, h: 40,
      pat: `<circle cx="10" cy="12" r="9" fill="#ff6fd8" opacity=".14"/><circle cx="30" cy="28" r="11" fill="#5ab8ff" opacity=".13"/><circle cx="24" cy="10" r="6" fill="#b48bff" opacity=".14"/>
        <g fill="#fff6d8"><circle cx="6" cy="30" r=".7"/><circle cx="18" cy="22" r=".5"/><circle cx="35" cy="6" r=".8"/><circle cx="28" cy="16" r=".4"/><circle cx="14" cy="36" r=".6"/><circle cx="38" cy="36" r=".5"/></g>
        <path d="M22 31 l.6 1.6 1.6 .6 -1.6 .6 -.6 1.6 -.6 -1.6 -1.6 -.6 1.6 -.6z M8 6 l.5 1.2 1.2 .5 -1.2 .5 -.5 1.2 -.5 -1.2 -1.2 -.5 1.2 -.5z" fill="#fff"/>
        <circle cx="33" cy="21" r="2.4" fill="#ffb86b"/><ellipse cx="33" cy="21" rx="4.2" ry="1" fill="none" stroke="#ffe0b0" stroke-width=".5"/>` },
    wpstars: { top: "#2b2e5c", bot: "#3e3a74", band: "#2a2850", w: 32, h: 32,
      pat: `<g fill="#fff6c2"><circle cx="4" cy="6" r=".8"/><circle cx="21" cy="3" r=".6"/><circle cx="13" cy="15" r=".7"/><circle cx="28" cy="20" r=".8"/><circle cx="7" cy="27" r=".6"/><circle cx="24" cy="29" r=".5"/>
        <path d="M17 24 l.7 1.8 1.8 .7 -1.8 .7 -.7 1.8 -.7 -1.8 -1.8 -.7 1.8 -.7z"/><path d="M28 7 l.5 1.3 1.3 .5 -1.3 .5 -.5 1.3 -.5 -1.3 -1.3 -.5 1.3 -.5z"/></g>
        <path d="M10 9 a3 3 0 1 0 2.6 4.4 a2.4 2.4 0 1 1 -2.6 -4.4z" fill="#ffe08a" opacity=".85"/>` },
  };
  function wallDefs(id, prefix, scale = 1) {
    const w = WALLPAPERS[id];
    return `<linearGradient id="${prefix}G-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.top}"/><stop offset="1" stop-color="${w.bot}"/></linearGradient>
      <pattern id="${prefix}P-${id}" width="${w.w}" height="${w.h}" patternUnits="userSpaceOnUse"${scale !== 1 ? ` patternTransform="scale(${scale})"` : ""}>${w.pat}</pattern>`;
  }
  function wallThumb(id) {
    if (!WALLPAPERS[id]) {
      return `<svg class="thumb wall-thumb" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="wtG-classic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3e0"/><stop offset="1" stop-color="#fbdcbd"/></linearGradient>
        <pattern id="wtP-classic" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.1" fill="#efc59c"/></pattern></defs>
        <rect width="40" height="40" fill="url(#wtG-classic)"/><rect width="40" height="30" fill="url(#wtP-classic)"/>
        <rect y="30" width="40" height="10" fill="#f2c9a2" opacity=".85"/><rect y="29.4" width="40" height="1.2" fill="#fff"/></svg>`;
    }
    return `<svg class="thumb wall-thumb" viewBox="0 0 40 40" aria-hidden="true"><defs>${wallDefs(id, "wt", 0.75)}</defs>
      <rect width="40" height="40" fill="url(#wtG-${id})"/><rect width="40" height="30" fill="url(#wtP-${id})"/>
      <rect y="30" width="40" height="10" fill="${WALLPAPERS[id].band}" opacity=".75"/><rect y="29.4" width="40" height="1.2" fill="#fff"/></svg>`;
  }
  function paintWall(root, id) {
    const wall = root.querySelector(".wall"), paper = root.querySelector(".wallpaper"), band = root.querySelector(".wainscot");
    const w = WALLPAPERS[id];
    wall.style.fill = w ? `url(#wpG-${id})` : "";
    paper.style.fill = w ? `url(#wpP-${id})` : "";
    band.style.fill = w ? w.band : "";
    root.classList.toggle("dark-wall", id === "wpstars" || id === "wpgalaxy");
  }
  // the scene keeps one copy of every wallpaper's gradient and pattern
  $("scene").querySelector("defs").insertAdjacentHTML("beforeend", Object.keys(WALLPAPERS).map((id) => wallDefs(id, "wp")).join(""));
  $("shopGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-wall]");
    if (!b || !state) return;
    const id = b.dataset.wall;
    state.wallpaper = id === "wpclassic" ? null : id;
    sfx("claim"); save(); render();
  });

  // ================= One pet at a time, right next to your student =================
  // Every pet's art is wrapped in its own group inside one pet layer. Only the chosen pet is shown,
  // and its group is moved and scaled so the pet stands (or flies) beside the student.
  const PET_IDS = ["cat", ...SHOP.filter((x) => x.cat === "pet" && x.id !== "cat").map((x) => x.id)];
  const FLYING_PETS = new Set(["parakeet", "dragon", "phoenix"]);
  // the pets were drawn at different sizes for different spots in the room: even them out next to the student
  const PET_SIZE = { cat: 1, goldfish: 1.25, hamster: 1.05, bunny: 1, puppy: 1, snail: 1.45, parakeet: 1.2, turtle: 1.5, owl: 1.3, dragon: 1, phoenix: 1.05 };
  const petBoxes = {};
  function petEl(root, id) { return root.querySelector(id === "cat" ? '[data-pet="cat"]' : `[data-item="${id}"]`); }
  function setupPetLayer(root, before) {
    const layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
    layer.setAttribute("class", "pet-layer");
    before.parentNode.insertBefore(layer, before);
    for (const id of PET_IDS) {
      const el = petEl(root, id);
      if (!el) continue;
      const spot = document.createElementNS("http://www.w3.org/2000/svg", "g");
      spot.setAttribute("class", "pet-spot");
      spot.dataset.spot = id;
      layer.appendChild(spot);
      spot.appendChild(el);
    }
    return layer;
  }
  setupPetLayer($("scene"), $("eventBanner"));
  function activePet() { return state && (state.activePet === "cat" || state.owned[state.activePet] || state.activePet === "none") ? state.activePet : "cat"; }
  // show only one pet; `ownedItems` decides which item-pets are drawn at all
  function showOnlyPet(root, id, isOwned) {
    root.querySelectorAll(".pet-spot").forEach((spot) => {
      const sid = spot.dataset.spot, on = sid === id && (sid === "cat" || isOwned(sid));
      spot.style.display = on ? "" : "none";
      const el = petEl(spot, sid);
      if (sid !== "cat" && el) el.classList.toggle("on", on);
    });
  }
  // move the pet next to the character element `charEl`, measured on screen
  function placePet(svg, id, charEl) {
    const spot = svg.querySelector(`.pet-spot[data-spot="${id}"]`);
    if (!spot || !charEl) return;
    const el = petEl(spot, id);
    if (!petBoxes[id]) {
      // measure the pet itself: effects like the dragon's fire are hidden until petted
      const fx = [...el.querySelectorAll(".fire, .ember")];
      fx.forEach((f) => (f.style.display = "none"));
      const b = el.getBBox();
      fx.forEach((f) => (f.style.display = ""));
      if (!b.width || !b.height) return;
      petBoxes[id] = { x: b.x, y: b.y, w: b.width, h: b.height };
    }
    const ctm = svg.getScreenCTM(), cr = charEl.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    if (!ctm || !cr.width || !sr.width) return;
    const inv = ctm.inverse(), toScene = (x, y) => new DOMPoint(x, y).matrixTransform(inv);
    // the character art doesn't fill its box: trim the sides and use the feet as the floor line
    const left = toScene(cr.left + cr.width * 0.16, 0).x, right = toScene(cr.right - cr.width * 0.16, 0).x;
    const top = toScene(0, cr.top).y, feet = toScene(0, cr.bottom - cr.height * 0.03).y, charH = feet - top;
    const visL = toScene(sr.left, 0).x + 3, visR = toScene(sr.right, 0).x - 3;
    const box = petBoxes[id], fly = FLYING_PETS.has(id);
    const s = Math.max(0.5, Math.min(3, (charH / 110) * (PET_SIZE[id] || 1))), w = box.w * s;
    let x = right + 1;
    if (x + w > visR) x = left - 1 - w;   // no room on the right: stand on the left
    x = Math.max(visL, Math.min(visR - w, x));
    const bottom = fly ? feet - charH * 0.42 : feet;
    spot.setAttribute("transform", `translate(${x.toFixed(2)} ${bottom.toFixed(2)}) scale(${s.toFixed(3)}) translate(${(-box.x).toFixed(2)} ${(-(box.y + box.h)).toFixed(2)})`);
  }
  function renderPetSpot() {
    if (!state) return;
    const id = activePet();
    showOnlyPet($("scene"), id, (sid) => !!state.owned[sid]);
    if (id !== "none") placePet($("scene"), id, $("pet"));
  }
  addEventListener("resize", () => { renderPetSpot(); placeTrash(); });
  $("shopGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-showpet]");
    if (!b || !state) return;
    const id = b.dataset.showpet;
    state.activePet = activePet() === id ? "none" : id;
    sfx("claim"); save(); render();
    if (state.activePet !== "none") { const R = PET_REACT[id]; toast(`${R.icon} The ${R.name.toLowerCase()} is hanging out with ${state.name}!`); }
  });

  // ================= Trash piles: tidy up for a star =================
  // Every 5 minutes there's a 15% chance a little pile of trash shows up on the floor (at most 3 at a time).
  // Time away from the app counts too. Tap a pile to clean it: +1 ⭐.
  const TRASH_EVERY = 5 * MIN, TRASH_CHANCE = 0.15, TRASH_MAX = 3, TRASH_REWARD = 1;
  const TRASH_SLOTS = 6; // each pile gets a slot; slots are spread over the open floor when drawn
  const TRASH_ART = [
    // crumpled paper and a soda can
    `<ellipse cx="0" cy="0" rx="10" ry="1.8" fill="url(#shadowG)"/>
     <g transform="rotate(-14 4 -2)"><rect x="0" y="-4.4" width="8" height="4.2" rx="1.2" fill="#e85d5d"/><rect x="0.8" y="-4.4" width="1.6" height="4.2" fill="#fff" opacity=".35"/><rect x="7.2" y="-4.2" width="1.2" height="3.8" rx=".4" fill="#c9ced8"/></g>
     <circle cx="-4" cy="-3.2" r="3.4" fill="#f4f1ea" stroke="#cfc6b4" stroke-width=".6"/><path d="M-6 -4 l2 1 1.5 -2 M-5.5 -1.6 l2.4 -.6" stroke="#cfc6b4" stroke-width=".5" fill="none"/>
     <circle cx="-8.5" cy="-1.8" r="2" fill="#fbf8f1" stroke="#cfc6b4" stroke-width=".5"/>`,
    // banana peel and a paper ball
    `<ellipse cx="0" cy="0" rx="10" ry="1.8" fill="url(#shadowG)"/>
     <path d="M-1 -1.2 q-3 -1 -7 1 q3 -3.4 6.4 -2.6z" fill="#f7d54a"/><path d="M1 -1.4 q3 -1.5 6.5 .6 q-2.6 -3.6 -6.2 -2.6z" fill="#f3c33a"/><path d="M-1.2 -1.6 q.4 -3.6 1.6 -4.6 q1 1.6 .6 4.4z" fill="#f7d54a"/>
     <circle cx="0.4" cy="-6" r=".7" fill="#7a5a2a"/><path d="M-6.8 -.4 q1 -.2 1.6 -1" stroke="#a98a2c" stroke-width=".4" fill="none"/>
     <circle cx="6.5" cy="-2.6" r="2.6" fill="#f4f1ea" stroke="#cfc6b4" stroke-width=".5"/><path d="M5.2 -3.2 l1.6 .8 1 -1.4" stroke="#cfc6b4" stroke-width=".45" fill="none"/>`,
    // pizza box and a straw cup
    `<ellipse cx="0" cy="0" rx="11" ry="1.9" fill="url(#shadowG)"/>
     <path d="M-10 -1 l8 -1.6 l8 1.4 l-8 1.6z" fill="#d9a066"/><path d="M-10 -1 v-1.6 l8 -1.6 v1.6z" fill="#c48a52"/><path d="M-2 -2.6 v-1.6 l8 1.4 v1.6z" fill="#e7b57d"/>
     <circle cx="-3" cy="-1.4" r=".7" fill="#e05a3a" opacity=".8"/>
     <g transform="rotate(10 7 -3)"><path d="M5 -7.4 h4.4 l-.7 7 h-3z" fill="#fff" stroke="#d8d2e2" stroke-width=".5"/><rect x="4.7" y="-8.2" width="5" height="1.2" rx=".5" fill="#4f8ff7"/><path d="M8 -8.2 l1.4 -3" stroke="#f06aa0" stroke-width=".7"/></g>`,
  ];
  function trashRoll() {
    if (!state || !state.alive) return;
    const now = Date.now(), step = TRASH_EVERY / SPEED;
    if (!state.trashRollAt) { state.trashRollAt = now; return; }
    let rolls = 0, added = false;
    while (now - state.trashRollAt >= step && rolls < 12) {
      state.trashRollAt += step; rolls++;
      if (state.trash.length >= TRASH_MAX || Math.random() >= TRASH_CHANCE) continue;
      const free = [...Array(TRASH_SLOTS).keys()].filter((i) => !state.trash.some((t) => t.spot === i));
      if (!free.length) continue;
      state.trash.push({ id: `${now.toString(36)}${rolls}`, spot: free[Math.floor(Math.random() * free.length)], art: Math.floor(Math.random() * TRASH_ART.length), at: now });
      added = true;
    }
    if (rolls >= 12) state.trashRollAt = now;
    if (rolls) { localSave(); if (added) { renderTrash(true); placeTrash(); } }
  }
  function renderTrash(fresh) {
    const layer = $("trashLayer");
    if (!state) { layer.innerHTML = ""; return; }
    const have = new Set([...layer.children].map((g) => g.dataset.trash));
    const want = new Set(state.trash.map((t) => t.id));
    [...layer.children].forEach((g) => { if (!want.has(g.dataset.trash)) g.remove(); });
    for (const t of state.trash) {
      if (have.has(t.id)) continue;
      // (placed by placeTrash below)
      layer.insertAdjacentHTML("beforeend", `<g class="trash${fresh ? " new" : ""}" data-trash="${t.id}" data-slot="${t.spot}" tabindex="0" role="button" aria-label="Clean up the trash (+${TRASH_REWARD} star)"><g class="trash-in">${TRASH_ART[t.art] || TRASH_ART[0]}</g></g>`);
    }
  }
  // spread the piles over the visible floor, around the student and the pet
  function placeTrash() {
    const svg = $("scene"), piles = [...$("trashLayer").children].filter((g) => g.dataset.trash);
    if (!piles.length) return;
    const ctm = svg.getScreenCTM(), cr = $("pet").getBoundingClientRect(), sr = svg.getBoundingClientRect();
    if (!ctm || !cr.width || !sr.width) return;
    const inv = ctm.inverse(), P = (x, y) => new DOMPoint(x, y).matrixTransform(inv);
    let busyL = P(cr.left + cr.width * 0.14, 0).x, busyR = P(cr.right - cr.width * 0.14, 0).x;
    const feet = P(0, cr.bottom - cr.height * 0.03).y, charH = feet - P(0, cr.top).y;
    const spot = svg.querySelector(".pet-layer .pet-spot:not([style*='none'])");
    if (spot) { const pr = spot.getBoundingClientRect(); if (pr.width) { busyL = Math.min(busyL, P(pr.left, 0).x); busyR = Math.max(busyR, P(pr.right, 0).x); } }
    const visL = P(sr.left, 0).x, visR = P(sr.right, 0).x, visB = P(0, sr.bottom).y;
    const s = Math.max(0.8, Math.min(1.25, charH / 110)), half = 11 * s, pad = 3;
    const floor = Math.min(visB - 2 * s - 1, feet + 2);
    // free floor on each side, as [from, to] ranges for the middle of a pile
    const zones = [[visL + pad + half, busyL - half], [busyR + half, visR - pad - half]].filter(([a, b]) => b >= a);
    // two rows (front and back) in each free zone; pile slots take spots front row first, alternating zones
    const rows = [floor, Math.max(168, floor - 0.2 * charH)], byZone = [];
    for (const [a, b] of zones) {
      const n = Math.max(1, Math.min(3, Math.floor((b - a) / (2.2 * half)) + 1)), list = [];
      rows.forEach((y, r) => { for (let k = 0; k < n; k++) list.push([Math.min(b, (n === 1 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1)) + r * half * 0.8), y]); });
      byZone.push(list);
    }
    const spots = [];
    for (let i = 0; byZone.some((l) => i < l.length); i++) byZone.forEach((l) => { if (i < l.length) spots.push(l[i]); });
    if (!spots.length) spots.push([visL + pad + half, floor]);
    // never fewer distinct spots than piles: add a middle row, nudged sideways
    for (let k = 0; spots.length < TRASH_MAX; k++) spots.push([spots[k][0] + half * 1.1, (rows[0] + rows[1]) / 2]);
    piles.forEach((g) => {
      const slot = Number(g.dataset.slot) || 0, [x, y] = spots[slot % spots.length], extra = Math.floor(slot / spots.length);
      g.setAttribute("transform", `translate(${(x + extra * 6 * s).toFixed(1)} ${(y - extra * 3 * s).toFixed(1)}) scale(${s.toFixed(2)})`);
    });
  }
  function cleanTrash(el, evt) {
    if (!state || !state.alive) return;
    const id = el.dataset.trash, i = state.trash.findIndex((t) => t.id === id);
    if (i < 0) return;
    state.trash.splice(i, 1);
    state.points += TRASH_REWARD;
    state.stats.cleaned = (state.stats.cleaned || 0) + 1;
    addLog("🧹", "Cleaned up some trash", `+${TRASH_REWARD} ⭐`);
    el.classList.add("poof");
    el.removeAttribute("data-trash");
    setTimeout(() => el.remove(), 450);
    popAt(evt, "✨", "fx");
    sfx("claim");
    toast(`🧹 All clean! +${TRASH_REWARD} ⭐`);
    save(); render();
  }
  (() => {
    const layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
    layer.id = "trashLayer";
    const pets = $("scene").querySelector(".pet-layer");
    pets.parentNode.insertBefore(layer, pets);
    layer.addEventListener("click", (e) => { const t = e.target.closest("[data-trash]"); if (t) { e.stopPropagation(); cleanTrash(t, e); } });
    layer.addEventListener("keydown", (e) => {
      const t = e.target.closest("[data-trash]");
      if (!t || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      const b = t.getBoundingClientRect();
      cleanTrash(t, { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 });
    });
  })();
  setInterval(trashRoll, 20000);

  // ================= Mystery box opening =================
  const RARITY = {
    common:    { label: "Common",    color: "#bfe3ff", glow: "#4f8ff7" },
    rare:      { label: "Rare",      color: "#b9f2cf", glow: "#2fbf72" },
    epic:      { label: "Epic",      color: "#e3ccff", glow: "#9b6cf0" },
    legendary: { label: "LEGENDARY", color: "#ffe9a0", glow: "#f5b301" },
  };
  const starArt = (n) => `<svg class="thumb" viewBox="0 0 60 60" aria-hidden="true"><defs>${xlg("lootStar", "#fff3a6", "#f0b429", 0.3, 1)}</defs>
    <polygon points="${star5(30, 31, 25, 11)}" fill="url(#lootStar)" stroke="#c9901a" stroke-width="2" stroke-linejoin="round"/>
    <text x="30" y="37" text-anchor="middle" font-size="15" font-weight="900" font-family="Baloo 2, system-ui, sans-serif" fill="#7a4a00">${n}</text></svg>`;
  let lootQueue = [], lootBusy = false, lootTimer = 0;
  function showLoot(prize) { lootQueue.push(prize); if (!lootBusy) nextLoot(); }
  function nextLoot() {
    if (!lootQueue.length) { lootBusy = false; return; }
    lootBusy = true;
    // wait for a celebration or banner to finish, so two big moments never stack
    if (!$("celebrate").hidden || popBusy) { setTimeout(nextLoot, 400); return; }
    const p = lootQueue.shift();
    const R = RARITY[p.rarity], ov = $("lootbox");
    ov.style.setProperty("--glow", R.glow);
    ov.style.setProperty("--rc", R.color);
    ov.dataset.stage = "closed";
    ov.dataset.rarity = p.rarity;
    $("lootTitle").textContent = p.src;
    $("lootHint").textContent = "Tap the box to open it!";
    $("lootPrize").innerHTML = `<div class="loot-art">${p.art}</div><div class="loot-rarity">${R.label}</div>
      <div class="loot-name">${esc(p.name)}</div>${p.sub ? `<div class="loot-sub">${esc(p.sub)}</div>` : ""}`;
    $("lootFx").innerHTML = "";
    ov.hidden = false;
    setTimeout(() => $("lootBoxBtn").focus(), 50);
  }
  function openLoot() {
    const ov = $("lootbox");
    if (ov.dataset.stage === "shaking") { revealLoot(); return; } // tap again to skip ahead
    if (ov.dataset.stage !== "closed") return;
    ov.dataset.stage = "shaking";
    $("lootHint").textContent = "";
    const fast = document.body.classList.contains("reduce-motion");
    if (!fast) [0, 420, 820].forEach((t) => setTimeout(() => { if (ov.dataset.stage === "shaking") sfx("claim"); }, t));
    lootTimer = setTimeout(revealLoot, fast ? 120 : 1300);
  }
  function revealLoot() {
    clearTimeout(lootTimer);
    const ov = $("lootbox");
    if (ov.dataset.stage === "open") return;
    ov.dataset.stage = "open";
    const rar = ov.dataset.rarity;
    sfx(rar === "legendary" || rar === "epic" ? "level" : rar === "rare" ? "streak" : "buy");
    try { if (navigator.vibrate) navigator.vibrate(rar === "legendary" ? [30, 50, 30, 50, 60] : [20, 40, 20]); } catch {}
    const colors = rar === "legendary" ? ["#ffd84d", "#fff3a6", "#f5b301", "#ffffff", "#ffb347"] : ["#f06aa0", "#ffd166", "#7bdff2", "#9b6cf0", "#3fb67a", "#ffffff"];
    const n = document.body.classList.contains("lite") ? 16 : rar === "legendary" ? 70 : rar === "epic" ? 50 : 32;
    $("lootFx").innerHTML = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
      return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 60).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--d:${(0.7 + Math.random() * 0.8).toFixed(2)}s;background:${pick(colors)}"></i>`;
    }).join("");
    setTimeout(() => $("lootClose").focus(), 400);
  }
  function closeLoot() {
    $("lootbox").hidden = true;
    lootBusy = false;
    render();
    nextLoot();
  }
  $("lootBoxBtn").addEventListener("click", openLoot);
  $("lootClose").addEventListener("click", closeLoot);
  $("lootbox").addEventListener("click", (e) => { if (e.target === $("lootbox") && $("lootbox").dataset.stage === "open") closeLoot(); });
  $("lootbox").addEventListener("keydown", (e) => { if (e.key === "Escape" && $("lootbox").dataset.stage === "open") closeLoot(); });

  // ================= A free Mystery Box every 2 days =================
  const FREE_BOX_EVERY = 48 * HOUR;
  const freeBoxReadyAt = () => (state.freeBoxAt || 0) + FREE_BOX_EVERY / SPEED;
  const freeBoxReady = () => !!state && state.alive && Date.now() >= freeBoxReadyAt();
  function freeBoxHTML() {
    return freeBoxReady()
      ? `<div class="card-title">🎁 Free Mystery Box</div><small class="muted">You get a free box every 2 days. Yours is ready!</small>
         <div class="opts"><button class="claim free-box-btn" data-freebox>🎁 Open my free box</button></div>`
      : `<div class="card-title">🎁 Free Mystery Box</div><small class="muted">Your next free box is ready in <b>${fmtWait(freeBoxReadyAt() - Date.now())}</b>.</small>`;
  }
  function renderFreeBox() { $("freeBoxCard").innerHTML = freeBoxHTML(); $("freeBoxCard").classList.toggle("ready", freeBoxReady()); }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-freebox]") || !freeBoxReady()) return;
    state.freeBoxAt = Date.now();
    openBox("Free Mystery Box", false);
    save(); render();
  });

  // ================= Juice: rings, combos, celebrations, star rain =================
  const RING_GOAL = 3; // actions per area for a closed ring
  const RING_CATS = ["study", "social", "health"];
  const PERFECT_REWARD = 25, PERFECT_XP = 30;

  // --- pop banner: big text that slams in over the room ---
  const popQueue = [];
  let popBusy = false;
  function popBanner(text, sub, cls = "") {
    popQueue.push({ text, sub, cls });
    if (!popBusy) nextPop();
  }
  function nextPop() {
    const p = popQueue.shift();
    if (!p) { popBusy = false; return; }
    popBusy = true;
    const el = $("popBanner");
    el.className = "pop-banner " + p.cls;
    el.innerHTML = `<b>${p.text}</b>${p.sub ? `<span>${p.sub}</span>` : ""}`;
    void el.offsetWidth;
    el.classList.add("show");
    setTimeout(() => { el.classList.remove("show"); setTimeout(nextPop, 220); }, 1500);
  }

  // --- full-screen celebration (level up, perfect day) ---
  let celebTimer = 0;
  const celebQueue = [];
  // celebrations play one at a time, after any banners that are showing
  function celebrate(c) { celebQueue.push(c); pumpCelebrate(); }
  function pumpCelebrate() {
    if (!$("celebrate").hidden || !celebQueue.length) return;
    if (popBusy || !$("lootbox").hidden) { setTimeout(pumpCelebrate, 300); return; }
    showCelebrate(celebQueue.shift());
  }
  function showCelebrate({ title, big, bigHTML, sub, extra, kind = "level" }) {
    const ov = $("celebrate");
    ov.dataset.kind = kind;
    $("celebTitle").textContent = title;
    if (bigHTML) $("celebBig").innerHTML = bigHTML; else $("celebBig").textContent = big;
    $("celebSub").textContent = sub || "";
    $("celebExtra").textContent = extra || "";
    const colors = kind === "perfect" ? ["#4f8ff7", "#f06aa0", "#3fb67a", "#ffd166", "#fff"] : ["#ffd84d", "#fff3a6", "#f06aa0", "#9b6cf0", "#fff"];
    const n = document.body.classList.contains("lite") ? 18 : 60;
    $("celebFx").innerHTML = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, d = 110 + Math.random() * 240;
      return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 80).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--d:${(0.8 + Math.random() * 0.9).toFixed(2)}s;background:${pick(colors)}"></i>`;
    }).join("");
    ov.hidden = false;
    ov.classList.remove("go"); void ov.offsetWidth; ov.classList.add("go");
    sfx(kind === "perfect" ? "perfect" : "fanfare");
    try { if (navigator.vibrate) navigator.vibrate([30, 60, 30, 60, 80]); } catch {}
    clearTimeout(celebTimer);
    celebTimer = setTimeout(closeCelebrate, 3600);
  }
  function closeCelebrate() { clearTimeout(celebTimer); $("celebrate").hidden = true; setTimeout(pumpCelebrate, 250); }
  $("celebrate").addEventListener("click", closeCelebrate);

  // --- daily rings ---
  function ringSVG(r, size, stroke) {
    const radii = [size / 2 - stroke / 2 - 1, size / 2 - stroke * 1.6 - 1, size / 2 - stroke * 2.7 - 1];
    return `<svg viewBox="0 0 ${size} ${size}" class="rings-svg" aria-hidden="true">${RING_CATS.map((c, i) => {
      const rad = radii[i], circ = 2 * Math.PI * rad, pct = Math.min(1, (r[c] || 0) / RING_GOAL);
      return `<circle cx="${size / 2}" cy="${size / 2}" r="${rad.toFixed(2)}" fill="none" stroke="${CATS[c].color}" stroke-opacity=".2" stroke-width="${stroke}"/>
        <circle class="ring-arc${pct >= 1 ? " full" : ""}" cx="${size / 2}" cy="${size / 2}" r="${rad.toFixed(2)}" fill="none" stroke="${CATS[c].color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${(circ * (1 - pct)).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`;
    }).join("")}</svg>`;
  }
  function renderRings() {
    const r = dayRec();
    $("ringsCard").innerHTML = `<div class="rings-wrap">${ringSVG(r, 96, 10)}
      <div class="rings-legend"><div class="card-title">⭕ Daily rings</div>
        ${RING_CATS.map((c) => `<div class="ring-row"><i style="background:${CATS[c].color}"></i>${CATS[c].label}<b>${Math.min(RING_GOAL, r[c] || 0)}/${RING_GOAL}</b></div>`).join("")}
        <small class="muted">Close all three for a <b>Perfect Day</b>: +${PERFECT_REWARD} ⭐</small></div></div>`;
    $("miniRings").innerHTML = ringSVG(r, 30, 4);
    $("miniRings").title = RING_CATS.map((c) => `${CATS[c].label} ${Math.min(RING_GOAL, r[c] || 0)}/${RING_GOAL}`).join(" · ");
  }
  function checkRings() {
    if (!state || !state.alive) return;
    const r = dayRec();
    r.rings = r.rings || [];
    let changed = false;
    for (const c of RING_CATS) {
      if ((r[c] || 0) >= RING_GOAL && !r.rings.includes(c)) {
        r.rings.push(c); changed = true;
        popBanner(`${CATS[c].label} ring closed!`, r.rings.length === 3 ? "⭕ all 3 rings!" : `⭕ ${r.rings.length}/3 rings`, "ring ring-" + c);
        sfx("ring");
      }
    }
    if (r.rings.length === 3 && !r.perfect) {
      r.perfect = true; changed = true;
      state.points += PERFECT_REWARD;
      addXP(PERFECT_XP);
      addLog("🌈", "Perfect Day: all rings closed", `+${PERFECT_REWARD} ⭐`);
      setTimeout(() => celebrate({ kind: "perfect", title: "PERFECT DAY", bigHTML: ringSVG({ study: RING_GOAL, social: RING_GOAL, health: RING_GOAL }, 120, 13), sub: `+${PERFECT_REWARD} ⭐  +${PERFECT_XP} XP`, extra: "Study, social and health: all in balance." }), 1700);
    }
    if (changed) save();
  }

  // --- star rain into the counter, which ticks up ---
  let shownPoints = null, countRaf = 0;
  function animatePoints() {
    const el = $("trayCount");
    if (!state) return;
    if (shownPoints === null || state.points <= shownPoints || $("view-home").offsetParent === null) {
      shownPoints = state.points; el.textContent = `⭐ ${state.points}`; return;
    }
    const from = shownPoints, to = state.points, delta = to - from;
    shownPoints = to;
    flyStars(Math.min(8, Math.max(1, Math.ceil(delta / 4))));
    cancelAnimationFrame(countRaf);
    const t0 = performance.now(), dur = Math.min(1400, 500 + delta * 12);
    const step = (t) => {
      const k = Math.min(1, (t - t0 - 350) / dur);
      el.textContent = `⭐ ${Math.round(from + delta * Math.max(0, 1 - Math.pow(1 - k, 3)))}`;
      if (k < 1) countRaf = requestAnimationFrame(step);
      else { el.textContent = `⭐ ${to}`; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
    };
    countRaf = requestAnimationFrame(step);
  }
  function flyStars(n) {
    if (document.body.classList.contains("reduce-motion")) return;
    const stage = document.querySelector(".stage"), target = $("trayCount");
    if (!stage || !target) return;
    const s = stage.getBoundingClientRect(), t = target.getBoundingClientRect();
    if (!s.width || !t.width) return;
    for (let i = 0; i < n; i++) {
      const star = document.createElement("div");
      star.className = "fly-star";
      star.textContent = "⭐";
      const x0 = s.left + s.width * (0.35 + Math.random() * 0.3), y0 = s.top + s.height * (0.35 + Math.random() * 0.3);
      star.style.left = x0 + "px"; star.style.top = y0 + "px";
      star.style.setProperty("--dx", (t.left + 10 - x0).toFixed(0) + "px");
      star.style.setProperty("--dy", (t.top + t.height / 2 - y0).toFixed(0) + "px");
      star.style.setProperty("--arc", (-40 - Math.random() * 60).toFixed(0) + "px");
      star.style.animationDelay = (i * 70) + "ms";
      document.body.appendChild(star);
      setTimeout(() => { sfx("coin"); star.remove(); }, 750 + i * 70);
    }
  }

  // --- meters flash when they go up ---
  const lastMeters = {};
  function flashMeters() {
    if (!state) return;
    document.querySelectorAll("#meters .meter").forEach((m, i) => {
      const k = [...RING_CATS, "vitality"][i], v = k === "vitality" ? state.vitality : state.meters[k];
      if (lastMeters[k] !== undefined && v > lastMeters[k] + 0.5) { m.classList.remove("gain"); void m.offsetWidth; m.classList.add("gain"); }
      lastMeters[k] = v;
    });
  }

  // --- a little bump of the whole device when feeding ---
  function bump() {
    const d = $("device");
    if (!d || document.body.classList.contains("reduce-motion")) return;
    d.classList.remove("bump"); void d.offsetWidth; d.classList.add("bump");
  }
  $("miniRings").addEventListener("click", () => showView("today"));

  // ---------- First-run tour ----------
  const TOUR = [
    ["#meters", "These are your student's needs: <b>📚 Study/Work</b>, <b>💬 Social</b> and <b>🍎 Health</b>. They drain in real time, even when the app is closed."],
    [".buttons", "Did something in real life? Tap a button to <b>log it</b> and earn a token, then tap <b>Feed</b> to refill that need. Tap the 💡 tips to learn why each habit matters."],
    ["#feedHint", "Log something in <b>all three areas</b> each day to build your 🔥 streak. Balance beats grinding!"],
    [".tabs", "<b>Today</b> has quests, gifts, your weekly focus and mood check-in. <b>Learn</b> has lessons, <b>Help</b> has support and campus resources."],
  ];
  let tourStep = -1;
  function startTour() { tourStep = 0; showTourStep(); }
  function showTourStep() {
    document.querySelectorAll(".coach-hl").forEach((el) => el.classList.remove("coach-hl"));
    if (tourStep < 0 || tourStep >= TOUR.length) {
      $("coach").hidden = true; tourStep = -1;
      if (state) {
        const first = !state.tour; state.tour = true; save();
        if (first && !state.schedule) { showView("today"); editingSched = true; renderSchedule(); toast("🗓️ Add your classes and bedtime (or skip, you can do it later)"); }
      }
      return;
    }
    const [sel, text] = TOUR[tourStep], el = document.querySelector(sel);
    if (el) el.classList.add("coach-hl");
    $("coachText").innerHTML = text;
    $("coachStep").textContent = `${tourStep + 1} / ${TOUR.length}`;
    $("coachNext").textContent = tourStep === TOUR.length - 1 ? "Let's go!" : "Next";
    const r = el ? el.getBoundingClientRect() : null;
    $("coach").classList.toggle("top", !!r && r.top > innerHeight * 0.5);
    $("coach").hidden = false;
  }
  $("coachNext").addEventListener("click", () => { tourStep++; showTourStep(); });
  $("coachSkip").addEventListener("click", () => { tourStep = TOUR.length; showTourStep(); });

  // ---------- Render all learning pieces ----------
  function renderEdu() {
    if (!state) { applySettings(); updateBackdrop(); return; }
    applySettings();
    updateBackdrop();
    renderGoal(); renderReflect(); renderReflectList(); renderInsights(); renderChart();
    renderCampus(); renderGroup(); renderPrivacy(); renderSettings(); renderLearn();
    const tier = homeTier();
    $("scene").dataset.home = tier;
  }

  // ---------- Events ----------
  $("view-today").addEventListener("click", (e) => {
    if (!state) return;
    const g = e.target.closest("[data-goal]");
    if (g) { state.goals[weekStart()] = { id: g.dataset.goal, claimed: false }; addLog("🎯", "Weekly focus set", GOALS.find((x) => x.id === g.dataset.goal).text); save(); render(); }
    if (e.target.closest("#goalChange")) { delete state.goals[weekStart()]; save(); render(); }
    if (e.target.closest("#goalClaim")) {
      const wk = weekStart(); state.goals[wk].claimed = true;
      state.points += GOAL_REWARD; addXP(40);
      addLog("🎯", "Weekly focus complete!", `+${GOAL_REWARD} ⭐`); toast(`🎯 Weekly focus complete! +${GOAL_REWARD} ⭐`); sfx("level"); burst(["🎯", "⭐", "✨"]);
      save(); render();
    }
    if (e.target.closest("#rfSave")) saveReflection();
  });
  $("view-learn").addEventListener("click", (e) => {
    if (!state) return;
    const lr = e.target.closest("[data-lesson]");
    if (lr && !lr.disabled) { openLesson = lr.dataset.lesson; lessonAnswers = {}; lessonResult = null; render(); $("lessonBox").scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (e.target.closest("#lessonClose")) { openLesson = null; render(); }
    const qo = e.target.closest(".qopt");
    if (qo && lessonResult === null) { lessonAnswers[Number(qo.dataset.q)] = Number(qo.dataset.o); renderLearn(); }
    if (e.target.closest("#quizSubmit")) submitQuiz();
    if (e.target.closest("#quizRetry")) { lessonAnswers = {}; lessonResult = null; renderLearn(); }
  });
  $("view-help").addEventListener("click", (e) => {
    if (!state) return;
    if (e.target.closest("#editCampus")) { editingCampus = !editingCampus; renderCampus(); }
    if (e.target.closest("#saveCampus")) {
      document.querySelectorAll("[data-camp]").forEach((inp) => { state.campus[inp.dataset.camp] = inp.value.trim(); });
      editingCampus = false; save(); renderCampus(); toast("🏫 Campus resources saved");
    }
    if (e.target.closest("#gJoin")) joinGroup($("gCode").value);
    if (e.target.closest("#gCreate")) createGroup();
    if (e.target.closest("#gRefresh")) { groupPush(true); groupFetch(true); }
    if (e.target.closest("#gCsv")) groupCSV();
    if (e.target.closest("#gLeave")) leaveGroup();
    if (e.target.closest("#exportBtn")) exportData();
    if (e.target.closest("#wipeBtn")) wipeAll();
  });
  $("view-stats").addEventListener("click", (e) => {
    if (!state) return;
    const st = e.target.closest("[data-set]");
    if (st) { const k = st.dataset.set; state.settings[k] = k === "lite" ? !liteOn() : !state.settings[k]; save(); render(); fitDevice(); }
    if (e.target.closest("#tourBtn")) { showView("home"); startTour(); }
  });


  // ---------- Support lines by country ----------
  const SUPPORT = {
    US: { lines: ['<b>988 Suicide &amp; Crisis Lifeline</b>: call or text <a href="tel:988">988</a>, or chat at <a href="https://988lifeline.org" target="_blank" rel="noopener">988lifeline.org</a>',
                  '<b>Crisis Text Line</b>: text <b>HOME</b> to <a href="sms:741741?&amp;body=HOME">741741</a>'], emergency: "911", short: 'call or text <a href="tel:988"><b>988</b></a>' },
    CA: { lines: ['<b>9-8-8 Suicide Crisis Helpline</b>: call or text <a href="tel:988">988</a>, any time'], emergency: "911", short: 'call or text <a href="tel:988"><b>988</b></a>' },
    GB: { lines: ['<b>Samaritans</b>: call <a href="tel:116123">116 123</a>, free and any time'], emergency: "999", short: 'call Samaritans on <a href="tel:116123"><b>116 123</b></a>' },
    IE: { lines: ['<b>Samaritans</b>: call <a href="tel:116123">116 123</a>, free and any time'], emergency: "112 or 999", short: 'call Samaritans on <a href="tel:116123"><b>116 123</b></a>' },
    AU: { lines: ['<b>Lifeline</b>: call <a href="tel:131114">13 11 14</a>, any time'], emergency: "000", short: 'call Lifeline on <a href="tel:131114"><b>13 11 14</b></a>' },
    XX: { lines: [], emergency: "", short: "" },
  };
  function guessCountry() {
    try { const saved = localStorage.getItem("tomodachi-country"); if (saved && SUPPORT[saved]) return saved; } catch {}
    const langs = navigator.languages || [navigator.language || ""];
    for (const l of langs) { const m = /-([A-Z]{2})$/i.exec(l); if (m && SUPPORT[m[1].toUpperCase()]) return m[1].toUpperCase(); }
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    if (tz.startsWith("Australia/")) return "AU";
    if (tz === "Europe/London") return "GB";
    if (tz === "Europe/Dublin") return "IE";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)/.test(tz)) return "CA";
    if (tz.startsWith("America/")) return "US";
    return "XX";
  }
  function renderSupport() {
    const c = $("supCountry").value || guessCountry(), S = SUPPORT[c];
    const world = '<b>Other countries:</b> <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> lists free helplines worldwide';
    $("supList").innerHTML = [...S.lines, world,
      `<b>In immediate danger:</b> call ${S.emergency ? `<a href="tel:${S.emergency.split(" ")[0]}">${S.emergency}</a> or ` : ""}your local emergency number`,
      "Your campus counseling center (add it below) or someone you trust"].map((x) => `<li>${x}</li>`).join("");
    $("careList").innerHTML = ["Reach out to a friend, family member or someone you trust today.",
      "Your campus counseling center is there for everyday stress, too.",
      S.short ? `If you're in crisis, ${S.short} any time. Elsewhere: <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.`
              : `If you're in crisis, find a free helpline at <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.`].map((x) => `<li>${x}</li>`).join("");
  }
  $("supCountry").value = guessCountry();
  $("supCountry").addEventListener("change", () => { try { localStorage.setItem("tomodachi-country", $("supCountry").value); } catch {} renderSupport(); });
  renderSupport();

  // ---------- Background follows the time of day ----------
  function updateBackdrop() {
    const hr = new Date().getHours();
    const t = document.body.classList.contains("theme-dark") ? "night" : hr >= 20 || hr < 6 ? "night" : (hr >= 17 || hr < 8) ? "sunset" : "day";
    $("backdrop").dataset.time = t;
  }
  updateBackdrop();
  setInterval(updateBackdrop, 60000);

  // ---------- 8-bit mode ----------
  const RETRO_KEY = "tomodachi-retro";
  function isRetro() { return document.body.classList.contains("retro"); }
  function setRetro(on, announce) {
    document.body.classList.toggle("retro", on);
    document.documentElement.classList.toggle("retro", on);
    $("retroBtn").setAttribute("aria-pressed", String(on));
    try { localStorage.setItem(RETRO_KEY, on ? "1" : "0"); } catch {}
    fitDevice();
    if (announce) { toast(on ? "🕹️ 8-bit mode ON" : "✨ Back to HD"); sfx("level"); }
    if (state) render();
  }
  $("retroBtn").addEventListener("click", () => setRetro(!isRetro(), true));
  $("view-stats").addEventListener("click", (e) => { if (e.target.closest("#retroChip")) setRetro(!isRetro(), true); });
  try { if (localStorage.getItem(RETRO_KEY) === "1") setRetro(true, false); } catch {}

  // ---------- Fit the egg to the window ----------
  // Phones (portrait): zoom in so the screen fills the width with a thin sliver of shell around it,
  // stretch the screen to use the full height, and keep the token buttons just below it.
  // Everywhere else: show the whole egg, scaled to fit.
  const isPhoneView = (vw, vh) => vw <= 620 && vh >= vw * 1.15;
  function fitDevice() {
    const wrap = $("deviceWrap"), scr = $("screen");
    const vw = window.visualViewport ? visualViewport.width : innerWidth;
    const vh = window.visualViewport ? visualViewport.height : innerHeight;
    const phone = isPhoneView(vw, vh);
    document.documentElement.classList.toggle("phone", phone);
    scr.style.height = "";
    scr.style.removeProperty("--stage-h"); scr.style.removeProperty("--meter-gap");
    wrap.style.left = wrap.style.top = wrap.style.transformOrigin = "";
    if (!phone) {
      const k = Math.min((vw - 8) / wrap.offsetWidth, (vh - 8) / wrap.offsetHeight);
      wrap.style.transform = `translate(-50%, -50%) scale(${k})`;
      return;
    }
    wrap.style.transform = "none";
    const W = wrap.getBoundingClientRect(), F = wrap.querySelector(".faceplate").getBoundingClientRect();
    const B = wrap.querySelector(".buttons").getBoundingClientRect(), S = scr.getBoundingClientRect();
    const side = 12, topGap = 12, botGap = 16;
    const k = vw / (F.width + 2 * side);
    const rest = B.bottom - F.top - S.height; // faceplate border + gap + token buttons
    const h = Math.max(380, vh / k - topGap - rest - botGap), extra = Math.max(0, h - S.height);
    scr.style.height = h + "px";
    // use the extra height on Home: a taller room first, then roomier meter rows
    const stageExtra = Math.min(90, extra * 0.6), gapExtra = Math.min(10, (extra - stageExtra) / 5);
    scr.style.setProperty("--stage-h", 215 + stageExtra + "px");
    scr.style.setProperty("--meter-gap", 7 + gapExtra + "px");
    wrap.style.left = wrap.style.top = "0";
    wrap.style.transformOrigin = "0 0";
    wrap.style.transform = `scale(${k}) translate(${-(F.left - W.left - side)}px, ${-(F.top - W.top - topGap)}px)`;
    renderPetSpot();
    if (typeof placeTrash === "function") placeTrash();
  }
  addEventListener("resize", fitDevice);
  if (window.visualViewport) visualViewport.addEventListener("resize", fitDevice);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDevice);
  fitDevice();

  // ---------- Loop ----------
  tick();
  render();
  setInterval(() => { tick(); render(); }, SPEED > 1 ? 1000 : 15000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { tick(); render(); pullOnOpen(); }
    else pushSave(true);
  });
  setInterval(() => { if (state && state.timer) { checkTimer(); updateTimerUI(); } }, 1000);
  pullOnOpen();
  groupPush(true); groupFetch(true);
  checkGifts(true);
  trashRoll();
  { const dc = new URLSearchParams(location.search).get("dorm"); if (dc && state) { history.replaceState(null, "", location.pathname); visitDorm(dc); } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { groupPush(false); groupFetch(false); } });
})();
