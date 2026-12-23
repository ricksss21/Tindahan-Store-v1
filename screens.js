// ==========================================================================
//  SCREENS  -  every page outside the store:
//  Menu, Options, Hub (Items / Customers / Shops / Missions), Day Setup, Receipt
// ==========================================================================

// which hub page is open (null = hub menu), shop category, item/promo category tabs
let tab = null;
let sub = null;
let icat = "junk";
let pcat = "junk";

// Switch to another screen:  show("menu")  show("hub")  show("setup")  show("summary") ...
function show(name) {
  document.body.classList.remove("ingame");
  $("#app").innerHTML = "";
  ({ menu, options, about, hub, setup, summary })[name]();
}

/* ===================== MAIN MENU ===================== */

function menu() {
  music("menu");
  $("#app").innerHTML = `<section class="screen menu mhome">
    <div class="mleft">${logoHTML()}<p class="tag">${CONFIG.tagline}</p>
      <button class="btn" id="go">Start Game</button>
      <button class="btn alt" id="op">Options</button>
      <button class="btn alt" id="ex">Exit</button>
      <button class="btn alt" id="rt">Rate Us</button></div>
    <div class="mflags" aria-hidden="true">${flagsHTML()}</div>
    <div class="mright">${storeHTML(`<div class="actor"><div class="cust">${cico(CONFIG.customers[0])}</div></div>`, "mini")}</div>
  </section>`;
  $("#go").onclick = () => {
    goFullscreen();
    tab = null;
    show("hub");
  };
  $("#ex").onclick = askExit;
  $("#rt").onclick = () => (location.href = navigator.onLine ? "https://tindahan-store-5.vercel.app/" : "rate.html");
  $("#op").onclick = () => show("options");
}

// hanging paper banderitas: a sagging string, creased flags, each swaying a little
function flagsHTML() {
  const colors = ["#e0433a", "#f7c325", "#2f9e6e", "#2f86d9", "#f27ba6"];
  let flags = "";
  for (let i = 0; i < 20; i++) {
    const y = i * 48;
    const c = colors[i % colors.length];
    const w = 38 + ((i * 7) % 9);
    flags += `<g transform="translate(14 ${y + 4})"><g class="flag" style="animation-delay:-${(i * 0.37) % 2.6}s">
      <path d="M0 0 Q${w / 2} 9 ${w} ${15 + (i % 3) * 3} Q${w / 2} 25 1 40 Q4 20 0 0Z" fill="${c}"/>
      <path d="M1 8 Q${w / 2} 16 ${w} ${15 + (i % 3) * 3} Q${w / 2} 25 1 40Z" fill="#000" opacity=".14"/>
      <path d="M2 3 Q${w / 2} 11 ${w - 4} ${15 + (i % 3) * 3}" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/></g></g>`;
  }
  let rope = "M14 0";
  for (let y = 0; y < 960; y += 48) rope += ` q5 24 0 48`;
  return `<svg viewBox="0 0 64 960" preserveAspectRatio="xMidYMin slice">${flags}<path d="${rope}" fill="none" stroke="#7a5535" stroke-width="2.5"/></svg>`;
}

function askReset() {
  const box = document.createElement("div");
  box.id = "resetbox";
  box.innerHTML = `<div class="rcard" role="alertdialog" aria-labelledby="rtitle"><b id="rtitle">Reset progress?</b>
    <p>Erase all progress and start at Day 1?</p>
    <div class="rbtns"><button class="rno">Cancel</button><button class="ryes">Yes</button></div></div>`;
  document.body.append(box);
  box.querySelector(".rno").onclick = () => box.remove();
  box.querySelector(".ryes").onclick = () => {
    box.remove();
    resetGame();
    show("menu");
  };
}

// your logo: put the picture at assets/tindahanstorelogo.png (the title sign shows until then)
const logoHTML = () =>
  `<img class="logo" src="assets/tindahanstorelogo.png" alt="${CONFIG.title}" onerror="this.outerHTML='<div class=&quot;sign big&quot;>${CONFIG.title}</div>'">`;

const menuBar = (id, title) =>
  `<header class="bar"><button class="btn sm" id="${id}">Back</button><b>${title}</b><span></span></header>`;

