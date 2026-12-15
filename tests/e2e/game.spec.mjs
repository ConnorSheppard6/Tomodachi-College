// End-to-end tests of the main game loops. Run: npx playwright test
import { test, expect } from "@playwright/test";

const SAVE = "tomodachi-college-v1";
const getState = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), SAVE);
const setState = (page, fn) => page.evaluate(([k, src]) => {
  const s = JSON.parse(localStorage.getItem(k)); new Function("s", src)(s); localStorage.setItem(k, JSON.stringify(s));
}, [SAVE, fn]);

async function newStudent(page, name = "Connor") {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#projectHome")).toBeVisible();
  await expect(page.locator("#projectHome")).toContainText("Connor Sheppard");
  await page.click("#homePlay");
  await page.fill("#nameInput", name);
  await page.click("#startBtn");
  await setState(page, "s.tour = true");
  await page.reload();
  return errors;
}

test("log an action and see the meter rise", async ({ page }) => {
  const errors = await newStudent(page);
  await setState(page, "s.meters.health = 40");
  await page.reload();
  await page.click('.btn-round[data-cat="health"]');
  await page.click('.act[data-id="water"]');
  await expect(page.locator("#feedBtn")).toContainText("Log & feed 1 action");
  await page.click("#feedBtn");
  await expect.poll(async () => (await getState(page)).meters.health).toBeGreaterThan(40);
  expect((await getState(page)).points).toBeGreaterThan(50);
  expect(errors).toEqual([]);
});

test("daily limits stop repeats of the same action", async ({ page }) => {
  await newStudent(page);
  await page.click('.btn-round[data-cat="study"]');
  await page.click('.act[data-id="plan"]');
  await page.click("#feedBtn");
  await page.click('.btn-round[data-cat="study"]');
  await expect(page.locator('.act[data-id="plan"]')).toBeDisabled();
});

test("several actions are logged and fed with one tap", async ({ page }) => {
  await newStudent(page);
  await setState(page, "s.meters.health = 20; s.tokens = [{ cat: 'health', amt: 18, label: 'Workout ✓' }]");
  await page.reload();
  await page.click('.btn-round[data-cat="health"]');
  for (const id of ["water", "outside", "break"]) await page.click(`.act[data-id="${id}"]`);
  await page.click('.act[data-id="break"]'); // tap again to unselect
  await expect(page.locator(".act.sel")).toHaveCount(2);
  await expect(page.locator("#feedBtn")).toContainText("Log & feed 2 actions + 1 token");
  const amts = await page.evaluate(() => ["water", "outside"].map((id) => Number(document.querySelector(`.act[data-id="${id}"]`).dataset.amt)));
  await page.click("#feedBtn");
  await expect.poll(async () => (await getState(page)).tokens.length).toBe(0);
  const s = await getState(page);
  expect(Math.round(s.meters.health)).toBe(20 + 18 + amts[0] + amts[1]);
  const day = Object.values(s.days).pop();
  expect(day.acts.water).toBe(1);
  expect(day.acts.outside).toBe(1);
  expect(day.acts.break || 0).toBe(0);
  expect(s.stats.fed).toBe(3);
});

test("schedule adds a class quest and a class nudge", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="today"]');
  await page.click("#schedEdit");
  await page.fill("#schBed", "23:30");
  await page.click("#addClass");
  await page.fill(".sch-row .sch-name", "Calc II");
  await page.fill(".sch-row .sch-time", "23:59");
  await page.evaluate(() => document.querySelectorAll(".sch-row .day").forEach((b) => b.click()));
  await page.click("#schedDone");
  await expect(page.locator("#schedCard")).toContainText("Calc II");
  await expect(page.locator("#questList")).toContainText("Go to your 1 class today");
  const s = await getState(page);
  expect(s.schedule.classes[0].d).toHaveLength(7);
});

test("campus event challenge can be claimed once", async ({ page }) => {
  await newStudent(page);
  // satisfy whichever event is running this week
  await page.click('.tab[data-view="today"]');
  const acts = await page.evaluate(() => [...document.querySelectorAll("#eventCard")].length);
  expect(acts).toBe(1);
  await setState(page, `const d = new Date(), p = (n) => String(n).padStart(2, "0"), k = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    const r = s.days[k] = s.days[k] || { study: 0, social: 0, health: 0, acts: {}, fed: 0, timers: 0, mood: null, claimed: [] }; for (const a of ["break","club","meal","quality","mind","exercise","outside","sleep","help","text","study30"]) r.acts[a] = 9;`);
  await page.reload();
  await page.click('.tab[data-view="today"]');
  const before = (await getState(page)).points;
  await page.click('#eventCard [data-claim="event"]');
  expect((await getState(page)).points).toBe(before + 50);
  await expect(page.locator('#eventCard [data-claim="event"]')).toHaveCount(0);
});

