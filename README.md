# Tomodachi-College
Digital College student you care for through real world actions.

## How to play
- Name your student and pick a major, then customize their look on the 👕 **Style** screen (skin, hair, hair color, eyes, hoodie, accessory, and the device's shell color). You can change it anytime.
- Your student has three needs that drain over real time, even when the page is closed:
  - 📚 **Study/Work**: classes, homework, your job
  - 💬 **Social**: friends, family, community
  - 🍎 **Health**: physical and mental
- Press the 📚 Study, 💬 Social or 🍎 Health button on the bottom of the device to open that category.
  - Log something you really did to earn a token of that kind, or start a ⏱️ timer (25-min focus, 15-min workout, 30-min phone-free hangout) that awards a +18 token when it finishes.
  - Press **Feed** to give a token to your student. The badge on each button shows how many you have.
  - After eating, your student acts it out: 📚 reads a book and gets an idea, 💬 waves hello, 🍎 does jumping jacks.
- Feeding earns XP equal to the token and ⭐ points worth 20% of it (+5 → 1, +10 → 2, +15 → 3; new students start with 50). Level up for bonus points.
- If any need hits zero, ❤️ Vitality starts dropping. At zero your student burns out and can recover at the health center: you keep your room, pets and style, but lose your streak and some points.
- Needs drain at a quarter speed from 11pm to 7am (sleep mode).
- Survive a week per year: Freshman → Sophomore → Junior → Senior → Graduate (day 28).

Tokens are small (+5 to +15), so keeping your student healthy takes several real actions in every category each day. Each action has a cooldown and a daily limit, so a balanced day beats grinding one thing:

| 📚 Study/Work | 💬 Social | 🍎 Health (body, mind, rest) |
|---|---|---|
| Went to class +12 (4/day) | Shared a meal with friends +12 (2/day) | Slept 7–9 hours +15 (1/day) |
| Focused study block +10 (5/day) | Quality time, phones away +12 (1/day) | Exercised or played a sport +12 (1/day) |
| Finished an assignment +15 (3/day) | Called or visited family +10 (1/day) | Ate a balanced meal +8 (3/day) |
| Office hours / tutoring +10 (2/day) | Club, team or campus event +15 (1/day) | Drank a glass of water +5 (6/day) |
| Worked a shift +15 (1/day) | Checked in on a friend +5 (3/day) | Walked or got outside +8 (2/day) |
| Planned tomorrow +5 (1/day) | Helped someone out +10 (2/day) | Took a real break +5 (3/day) |
| | | Meditated, journaled or therapy +10 (1/day) |
| | | Did a hobby just for fun +10 (1/day) |
| | | Stopped working on time +8 (1/day) |

Typing in something else gives +8, up to 3 times per category a day. Your student also speaks up if a day gets lopsided, like lots of work and no breaks.

## Daily features (📅 Today tab)
- **Streak** 🔥: a day counts when you log at least one action in every category. Streak Freezes 🧊 (Shop → Boosts, or mystery gifts) save it if you miss a day.
- **Daily gift**: a 7-day reward chain, with a mystery box on day 7.
- **Mood check-in**, three rotating **daily quests**, and a weekly quest.
- **Quick log** for your most-used actions.
- **Install** as an app and turn on **reminders**.
- Surprise gifts can drop after feeding, including a rare 😇 Halo. Seasonal items appear in their month (🎅 Santa Hat and snow in December).

## Shop
Spend ⭐ on:
- **Furniture**: bean bag, rainbow rug, neon heart, mini fridge, trophy, sun catcher, teddy plushie, lava lamp, skateboard, heart blanket, gaming chair, and a limited ⛄ window snowman (Dec–Jan)
- **Styles**: sunglasses, cat ears, flower crown, royal crown, star clips, party hat, heart shades, bucket hat, wizard hat, 🎅 Santa hat (December), plus premium peach, gold and galaxy device shells
- **Pets**: goldfish, hamster, bunny, puppy, snail, parakeet, turtle, owl, and the legendary 🐉 baby dragon
- **Boosts**: streak freeze, mystery box

Owned furniture and pets can be shown or hidden; styles and shells can be worn from the Shop or the Style screen.

Tap any pet (including the cat on the bed) to play with it: each one has its own reaction, sound and a little floating icon, and gives +1 ⭐ the first time you play with it each day. Tap your student for a giggle.

## Stats
Report card, weekly balance GPA and mood strip, sound on/off, and ☁️ **cloud save**: turn it on to get a 12-character code, then enter that code on another device (or on the welcome screen) to load the same student. Without cloud save, progress lives in one browser.

Add `?debug` to the URL to run time 120x faster for testing.

## Balance
Tokens are small (+5 to +15) and needs drain about 45–60 a day, so a healthy student takes roughly 4–6 real actions per category per day.

| Source | ⭐ Points | XP |
|---|---|---|
| Feeding a token | 20% of the token (1–4) | equal to the token |
| Daily quest | +15 each (3 a day) | +20 |
| Weekly quest (4 balanced days) | +80 | +60 |
| Balanced day (all 3 categories) | +10 | +20 |
| Daily gift chain (days 1–7) | 5, 8, 10, 12, 15, 20, mystery box | |
| Mystery box | 30–60, a streak freeze, or the rare Halo | |
| Surprise gift after feeding (12%) | 5–20 | |
| Playing with a pet | +1 per pet, once a day | |
| Level up | 10 + 5 × new level | |

Levels need 80 XP for level 2, then 40 more XP for each level after that.
Estimates: an engaged player (~15 actions/day, all quests) earns ~130 ⭐ a day, reaches level ~8 in a week and could buy the whole Shop in about 3 weeks. A casual player (~8 actions/day) earns ~65 ⭐ a day and takes about 6 weeks.
All values are constants near the top of the game script (`POINTS_PER_TOKEN`, `QUEST_REWARD`, `WEEK_REWARD`, `BALANCED_POINTS`, `GIFT_REWARDS`, `levelInfo`).

## Project layout
- `public/index.html`: the whole game (HTML, CSS and JavaScript in one file)
- `public/sw.js`, `public/manifest.webmanifest`, `public/icons/`: installable app (PWA) and offline support
- `public/fonts/`: bundled Baloo 2 and Nunito fonts (SIL Open Font License)
- `src/worker.js`: Cloudflare Worker for `/api/save/:code` (cloud save), stored in Workers KV
- `wrangler.jsonc`: Worker config: serves `public/`, runs the Worker only for `/api/*`, binds the `SAVES` KV namespace

## Deploy
If the `tomodachi-college` Worker is connected to this repo (Workers Builds), every push to `main` deploys automatically.
To deploy by hand: `npx wrangler deploy`.