function askExit() {
  const box = document.createElement("div");
  box.id = "exitbox";
  box.innerHTML = `<div class="hang" role="dialog" aria-label="Exit game"><div class="board"><b>Sarado na?</b><p>Do you want to exit the game?</p>
    <div class="tags"><button class="tag-y">Yes</button><button class="tag-n">No</button></div></div></div>`;
  document.body.append(box);
  box.querySelector(".tag-n").onclick = () => box.remove();
  box.querySelector(".tag-y").onclick = () => {
    save();
    if (bgm) bgm.pause();
    window.close();
    // browsers may refuse to close the page, so show a goodbye screen
    box.innerHTML = `<div class="hang"><div class="board"><b>Salamat!</b><p>Your game is saved. You can close the app now.</p>
      <div class="tags"><button class="tag-n">Reopen</button></div></div></div>`;
    box.querySelector("button").onclick = () => {
      box.remove();
      music("menu");
    };
  };
}

/* ===================== OPTIONS ===================== */

const trackSelect = (id, screenName) => {
  const chosen = S.opts.track[screenName] !== undefined ? S.opts.track[screenName] : CONFIG.music[screenName];
  const list = [{ id: "", title: "No music" }, ...CONFIG.music.tracks];
  return `<div class="songs" id="${id}">${list
    .map((t) => `<button type="button" class="song ${(chosen || "") === t.id ? "on" : ""}" data-id="${t.id}"><i>${t.id ? "♪" : "✕"}</i>${t.title}</button>`)
    .join("")}</div>`;
};

const OPT = {
  storeName: () => `<div class="field">Change Store Name<div class="namerow"><input type="text" id="osn" maxlength="24" value="${escHTML(S.opts.storeName || "")}" placeholder="${CONFIG.storeName}"><button type="button" class="btn sm" id="osb">Change</button></div></div>`,
  mode: () => `<div class="field">Game Mode<div class="songs" id="modes">
      <button type="button" class="song ${S.opts.hint ? "on" : ""}" data-easy="1"><i>★</i>Easy Mode</button>
      <button type="button" class="song ${S.opts.hint ? "" : "on"}" data-easy=""><i>✎</i>Normal Mode</button></div>
      <small>Easy shows the change. Normal: compute it yourself and type it.</small></div>`,
  fps: () => `<div class="field">Smoothness (FPS)<div class="songs" id="fps">${[["low", "Smooth"], ["mid", "Balanced"], ["max", "Max"]]
    .map(([id, t]) => `<button type="button" class="song ${S.opts.fps === id ? "on" : ""}" data-fps="${id}">${t}</button>`)
    .join("")}</div></div>`,
  menuSong: () => `<div class="field">Menu song ${trackSelect("otm", "menu")}</div>`,
  gameSong: () => `<div class="field">Store song ${trackSelect("otg", "game")}</div><div class="np" id="np">${nowPlayingHTML()}</div>`,
  musicVolume: () => `<label>Music Volume <input type="range" id="om" min="0" max="1" step=".05" value="${S.opts.music}" style="--v:${S.opts.music * 100}%"></label>`,
  sfxVolume: () => `<label>Sound Effects <input type="range" id="os" min="0" max="1" step=".05" value="${S.opts.sfx}" style="--v:${S.opts.sfx * 100}%"></label>`,
  about: () => `<p><b>Developer:</b> ${CONFIG.about.developer}</p><p><b>Contact:</b> <a href="mailto:${CONFIG.about.contact}">${CONFIG.about.contact}</a></p>${CONFIG.about.lines.map((l) => `<p>${l}</p>`).join("")}`,
  reset: () => '<button class="btn sm alt" id="rs">Reset progress</button>',
};
const optItems = (ids) => ids.map((id) => (OPT[id] ? OPT[id]() : "")).join("");

// Options layout (tabs on the left), used by the main menu and the pause menu
let optSec = null;
function optLayout(inPause) {
  const hide = inPause ? ["storeName", "about", "reset"] : [];
  const secs = CONFIG.optionSections
    .map((s) => ({ ...s, items: s.items.filter((i) => !hide.includes(i)) }))
    .filter((s) => s.items.length);
  const cur = secs.find((s) => s.id === optSec) || secs[0];
  return `<div class="optlayout"><nav class="optnav">${secs.map((s) => `<button class="btn ${s.id === cur.id ? "" : "alt"}" data-sec="${s.id}">${s.label}</button>`).join("")}</nav>
    <div class="panel opt">${optItems(cur.items)}</div></div>`;
}
function bindTabs(redraw) {
  $$("[data-sec]").forEach((b) => (b.onclick = () => ((optSec = b.dataset.sec), redraw())));
}