test("friends can visit a dorm and send one gift a day", async ({ page, browser }) => {
  await newStudent(page, "Connor");
  await page.click('.tab[data-view="today"]');
  await page.click("#makeDorm");
  await expect(page.locator("#friendsCard b.code")).toHaveText(/^[A-Z2-9]{6}$/);
  const code = (await getState(page)).dorm.code;

  const friend = await (await browser.newContext()).newPage();
  await newStudent(friend, "Maya");
  await friend.goto("/?dorm=" + code);
  await expect(friend.locator("#visit")).toBeVisible();
  await expect(friend.locator("#visitBody h2")).toContainText("Connor");
  await friend.click("#sendGift");
  await expect(friend.locator("#sendGift")).toBeDisabled();

  const before = (await getState(page)).points;
  await page.reload();
  await expect.poll(async () => (await getState(page)).points).toBe(before + 5);
});

test("graduation shows the yearbook and saves an image", async ({ page }) => {
  await newStudent(page);
  await setState(page, "s.createdAt = Date.now() - 29 * 86400000; s.lastTick = Date.now(); s.graduated = false");
  await page.reload();
  await expect(page.locator("#yearbook")).toBeVisible();
  await expect(page.locator("#ybBody")).toContainText("days of college");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#ybSave")]);
  expect(dl.suggestedFilename()).toBe("Connor-yearbook.png");
  await page.click("#ybClose");
  await page.click('.tab[data-view="stats"]');
  await expect(page.locator("#ybOpen")).toBeVisible();
});

test("class challenge shows trends and exports CSV", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="help"]');
  await page.click(".g-create summary");
  await page.fill("#gName", "PSYC 101");
  await page.click("#gCreate");
  await expect(page.locator(".gh-col")).toHaveCount(6);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#gCsv")]);
  expect(dl.suggestedFilename()).toMatch(/^class-[A-Z2-9]{6}-.*\.csv$/);
});

test("8-bit and lite modes switch on and persist", async ({ page }) => {
  await newStudent(page);
  await page.click("#retroBtn");
  await expect(page.locator("body")).toHaveClass(/retro/);
  await page.click('.tab[data-view="stats"]');
  // lite mode may already be on by itself on a slow machine, so check that the switch flips it
  const wasLite = await page.evaluate(() => document.body.classList.contains("lite"));
  await page.click('[data-set="lite"]');
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/retro/);
  expect(await page.evaluate(() => document.body.classList.contains("lite"))).toBe(!wasLite);
});

test("support lines follow the chosen country", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="help"]');
  await page.selectOption("#supCountry", "GB");
  await expect(page.locator("#supList")).toContainText("116 123");
  await page.selectOption("#supCountry", "AU");
  await expect(page.locator("#supList")).toContainText("13 11 14");
});

test("achievements unlock and fill the trophy shelf", async ({ page }) => {
  await newStudent(page);
  await expect(page.locator("#trophyShelf")).not.toHaveClass(/on/);
  await setState(page, "s.stats.fed = 3; s.bestStreak = 8");
  await page.reload();
  await expect(page.locator("#trophyShelf")).toHaveClass(/on/);
  await expect(page.locator("#trophyCups > g")).toHaveCount(2);
  const s = await getState(page);
  expect(Object.keys(s.achievements).sort()).toEqual(["fed1", "streak7"]);
  await page.locator("#trophyShelf").click();
  await expect(page.locator("#view-stats")).toBeVisible();
  await expect(page.locator("#achCard .ach.on")).toHaveCount(2);
});

