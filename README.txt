TINDAHAN - Sari-Sari Store Game
RUN: open index.html in a browser (or VS Code "Live Server"). Progress auto-saves in the browser.

FOLDERS
 assets/images/products/   <product id>.png   e.g. noodles.png, coke.png  (ids are in js/config.js)
 assets/images/customers/  <customer id>.png e.g. rosa.png, jun.png
 assets/images/ui/         background.png (menu/hub bg), street.png (outside the store window)
 assets/audio/             menu.mp3, game.mp3 (music), coin.mp3, bell.mp3, tap.mp3 (sounds)
Any missing image falls back to its emoji. Missing audio stays silent.

EDIT
 js/config.js  - products, prices, customers (and what they buy), missions, music file names, hearts icons, peso symbol
 css/style.css - colors and layout of menu, options, hub and in-game store
 js/game.js    - screens: menu(), options(), hub(), draw() (in-game layout), summary()
Use pixel art at 32x32 or 64x64 PNG (customers 64x64 or bigger); they are drawn crisp.

NEW
 Store Hours  - pick 6AM-4PM or 4PM-9PM in the hub (js/config.js: shifts). The square clock on the counter runs through your shift.
 Customer talk - js/config.js: talk.morning / talk.evening (greetings) and talk.gossip (random chismis).
 Pause button  - Resume, Options, Quit to Menu.
 Optional art  - assets/images/ui/street-evening.png (outside window for the evening shift).

NEW (Shops, clock, customers)
 Shops         - hub > Shops. Categories: Store Designs (banners, lights, decorations, glass designs) and Counter Decorations
                 (Lucky Cat, plants...). Buying installs it on your store; you see it in the live "Your Store Layout" preview and in-game.
                 Use Install / Remove to swap. One of each store design at a time, up to 3 counter decorations.
                 Edit/add items in js/config.js > shop.items. Optional art: assets/images/shop/<id>.png
 Clock         - js/config.js > clock: tickMs 3500 / tickMin 10 = every 3.5 sec the clock moves +10 minutes. The day ends at closing time.
                 Customers arrive at scheduled times during the shift (clock pauses with the Pause button).
 Out of stock  - if a customer's item is sold out, they pick another item you still have (they tell you in the speech bubble).
 Okay/Nothing  - now small buttons inside the speech bubble above the customer's head.

UPDATE 2
 End Day        - when every product is sold out and there is still time, an "End Day <n>" button appears above the middle of the counter.
 Customers      - drawn head-to-waist (config.js > customers > look). Drop assets/images/customers/<id>.png to use your own art instead.
 Sold out       - customers ask for what they want even if you have none: the item is marked "Ubos" and only "Nothing" is offered.
                  When it's in stock only "Okay" is offered. (config.js > swapWhenSoldOut: true = they pick another item instead.)
 Screen Wire    - Shops > Store Designs > Screen Wire. Buy once, then switch Black / Green on its card.
 BUKAS Board    - now a small signboard hung near the top of the window glass.
 Lucky Cat      - full-body cat image: assets/images/shop/luckycat.svg (replace it with your own if you like).
 Look           - restyled UI (Inter + Oswald fonts, wood/concrete textures, softer buttons). Item icons are unchanged.

UPDATE 3 (Android + big gameplay update)
 Android        - Works on phones/tablets. Layout adapts to the screen, big tap targets, register slides up as a bottom sheet.
                  The game auto-pauses when you switch apps. It is also a PWA (manifest.webmanifest + sw.js + assets/icons):
                  host the folder on any https site (GitHub Pages, Netlify...) > open in Chrome on Android > menu > "Install app".
                  Quick test on your phone: run "python -m http.server 8000" in this folder, open http://<your-PC-ip>:8000 on the phone (same Wi-Fi).
                  (To make a real .apk, upload the hosted link to pwabuilder.com or wrap it with Capacitor.)
 Items page     - categories: Junkfoods, Candy, Biscuit, Grocery, Drinks (config.js > categories, products have cat:).
 Coolers        - Shops > Store. Cooler Type 1 is free (water only). Type 2 soda, Type 3 sparkling water, Type 4 beer.
                  Drinks can only be bought/sold when you own the cooler that sells them (config.js > shop.items type "cooler", sells:[...]).
                  Beer is only requested by customers aged 18+ (config.js > beerMinAge, customers > age).
                  Coolers sit where the cash register was; the register only appears when the customer is about to pay.
 Sold out       - the customer decides: 75% pick another item you have, 25% leave (config.js > soldOutSwapChance).
 Window gap     - glass / screen wire opens a small service window in the middle while a customer is there.
 Change         - too little: the customer tells you how much is missing. Too much: 50% give the extra back ("Your change is too much"), 50% keep it.
 Customers      - random number each day, hidden during play, shown only on the end-of-day receipt. Customers who arrive just before
                  closing are still served; the day ends after that customer.
 Day Setup      - "Start Day" opens a page for Store Hours (moved from the menu) and Sale/Promo: Buy 1 Take 1, Buy 3 Get 2 Free
                  on any item (config.js > promos). Promo items tempt more customers but free items come out of your stock.


PUBLISH ON GITHUB PAGES
1. Create a public repository. Upload the CONTENTS of this folder (index.html must be at the top level).
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.
3. Open https://YOURNAME.github.io/REPOSITORY/

ANDROID
Open that link in Chrome > menu > Install app (or Add to Home screen).
For an APK file: paste the link into https://www.pwabuilder.com and package for Android.