function bindOpt() {
  const on = (sel, ev, fn) => $(sel) && ($(sel)[ev] = fn);
  const saveName = () => {
    S.opts.storeName = $("#osn").value.trim();
    $$(".sname").forEach((n) => (n.textContent = storeName()));
    save();
    toast("Store name saved!");
  };
  on("#osb", "onclick", saveName);
  on("#osn", "onkeydown", (e) => {
    if (e.key === "Enter") saveName();
  });
  on("#om", "oninput", (e) => {
    S.opts.music = +e.target.value;
    e.target.style.setProperty("--v", S.opts.music * 100 + "%");
    if (bgm) bgm.volume = S.opts.music;
    save();
  });
  on("#os", "oninput", (e) => {
    S.opts.sfx = +e.target.value;
    e.target.style.setProperty("--v", S.opts.sfx * 100 + "%");
    save();
  });
  $$("#modes .song").forEach(
    (b) =>
      (b.onclick = () => {
        S.opts.hint = !!b.dataset.easy;
        $$("#modes .song").forEach((o) => o.classList.toggle("on", o === b));
        save();
        if (typeof D !== "undefined" && D && D.phase === "pay") {
          D.given = 0;
          D.payNote = "";
          drawRegister();
        }
      }),
  );
  [["otm", "menu"], ["otg", "game"]].forEach(([id, scr]) =>
    $$(`#${id} .song`).forEach(
      (b) =>
        (b.onclick = () => {
          S.opts.track[scr] = b.dataset.id;
          $$(`#${id} .song`).forEach((o) => o.classList.toggle("on", o === b));
          save();
          music(musicScreen);
          refreshNowPlaying();
        }),
    ),
  );
  $$("#fps .song").forEach(
    (b) =>
      (b.onclick = () => {
        S.opts.fps = b.dataset.fps;
        $$("#fps .song").forEach((o) => o.classList.toggle("on", o === b));
        save();
        applyFps();
      }),
  );
  on("#rs", "onclick", () => {
    askReset();
  });
}

function options() {
  $("#app").innerHTML = `<section class="screen menu optpage locked-page">
    ${menuBar("ob", "Options")}
    <div class="scroll">${optLayout(false)}</div></section>`;
  bindTabs(options);
  bindOpt();
  $("#ob").onclick = () => show("menu");
}

function about() {
  const a = CONFIG.about;
  $("#app").innerHTML = `<section class="screen menu locked-page">
    ${menuBar("bk", "About us")}
    <div class="scroll"><div class="panel about"><p><b>Developer:</b> ${a.developer}</p>
      <p><b>Contact:</b> <a href="mailto:${a.contact}">${a.contact}</a></p>
      ${a.lines.map((l) => `<p>${l}</p>`).join("")}</div></div></section>`;
  $("#bk").onclick = () => show("options");
}

/* ===================== HUB: the page between days ===================== */

const heartsHTML = (id) => {
  const h = S.hearts[id] || 0;
  const full = Math.floor(h);
  const half = h > full ? 1 : 0;
  const { heartFull: f, heartEmpty: e } = CONFIG.icons;
  return f.repeat(full) + (half ? `<span class="half">${e}<i>${f}</i></span>` : "") + e.repeat(CONFIG.heartsToSuki - full - half);
};
const missionProgress = (m) =>
  m.type === "suki" ? Object.values(S.hearts).filter((h) => h >= CONFIG.heartsToSuki).length : S.stats[m.type];

function checkMissions() {
  CONFIG.missions.forEach((m) => {
    if (!S.claimed[m.id] && missionProgress(m) >= m.target) {
      S.claimed[m.id] = 1;
      S.money += m.reward;
      toast(`Mission done: ${m.text}  +${peso(m.reward)}`);
      sfx("coin");
    }
  });
}

function achievementProgress(customer, sold) {
  const a = (S.ach = S.ach || {});
  if (customer === "Marites") a.marites = (a.marites || 0) + 1;
  sold.forEach(([id, q, f]) => {
    if (P(id).cat === "candy") a.candy = (a.candy || 0) + q + f;
  });
  CONFIG.achievements.forEach((x) => {
    if (!a["done_" + x.id] && (a[x.id] || 0) >= x.target) {
      a["done_" + x.id] = 1;
      S.money += x.reward;
      toast(`Achievement: ${x.name}  +${peso(x.reward)}`);
    }
  });
}