test("friends leaderboard, buddy streak and studying together", async ({ page, browser }) => {
  const today = `const d = new Date(), p = (n) => String(n).padStart(2, "0"), k = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    s.days[k] = { study: 1, social: 1, health: 1, acts: {}, fed: 0, timers: 0, mood: null, claimed: [] };`;
  await newStudent(page, "Connor");
  await setState(page, today);
  await page.reload();
  await page.click('.tab[data-view="today"]');
  await page.click("#makeDorm");
  await expect(page.locator("#coopStart")).toBeVisible();
  await page.click("#coopStart");
  await expect(page.locator("#friendsCard .coop-on")).toContainText("Studying together");
  const code = (await getState(page)).dorm.code;

  const friend = await (await browser.newContext()).newPage();
  await newStudent(friend, "Maya");
  await setState(friend, today);
  await friend.goto("/?dorm=" + code);
  await expect(friend.locator("#visitBody")).toContainText("1-day buddy streak");
  await friend.click('#visitBody [data-join]');
  await expect.poll(async () => { const t = (await getState(friend)).timer; return t && t.coop.with; }).toBe("Connor");
  await friend.click('.tab[data-view="today"]');
  await expect(friend.locator(".lb-row")).toHaveCount(2);
  await expect(friend.locator(".lb-row").first()).toContainText("1/7");
  await expect(friend.locator(".lb-buddy")).toContainText("1");

  // finish both timers and collect the study-together bonus
  for (const pg of [page, friend]) {
    const before = (await getState(pg)).points;
    await setState(pg, "s.timer.endsAt = Date.now() - 1000");
    await pg.reload();
    await expect.poll(async () => (await getState(pg)).stats.coop || 0).toBe(1);
    expect((await getState(pg)).points).toBeGreaterThan(before);
  }
});

test("wallpapers can be bought, switched and are seen by visiting friends", async ({ page, browser }) => {
  await newStudent(page);
  await setState(page, "s.points = 500");
  await page.reload();
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-shop="wallpaper"]');
  await expect(page.locator('[data-wall="wpclassic"]')).toHaveText("Using ✓");
  await page.click('[data-buy="wpbrick"]');
  expect((await getState(page)).wallpaper).toBe("wpbrick");
  expect(await page.evaluate(() => document.querySelector("#scene .wall").style.fill)).toContain("wpG-wpbrick");
  await page.click('[data-wall="wpclassic"]');
  expect((await getState(page)).wallpaper).toBe(null);
  expect(await page.evaluate(() => document.querySelector("#scene .wall").style.fill)).toBe("");
  await page.click('[data-wall="wpbrick"]');

  await page.click('.tab[data-view="today"]');
  await page.click("#makeDorm");
  await expect(page.locator("#friendsCard b.code")).toHaveText(/^[A-Z2-9]{6}$/);
  const code = (await getState(page)).dorm.code;
  const friend = await (await browser.newContext()).newPage();
  await newStudent(friend, "Maya");
  await friend.goto("/?dorm=" + code);
  await expect(friend.locator("#visit")).toBeVisible();
  expect(await friend.evaluate(() => document.querySelector("#visitBody .wall").style.fill)).toContain("wpG-wpbrick");
});

test("only one pet shows, right next to the student, and friends see the same pet", async ({ page, browser }) => {
  await newStudent(page);
  const shown = () => page.evaluate(() => [...document.querySelectorAll("#scene .pet-spot")].filter((e) => e.style.display !== "none").map((e) => e.dataset.spot));
  expect(await shown()).toEqual(["cat"]);
  await setState(page, "s.points = 1000");
  await page.reload();
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-shop="pet"]');
  await page.click('[data-buy="puppy"]');
  await page.click('[data-buy="bunny"]');
  expect(await shown()).toEqual(["bunny"]);
  await page.click('[data-showpet="puppy"]');
  expect(await shown()).toEqual(["puppy"]);
  await expect(page.locator('[data-showpet="puppy"]')).toHaveText("Out with you ✓");
  // the pet stands beside the student, touching the same floor line
  await page.click('.tab[data-view="home"]');
  await page.waitForTimeout(100);
  const near = await page.evaluate(() => {
    const p = document.querySelector('#scene .pet-spot[data-spot="puppy"]').getBoundingClientRect(), c = document.getElementById("pet").getBoundingClientRect();
    return { gap: Math.min(Math.abs(p.left - c.right), Math.abs(c.left - p.right)), floor: Math.abs(p.bottom - c.bottom), h: c.height };
  });
  expect(near.gap).toBeLessThan(near.h * 0.25);
  expect(near.floor).toBeLessThan(near.h * 0.12);
  // tap again to put the pet away
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-showpet="puppy"]');
  expect(await shown()).toEqual([]);
  await page.click('[data-showpet="puppy"]');

  await page.click('.tab[data-view="today"]');
  await page.click("#makeDorm");
  await expect(page.locator("#friendsCard b.code")).toHaveText(/^[A-Z2-9]{6}$/);
  const code = (await getState(page)).dorm.code;
  const friend = await (await browser.newContext()).newPage();
  await newStudent(friend, "Maya");
  await friend.goto("/?dorm=" + code);
  await expect(friend.locator("#visit")).toBeVisible();
  expect(await friend.evaluate(() => [...document.querySelectorAll("#visitBody .pet-spot")].filter((e) => e.style.display !== "none").map((e) => e.dataset.spot))).toEqual(["puppy"]);
});

