// ==========================================================================
//  MAIN  -  starts the game
// ==========================================================================

// "Please rotate your phone" message (shown by css only while playing in portrait on a phone)
const rotate = document.createElement("div");
rotate.id = "rotate";
rotate.innerHTML = "<div>📱↻<br>Please rotate your phone<br>to <b>landscape</b></div>";
document.body.append(rotate);

// pause the day if the phone is turned to portrait while playing
matchMedia("(orientation: portrait) and (max-width: 700px)").addEventListener("change", (e) => {
  if (e.matches && D && !D.closed && $("#pz") && !paused) pause();
});

show("menu");

// FPS setting: "low" and "mid" step the looping animations at 30 or 60 FPS, "max" leaves them to the phone
let fpsTimer;
function applyFps() {
  clearInterval(fpsTimer);
  const cap = { low: 30, mid: 60 }[S.opts.fps];
  let last = performance.now();
  const tick = () => {
    const now = performance.now();
    const frozen = document.body.classList.contains("paused");
    document.getAnimations().forEach((a) => {
      if (!a.animationName || a.effect.getTiming().iterations !== Infinity) return;
      if (frozen && a.effect.target.closest(".game")) return a.pause();
      a.pause();
      a.currentTime = (a.currentTime || 0) + (now - last);
    });
    last = now;
  };
  if (cap) fpsTimer = setInterval(tick, 1000 / cap);
  else document.getAnimations().forEach((a) => a.animationName && a.playState === "paused" && !document.body.classList.contains("paused") && a.play());
}
applyFps();

// holding / long-pressing does nothing (text boxes still work)
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("input[type=text], textarea")) e.preventDefault();
});