function achievementsTab() {
  return CONFIG.achievements
    .map((x) => {
      const v = Math.min((S.ach || {})[x.id] || 0, x.target);
      return `<div class="mission ach ${v >= x.target ? "done" : ""}"><b>🏆 ${x.name}</b><small>${x.text}</small>
        <span>${v}/${x.target} | Reward ${peso(x.reward)}</span><div class="meter"><i style="width:${(v / x.target) * 100}%"></i></div></div>`;
    })
    .join("");
}

// chance that the next customer buys this item (they pick about 2 of their favourites)
function buyChance(id) {
  const m = CONFIG.marites.visitChance;
  const group = (list, share) => list.reduce((t, c) => t + (c.wants.includes(id) ? Math.min(1, 2 / c.wants.length) : 0), 0) * (share / list.length);
  const all = CONFIG.customers;
  return (
    group(all.filter((c) => c.id === "Marites"), m) +
    group(all.filter((c) => c.special), CONFIG.specialChance) +
    group(all.filter((c) => c.id !== "Marites" && !c.special), 1 - m - CONFIG.specialChance)
  );
}
const canPromo = (id) => buyChance(id) <= CONFIG.promoMaxChance;
// drop promos saved before this rule
const cleanPromos = () => Object.keys(S.promo).forEach((id) => canPromo(id) || delete S.promo[id]);

// category tabs (Junkfoods / Candy / Biscuit / Grocery / Drinks)
const pillsHTML = (current, attr) =>
  `<div class="pills">${CONFIG.categories.map((c) => `<button class="pill ${current === c.id ? "on" : ""}" data-${attr}="${c.id}">${c.emoji} ${c.label}</button>`).join("")}</div>`;

/* ----- Items tab: add to cart, then buy ----- */

const cart = {}; // product id -> quantity
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + P(id).cost * q, 0);

function cartHTML() {
  const rows = Object.entries(cart)
    .map(([id, q]) => `<button class="tchip" data-uncart="${id}">${P(id).name} x${q} ${peso(P(id).cost * q)} ✕</button>`)
    .join("");
  return `<div class="cartbar"><div class="cartlist">${rows || "Your cart is empty. Add items first."}</div>
    <div class="cartact"><b>🛒 Total ${peso(cartTotal())}</b><button class="btn sm" id="checkout" ${rows ? "" : "disabled"}>Buy</button></div></div>`;
}

function productCard(p) {
  const locked = !sellable(p);
  return `<div class="card ${locked ? "locked" : ""}">${ico("products", p)}<h3>${p.name}</h3>
    <small>Buy ${peso(p.cost)} / Sell ${peso(p.price)}</small><div>In stock: <b>${S.stock[p.id] || 0}</b>${cart[p.id] ? ` · In cart: <b>${cart[p.id]}</b>` : ""}</div>
    ${locked ? `<small class="need">🔒 Needs ${coolerFor(p).name} (Shops &gt; Store)</small>` : ""}
    <div class="row">
      <button class="btn sm" ${locked ? "disabled" : ""} data-add="${p.id}" data-n="1">+1 (${peso(p.cost)})</button>
      <button class="btn sm" ${locked ? "disabled" : ""} data-add="${p.id}" data-n="5">+5 (${peso(p.cost * 5)})</button>
    </div></div>`;
}

function itemsTab() {
  const list = CONFIG.products.filter((p) => p.cat === icat);
  let body;
  if (icat === "drink") {
    body = CONFIG.drinkTypes
      .map((d) => {
        const ps = list.filter((p) => p.dcat === d.id);
        const cl = coolerFor(ps[0]);
        return `<h3 class="typehead">${d.label} <small>${S.owned[cl.id] ? "✔ " : "🔒 "}${cl.name}</small></h3>
          <div class="grid">${ps.map(productCard).join("")}</div>`;
      })
      .join("");
  } else {
    body = `<div class="grid">${list.map(productCard).join("")}</div>`;
  }
  return pillsHTML(icat, "icat") + body + cartHTML();
}

/* ----- Customers tab ----- */

function customersTab() {
  return `<div class="grid">${CONFIG.customers
    .map((c) => {
      const suki = (S.hearts[c.id] || 0) >= CONFIG.heartsToSuki;
      const wants = c.wants.map((id) => `<span title="${P(id).name}">${ico("products", P(id))}</span>`).join("");
      return `<div class="card">${cico(c)}<h3>${c.name} ${suki ? '<span class="suki">SUKI</span>' : ""}</h3>
        <div class="hearts">${heartsHTML(c.id)}</div><small>Usually buys</small><div class="wants">${wants}</div></div>`;
    })
    .join("")}</div>`;
}