test("trash piles show up over time and cleaning one gives a star", async ({ page }) => {
  await newStudent(page);
  // make every 15% roll succeed, then pretend 16 minutes passed (3 rolls)
  await page.addInitScript(() => { Math.random = () => 0.05; });
  await setState(page, "s.trashRollAt = Date.now() - 16 * 60000; s.trash = []");
  await page.reload();
  await expect(page.locator("#scene .trash")).toHaveCount(3);
  const before = (await getState(page)).points;
  await page.locator("#scene .trash").first().click();
  await expect(page.locator("#scene .trash")).toHaveCount(2);
  const s = await getState(page);
  expect(s.points).toBe(before + 1);
  expect(s.trash).toHaveLength(2);
  expect(s.stats.cleaned).toBe(1);
  // never more than 3 at once
  await setState(page, "s.trashRollAt = Date.now() - 60 * 60000");
  await page.reload();
  await expect(page.locator("#scene .trash")).toHaveCount(3);
});

test("no trash appears when the rolls miss", async ({ page }) => {
  await newStudent(page);
  await page.addInitScript(() => { Math.random = () => 0.5; });
  await setState(page, "s.trashRollAt = Date.now() - 30 * 60000; s.trash = []");
  await page.reload();
  await page.waitForTimeout(300);
  await expect(page.locator("#scene .trash")).toHaveCount(0);
});

test("petting a pet doesn't leave a focus ring around it", async ({ page }) => {
  await newStudent(page);
  const cat = page.locator('#scene [data-pet="cat"]');
  await cat.click();
  expect(await page.evaluate(() => document.activeElement.closest && !!document.activeElement.closest("#scene"))).toBe(false);
  const outline = await cat.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).toBe("none");
  // keyboard users can still reach and pet it
  await cat.focus();
  await page.keyboard.press("Enter");
  expect((await getState(page)).days[Object.keys((await getState(page)).days).pop()].pets.cat).toBe(true);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("the screen fills the width and the token buttons stay visible", async ({ page }) => {
    await newStudent(page);
    expect(await page.evaluate(() => document.documentElement.classList.contains("phone"))).toBe(true);
    const r = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      const f = box(".faceplate"), b = box(".buttons"), brand = box(".brand");
      return { left: f.left, right: innerWidth - f.right, top: f.top, btnBottom: b.bottom, brandBottom: brand.bottom, h: innerHeight };
    });
    expect(r.left).toBeLessThan(20);           // only a sliver of shell at the sides
    expect(r.right).toBeLessThan(20);
    expect(r.top).toBeLessThan(20);            // and at the top: the logo and keychain are off screen
    expect(r.brandBottom).toBeLessThanOrEqual(0);
    expect(r.btnBottom).toBeLessThanOrEqual(r.h); // the token buttons are on screen
    await page.click('.btn-round[data-cat="health"]');
    await expect(page.locator("#sheet")).toBeVisible();
  });
});

test("one head item and one face item can be worn together", async ({ page }) => {
  await newStudent(page);
  await setState(page, "s.points = 1000; s.look.extra = 'glasses'; delete s.look.head; delete s.look.face");
  await page.reload();
  // an older save's single accessory moves into the right slot
  expect((await getState(page)).look).toMatchObject({ head: "none", face: "glasses" });
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-shop="style"]');
  await page.click('[data-buy="crown"]');
  expect((await getState(page)).look).toMatchObject({ head: "crown", face: "glasses" });
  await page.click('[data-buy="sunglasses"]');
  expect((await getState(page)).look).toMatchObject({ head: "crown", face: "sunglasses" });
  await expect(page.locator('[data-wear="crown"]')).toHaveText("Wearing ✓");
  await expect(page.locator('[data-wear="sunglasses"]')).toHaveText("Wearing ✓");
  // both show on the student
  expect(await page.locator("#pet .extra-head polygon").count()).toBeGreaterThan(0);
  expect(await page.locator("#pet .extra-face rect").count()).toBeGreaterThan(0);
  // the Style screen has a Head row and a Face row
  await page.click('.tab[data-view="style"]');
  await page.click('#styleOptions [data-k="head"][data-v="none"]');
  expect((await getState(page)).look).toMatchObject({ head: "none", face: "sunglasses" });
  await expect(page.locator('#styleOptions [data-k="face"][data-v="glasses"]')).toBeVisible();
});

