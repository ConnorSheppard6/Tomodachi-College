# Tomodachi-College
Digital College student you care for through real world actions.

## How to play
- Name your student and pick a major, then customize their look on the 👕 **Style** screen (skin, hair, hair color, eyes, hoodie, accessory, and the device's shell color). You can change it anytime.
- Your student has three needs that drain over real time, even when the page is closed:
  - 📚 **Study/Work**: classes, homework, your job
  - 💬 **Social**: friends, family, community
  - 🍎 **Health**: physical and mental
- Press the 📚 Study, 💬 Social or 🍎 Health button on the bottom of the device to open that category.
  - Log something you really did to earn a token of that kind.
  - Press **Feed** to give a token to your student. The badge on each button shows how many you have.
  - After eating, your student acts it out: 📚 reads a book and gets an idea, 💬 waves hello, 🍎 does jumping jacks.
- Every token you feed also earns ⭐ points (new students start with 50). Spend them in the 🛍️ **Shop** on furniture for the room, new styles (sunglasses, cat ears, flower crown, royal crown) and pets (goldfish, hamster, bunny, puppy). Bought items can be shown or hidden anytime.
- If any need hits zero, ❤️ Vitality starts dropping. At zero Vitality your student burns out.
- Survive a week per year: Freshman → Sophomore → Junior → Senior → Graduate (day 28).

Each action has a cooldown so tokens stay tied to real effort. Progress is saved in your browser.

Add `?debug` to the URL to run time 120x faster for testing.

## Project layout
- `public/index.html`: the whole game (HTML, CSS and JavaScript in one file)
- `wrangler.jsonc`: Cloudflare config that serves `public/` from the `tomodachi-college` Worker

## Deploy
If the `tomodachi-college` Worker is connected to this repo (Workers Builds), every push to `main` deploys automatically.
To deploy by hand: `npx wrangler deploy`.