/* ----- Store Mission ----- */

const storeOpen = () => {
  const m = CONFIG.storeMission;
  return m.lock === "open" || (m.lock !== "closed" && S.day >= m.unlockDay);
};

const SMs = () => CONFIG.storeMission.missions;
const rewardText = (r) => (r.shop ? SI(r.shop).name : `${peso(r.money)} money`);

// random items and rewards are rolled once per mission, then saved
function storeData() {
  S.smx = S.smx || {};
  SMs().forEach((m) => {
    if (S.smx[m.id]) return;
    const d = { n: 0 };
    if (m.type === "sell") d.item = m.item === "random" || !P(m.item) ? pick(CONFIG.products.filter(sellable)).id : m.item;
    const owned = (r) => r.shop && S.owned[r.shop];
    d.reward = m.reward.random ? pick(m.reward.random.filter((r) => !owned(r))) || { money: 1000 } : m.reward;
    S.smx[m.id] = d;
    save();
  });
  return S.smx;
}

function storeProgress(customer, sold) {
  if (!storeOpen()) return;
  const all = storeData();
  SMs().forEach((m) => {
    const d = all[m.id];
    if (d.done) return;
    if (m.type === "serve" && customer === m.customer) d.n++;
    if (m.type === "sell") sold.forEach(([id, q, f]) => id === d.item && (d.n += q + f));
    if (d.n < m.target) return;
    d.n = m.target;
    d.done = 1;
    const r = d.reward;
    if (r.shop && !S.owned[r.shop]) {
      S.owned[r.shop] = 1;
      install(SI(r.shop));
    } else S.money += r.money || 1000;
    toast(`Store Mission done! +${rewardText(r)}`);
  });
}

function storemTab() {
  const all = storeData();
  const box = (m, i) => {
    const d = all[m.id];
    const who = m.type === "serve" ? CONFIG.customers.find((c) => c.id === m.customer) : null;
    const pic = who ? `<div class="smpic">${cico(who)}</div>` : `<div class="smpic">${ico("products", P(d.item))}</div>`;
    const text = who ? `Serve ${who.name} ${m.target}x` : `Sell ${P(d.item).name} ${m.target}x`;
    const r = d.reward;
    const rew = r.shop ? `${ico("shop", SI(r.shop))}<b>${SI(r.shop).name}</b>` : `<span class="coin">₱</span><b>${r.money} money</b>`;
    return `<div class="smbox ${d.done ? "done" : ""}">${pic}
      <div class="sminfo"><h3>Mission ${i + 1}</h3><p>${text}</p><progress max="${m.target}" value="${d.n}"></progress><small>${d.done ? "✔ Completed" : `${d.n} / ${m.target}`}</small></div>
      <div class="smreward"><small>Rewards:</small>${rew}</div></div>`;
  };
  return `<div class="smlist">${SMs().map(box).join("")}</div>`;
}

const chain = () =>
  `<svg class="chain" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 L200 46 M0 46 L200 4" fill="none" stroke="#4a2c2a" stroke-width="7" stroke-linecap="round" stroke-dasharray="11 9"/></svg>
  <svg class="lock" viewBox="0 0 30 34" aria-hidden="true"><path d="M7 16 V10 a8 8 0 0 1 16 0 V16" fill="none" stroke="#4a2c2a" stroke-width="4"/><rect x="3" y="15" width="24" height="17" rx="4" fill="#ffd54f" stroke="#4a2c2a" stroke-width="3"/><circle cx="15" cy="23" r="3" fill="#4a2c2a"/></svg>`;

/* ----- Missions tab ----- */

function missionsTab() {
  return CONFIG.missions
    .map((m) => {
      const v = Math.min(missionProgress(m), m.target);
      return `<div class="mission ${S.claimed[m.id] ? "done" : ""}"><b>${m.text}</b>
        <span>${v}/${m.target} | Reward ${peso(m.reward)}</span><div class="meter"><i style="width:${(v / m.target) * 100}%"></i></div></div>`;
    })
    .join("");
}

/* ----- Shops tab ----- */