test("the secret code in the dorm-code box gives 999 stars", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="today"]');
  const before = (await getState(page)).points;
  await page.fill("#visitCode", "stars999");
  await page.click("#visitBtn");
  await expect.poll(async () => (await getState(page)).points).toBe(before + 999);
  // a wrong 8-character code does nothing
  await page.fill("#visitCode", "STARS998");
  await page.click("#visitBtn");
  await page.waitForTimeout(300);
  expect((await getState(page)).points).toBe(before + 999);
});

test("mystery boxes can give box-exclusive items that the shop doesn't sell", async ({ page }) => {
  await newStudent(page);
  await setState(page, "s.points = 500");
  await page.reload();
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-shop="style"]');
  const unicornCard = page.locator(".item-card", { hasText: "Unicorn Horn" });
  await expect(unicornCard.locator(".box-only")).toBeDisabled();
  // a lucky roll: the box gives an exclusive
  await page.evaluate(() => { Math.random = () => 0.01; });
  await page.click('[data-shop="boost"]');
  await page.click('[data-buy="mystery"]');
  const s = await getState(page);
  const exclusives = ["halo", "unicorn", "devilhorns", "laurel", "propeller", "starshades", "monocle", "mask", "wpgalaxy"];
  const got = exclusives.filter((id) => s.owned[id]);
  expect(got).toHaveLength(1);
  expect(s.points).toBe(500 - 80);
});

test("clothes, new face wear and dorm decor can be bought and used", async ({ page }) => {
  await newStudent(page);
  await setState(page, "s.points = 2000");
  await page.reload();
  await page.click('.tab[data-view="shop"]');
  await page.click('[data-shop="clothes"]');
  await page.click('[data-buy="varsity"]');
  expect((await getState(page)).look.top).toBe("varsity");
  await page.click('[data-buy="dress"]');
  expect((await getState(page)).look.top).toBe("dress");
  await page.click('[data-wear="dress"]'); // take it off: back to the hoodie
  expect((await getState(page)).look.top).toBe("hoodie");
  await page.click('[data-shop="style"]');
  await page.click('[data-buy="beard"]');
  await page.click('[data-buy="crown"]');
  expect((await getState(page)).look).toMatchObject({ face: "beard", head: "crown" });
  await page.click('[data-shop="furniture"]');
  await page.click('[data-buy="neonbeer"]');
  await expect(page.locator('#scene [data-item="neonbeer"]')).toHaveClass(/on/);
  // the Style screen offers owned tops and locks the rest
  await page.click('.tab[data-view="style"]');
  await expect(page.locator('#styleOptions [data-k="top"][data-v="varsity"]')).toBeVisible();
  await expect(page.locator('#styleOptions .chip.locked[data-locked="suit"]')).toBeVisible();
});

test("mystery boxes open with an animation, and a free box comes every 2 days", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="today"]');
  await expect(page.locator("#freeBoxCard")).toContainText("ready");
  // make the roll land on the golden pet (the last entry of the weighted pool)
  await page.evaluate(() => { let n = 0; Math.random = () => (++n === 1 ? 0.01 : 0.999); });
  await page.locator("[data-freebox]").first().click({ force: true });
  await expect(page.locator("#lootbox")).toBeVisible();
  await expect(page.locator("#lootbox")).toHaveAttribute("data-stage", "closed");
  await page.click("#lootBoxBtn");
  await expect(page.locator("#lootbox")).toHaveAttribute("data-stage", "shaking");
  await expect(page.locator("#lootbox")).toHaveAttribute("data-stage", "open", { timeout: 4000 });
  await expect(page.locator("#lootPrize")).toContainText("LEGENDARY");
  await expect(page.locator("#lootPrize")).toContainText("Golden Phoenix");
  await page.click("#lootClose");
  await expect(page.locator("#lootbox")).toBeHidden();
  const s = await getState(page);
  expect(s.owned.phoenix).toBe(true);
  expect(s.activePet).toBe("phoenix");
  // the next free box is two days away
  await expect(page.locator("#freeBoxCard")).toContainText("48h");
  await setState(page, "s.freeBoxAt = Date.now() - 49 * 3600000");
  await page.reload();
  await page.click('.tab[data-view="today"]');
  await expect(page.locator("[data-freebox]").first()).toBeVisible();
});

