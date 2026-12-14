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
- Feeding earns XP and ⭐ points worth 10% of the token (a +12 token gives 1 ⭐; new students start with 50). Level up for bonus points.
- If any need hits zero, ❤️ Vitality starts dropping. At zero your student burns out and can recover at the health center: you keep your room, pets and style, but lose your streak and some points.
- Needs drain at a quarter speed from 11pm to 7am (sleep mode).
- Survive a week per year: Freshman → Sophomore → Junior → Senior → Graduate (day 28).

Tokens are small (+5 to +15), so keeping your student healthy takes several real actions in every category each day. Each action has a cooldown so tokens stay tied to real effort.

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

## Stats
Report card, weekly balance GPA and mood strip, sound on/off, and ☁️ **cloud save**: turn it on to get a 12-character code, then enter that code on another device (or on the welcome screen) to load the same student. Without cloud save, progress lives in one browser.

Add `?debug` to the URL to run time 120x faster for testing.

## Project layout
- `public/index.html`: the whole game (HTML, CSS and JavaScript in one file)
- `public/sw.js`, `public/manifest.webmanifest`, `public/icons/`: installable app (PWA) and offline support
- `public/fonts/`: bundled Baloo 2 and Nunito fonts (SIL Open Font License)
- `src/worker.js`: Cloudflare Worker for `/api/save/:code` (cloud save), stored in Workers KV
- `wrangler.jsonc`: Worker config: serves `public/`, runs the Worker only for `/api/*`, binds the `SAVES` KV namespace

## Deploy
If the `tomodachi-college` Worker is connected to this repo (Workers Builds), every push to `main` deploys automatically.
To deploy by hand: `npx wrangler deploy`.