function coolerCard(it) {
  const drinks = CONFIG.products
    .filter((p) => it.sells.includes(p.dcat))
    .map((p) => `<span title="${p.name}">${ico("products", p)}</span>`)
    .join("");
  return `<div class="card ${S.owned[it.id] ? "on" : ""}">${ico("shop", it)}<h3>${it.name}</h3><small>${it.desc}</small><div class="wants">${drinks}</div>
    ${S.owned[it.id] ? '<span class="suki">IN STORE</span>' : `<div class="row"><button class="btn sm" data-shopbuy="${it.id}">Buy ${peso(it.price)}</button></div>`}</div>`;
}

function shopCard(it) {
  if (it.type === "cooler") return coolerCard(it);
  const swatches = it.options
    ? `<div class="swatches">${it.options
        .map(
          (c) =>
            `<button class="swbtn ${colorOf(it).id === c.id ? "on" : ""}" data-color="${it.id}:${c.id}"><i style="background:${c.main}"></i>${c.label}</button>`,
        )
        .join("")}</div>`
    : "";
  let action;
  if (!S.owned[it.id]) action = `<button class="btn sm" data-shopbuy="${it.id}">Buy ${peso(it.price)}</button>`;
  else if (isOn(it)) action = `<button class="btn sm alt" data-uninstall="${it.id}">Remove</button>`;
  else action = `<button class="btn sm" data-install="${it.id}">Install</button>`;
  return `<div class="card ${isOn(it) ? "on" : ""}">${ico("shop", it)}<h3>${it.name}</h3><small>${it.desc}</small>
    ${isOn(it) ? '<span class="suki">INSTALLED</span>' : ""}${swatches}<div class="row">${action}</div></div>`;
}

function shopsTab() {
  const cat = SH.categories.find((c) => c.id === sub);
  if (!cat) {
    // list of shop categories
    return `<div class="grid">${SH.categories
      .map((c) => {
        const inCat = SH.items.filter((i) => c.types.some((t) => t.id === i.type));
        return `<button class="card cat" data-sub="${c.id}">${ico("shop", { id: "cat-" + c.id, emoji: c.emoji })}<h3>${c.label}</h3><small>${c.note}</small>
          <b>${inCat.length ? `Owned ${inCat.filter((i) => S.owned[i.id]).length} / ${inCat.length}` : "Coming Soon..."}</b></button>`;
      })
      .join("")}</div>`;
  }
  if (cat.id === "layout") return `<p class="soon">Coming Soon...</p>`;
  return cat.types
    .map(
      (t) =>
        `<h3 class="typehead">${t.label}</h3><div class="grid">${SH.items
          .filter((i) => i.type === t.id)
          .map(shopCard)
          .join("")}</div>`,
    )
    .join("");
}

/* ----- The hub itself ----- */