test("closing all three daily rings gives a Perfect Day, and combos give bonus XP", async ({ page }) => {
  await newStudent(page);
  await setState(page, `s.stats.earned = 3; const d = new Date(), p = (n) => String(n).padStart(2, "0"), k = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    s.days[k] = { study: 3, social: 3, health: 1, acts: {}, fed: 0, timers: 0, mood: null, claimed: [], rings: ["study", "social"] };`);
  await page.reload();
  const before = await getState(page);
  await page.click('.btn-round[data-cat="health"]');
  await page.click('.act[data-id="water"]');
  await page.click('.act[data-id="outside"]');
  await page.click("#feedBtn");
  await expect(page.locator("#popBanner")).toContainText(/ring closed|COMBO/);
  await expect(page.locator("#celebrate")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#celebTitle")).toHaveText(/PERFECT DAY|LEVEL UP!/);
  const s = await getState(page);
  const day = Object.values(s.days).pop();
  expect(day.perfect).toBe(true);
  expect(day.rings.sort()).toEqual(["health", "social", "study"]);
  expect(s.points).toBeGreaterThanOrEqual(before.points + 25);
  // combo bonus: 2 actions -> +5 XP on top of the tokens and the Perfect Day XP
  expect(s.xp).toBeGreaterThan(before.xp + 30 + 5);
  await page.click("#celebrate");
});

test("the presentation deck: hub slide, takeaways and back, linked from the game", async ({ page }) => {
  await newStudent(page);
  await page.click('.tab[data-view="help"]');
  await expect(page.locator("a.presentation-link:not(.home-link)")).toHaveAttribute("href", "presentation.html");
  await page.goto("/presentation.html");
  await expect(page.locator("#home h1")).toHaveText("Connor Sheppard");
  await expect(page.locator("#solutionCard")).toHaveAttribute("href", "/?home");
  await page.click("#takeawaysCard");
  await expect(page.locator("#takeaways")).toBeVisible();
  await expect(page.locator("#home")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("#home")).toBeVisible();
});

test("a surprise box waits until a celebration is over", async ({ page }) => {
  await newStudent(page);
  await setState(page, `s.stats.earned = 3; const d = new Date(), p = (n) => String(n).padStart(2, "0"), k = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    s.days[k] = { study: 3, social: 3, health: 2, acts: {}, fed: 0, timers: 0, mood: null, claimed: [], rings: ["study", "social"] };`);
  await page.reload();
  await page.evaluate(() => { Math.random = () => 0.01; }); // every roll hits: a surprise gift after feeding
  await page.click('.btn-round[data-cat="health"]');
  await page.click('.act[data-id="water"]');
  await page.click("#feedBtn");
  await expect(page.locator("#celebrate")).toBeVisible({ timeout: 8000 });
  // for the next few seconds the celebration and the box are never on screen together
  for (let i = 0; i < 40; i++) {
    const both = await page.evaluate(() => !document.getElementById("celebrate").hidden && !document.getElementById("lootbox").hidden);
    expect(both).toBe(false);
    await page.waitForTimeout(200);
  }
  await expect(page.locator("#lootbox")).toBeVisible({ timeout: 6000 });
});

test("project home shows the required sections in order", async ({ page }) => {
  await page.goto("/?home");
  const heads = await page.locator("#projectHome h2").allTextContents();
  expect(heads.map((h) => h.toLowerCase())).toEqual(["the problem", "the solution", "did it work?"]);
  await expect(page.locator("#projectHome .ph-footer")).toHaveText("Connor Sheppard");
  await expect(page.locator('#projectHome a[href="presentation.html"]')).toBeVisible();
  await page.click("#homePlay");
  await expect(page.locator("#projectHome")).toBeHidden();
});