function hub() {
  const bar = `<header class="bar"><button class="btn sm alt" id="back">${tab ? "Back" : "Menu"}</button><b>Day ${S.day}</b><b class="money">${peso(S.money)}</b></header>`;

  if (!tab) {
    const buttons = ["items", "customers", "shops", "missions", "achievements"]
      .map((k) => `<button class="btn big" data-t="${k}">${CONFIG.labels[k]}</button>`)
      .join("");
    const open = storeOpen();
    const store = `<button class="btn big storem ${open ? "" : "locked"}" data-t="storem"><span>${CONFIG.labels.storem}</span>${open ? "" : chain()}</button>`;
    $("#app").innerHTML = `<section class="screen menu hubscreen locked-page">${bar}<div class="scroll">${logoHTML()}
      <div class="hubmenu">${buttons}${store}</div><button class="btn go" id="start">Start Day ${S.day}</button></div></section>`;
  } else if (tab === "shops") {
    const cat = SH.categories.find((c) => c.id === sub);
    $("#app").innerHTML = `<section class="screen locked-page">${bar}<h2 class="pagetitle">${cat ? cat.label : CONFIG.labels.shops}</h2><div class="scroll">
      <div class="shopwrap"><aside class="previewbox">${previewHTML()}</aside><div class="panel">${shopsTab()}</div></div></div></section>`;
  } else {
    const page = { items: itemsTab, customers: customersTab, missions: missionsTab, achievements: achievementsTab, storem: storemTab }[tab]();
    $("#app").innerHTML =
      `<section class="screen locked-page">${bar}<h2 class="pagetitle">${CONFIG.labels[tab]}</h2><div class="scroll"><div class="panel">${page}</div></div></section>`;
  }

  // redraw the page but keep the scroll position
  const refresh = () => {
    const y = $(".scroll")?.scrollTop || 0;
    hub();
    if ($(".scroll")) $(".scroll").scrollTop = y;
  };

  $("#back").onclick = () => {
    if (tab === "shops" && sub) sub = null;
    else if (tab) {
      tab = null;
      sub = null;
    } else return show("menu");
    hub();
  };
  if ($("#start")) $("#start").onclick = () => show("setup");

  $$("[data-t]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.t === "storem" && !storeOpen())
          return toast(CONFIG.storeMission.lock === "closed" ? "Store Mission is closed." : `Unlocks on Day ${CONFIG.storeMission.unlockDay}`);
        tab = b.dataset.t;
        sub = null;
        hub();
      }),
  );
  $$("[data-sub]").forEach(
    (b) =>
      (b.onclick = () => {
        sub = b.dataset.sub;
        hub();
      }),
  );
  $$("[data-icat]").forEach(
    (b) =>
      (b.onclick = () => {
        icat = b.dataset.icat;
        refresh();
      }),
  );

  // add to cart
  $$("[data-add]").forEach(
    (b) =>
      (b.onclick = () => {
        const p = P(b.dataset.add);
        const n = +b.dataset.n;
        if (!sellable(p)) return toast(`Buy ${coolerFor(p).name} first (Shops > Store)`);
        if (cartTotal() + p.cost * n > S.money) return toast("Kulang ang pera!");
        cart[p.id] = (cart[p.id] || 0) + n;
        refresh();
      }),
  );
  $$("[data-uncart]").forEach(
    (b) =>
      (b.onclick = () => {
        delete cart[b.dataset.uncart];
        refresh();
      }),
  );
  // buy everything in the cart
  if ($("#checkout"))
    $("#checkout").onclick = () => {
      const cost = cartTotal();
      if (cost > S.money) return toast("Kulang ang pera!");
      S.money -= cost;
      for (const id in cart) {
        S.stock[id] = (S.stock[id] || 0) + cart[id];
        delete cart[id];
      }
      sfx("coin");
      save();
      refresh();
      toast("Added to your stocks!");
    };

  // buy / install / remove shop items
  $$("[data-shopbuy]").forEach(
    (b) =>
      (b.onclick = () => {
        const it = SI(b.dataset.shopbuy);
        if (S.owned[it.id]) return;
        if (S.money < it.price) return toast("Kulang ang pera!");
        S.money -= it.price;
        S.owned[it.id] = 1;
        sfx("coin");
        if (install(it)) toast(`${it.name} installed in your store!`);
        save();
        refresh();
      }),
  );
  $$("[data-install]").forEach(
    (b) =>
      (b.onclick = () => {
        if (install(SI(b.dataset.install))) {
          sfx("tap");
          save();
          refresh();
        }
      }),
  );
  $$("[data-uninstall]").forEach(
    (b) =>
      (b.onclick = () => {
        uninstall(SI(b.dataset.uninstall));
        sfx("tap");
        save();
        refresh();
      }),
  );
  $$("[data-color]").forEach(
    (b) =>
      (b.onclick = () => {
        const [id, color] = b.dataset.color.split(":");
        S.colors[id] = color;
        sfx("tap");
        save();
        refresh();
      }),
  );
}

/* ===================== DAY SETUP: store hours + promos ===================== */

let promoView = false;
function setup() {
  cleanPromos();
  const hours = CONFIG.shifts
    .map(
      (h) =>
        `<button class="card shift ${S.shift === h.id ? "on" : ""}" data-shift="${h.id}"><h3>${h.label}</h3><small>${h.note}</small><b>${S.shift === h.id ? "Selected" : "Tap to choose"}</b></button>`,
    )
    .join("");

  const promoRow = (p) => {
    const locked = !sellable(p);
    const current = S.promo[p.id] || "";
    const options = CONFIG.promos.map((x) => `<option value="${x.id}" ${current === x.id ? "selected" : ""}>${x.label}</option>`).join("");
    return `<div class="prow ${locked ? "locked" : ""}">${ico("products", p)}
      <div class="pinfo"><b>${p.name}</b><small>${peso(p.price)} | In stock: ${S.stock[p.id] || 0} | Buy chance: ${Math.round(buyChance(p.id) * 100)}%${locked ? " | 🔒 needs " + coolerFor(p).name : ""}</small></div>
      <select data-promo="${p.id}" ${locked ? "disabled" : ""}><option value="">No promo</option>${options}</select><em class="perr" hidden>Unable to put promo in this item</em></div>`;
  };
  const onCount = Object.keys(S.promo).filter((k) => S.promo[k]).length;

  $("#app").innerHTML = `<section class="screen locked-page">
    <header class="bar"><button class="btn sm alt" id="sb">Back</button><b>Day ${S.day}</b><b class="money">${peso(S.money)}</b></header>
    <h2 class="pagetitle">Day ${S.day} ${promoView ? "Sale / Promo" : "Setup"}</h2><div class="scroll">
    ${promoView ? `<div class="panel"><h3 class="typehead">Sale / Promo <small>${onCount} item${onCount === 1 ? "" : "s"} on sale</small></h3>
      <p class="hint">Promo items attract more buyers, but the free items come out of your stock. Check your profit!</p>
      ${pillsHTML(pcat, "pcat")}<div class="plist">${CONFIG.products
        .filter((p) => p.cat === pcat)
        .map(promoRow)
        .join("")}</div></div>` : `<div class="panel"><h3 class="typehead">${CONFIG.labels.hours}</h3><div class="grid hours">${hours}</div></div>
    <button class="btn alt" id="topromo">Sale / Promo (${onCount} on sale)</button>
    <button class="btn go" id="open">Open Store (${shift().label})</button>`}</div></section>`;

  const refresh = () => {
    const y = $(".scroll")?.scrollTop || 0;
    setup();
    if ($(".scroll")) $(".scroll").scrollTop = y;
  };
  if ($("#topromo"))
    $("#topromo").onclick = () => {
      promoView = true;
      setup();
    };
  $("#sb").onclick = () => {
    if (promoView) {
      promoView = false;
      return setup();
    }
    tab = null;
    show("hub");
  };
  if ($("#open")) $("#open").onclick = startDay;
  $$("[data-shift]").forEach(
    (b) =>
      (b.onclick = () => {
        S.shift = b.dataset.shift;
        sfx("tap");
        save();
        refresh();
      }),
  );
  $$("[data-pcat]").forEach(
    (b) =>
      (b.onclick = () => {
        pcat = b.dataset.pcat;
        refresh();
      }),
  );
  $$("[data-promo]").forEach(
    (sel) =>
      (sel.onchange = () => {
        if (sel.value && !canPromo(sel.dataset.promo)) {
          sel.value = "";
          sel.nextElementSibling.hidden = false;
          return;
        }
        if (sel.value) S.promo[sel.dataset.promo] = sel.value;
        else delete S.promo[sel.dataset.promo];
        sfx("tap");
        save();
        refresh();
      }),
  );
}

/* ===================== END OF DAY RECEIPT (customer count is shown only here) ===================== */

function summary() {
  const rows =
    Object.entries(D.sold)
      .map(
        ([id, r]) => `<div class="rl"><span>${P(id).name} x${r.q}${r.f ? ` (+${r.f} free)` : ""}</span><span>${peso(r.amt)}</span></div>`,
      )
      .join("") || `<div class="rl"><span>No items sold</span><span>-</span></div>`;
  $("#app").innerHTML = `<section class="screen menu"><div class="receipt">
      <h2>${escHTML(storeName())}</h2><div class="rsub">Day ${S.day} | ${shift().label}</div><hr>
      <div class="rl"><span>Customers arrived</span><b>${D.queue.length}</b></div>
      <div class="rl"><span>Customers served</span><b>${D.served}</b></div>
      <div class="rl"><span>Left without buying</span><b>${D.missed}</b></div><hr>
      ${rows}<hr>
      <div class="rl"><span>Items given out</span><b>${D.items}</b></div>
      ${D.lost ? `<div class="rl"><span>Extra change lost</span><b>-${peso(D.lost)}</b></div>` : ""}
      <div class="rl"><span>Hearts earned</span><b>${D.hearts}</b></div>
      <div class="rl big"><span>SALES</span><b>${peso(D.sales)}</b></div>
      <div class="rl"><span>Cash on hand</span><b>${peso(S.money)}</b></div>
      <div class="rsub">Salamat po! Balik kayo!</div></div>
    <button class="btn" id="nd">Restock for Day ${S.day + 1}</button></section>`;
  $("#nd").onclick = () => {
    S.day++;
    save();
    tab = null;
    music("menu");
    show("hub");
  };
}
