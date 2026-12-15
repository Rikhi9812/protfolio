// 連絡先：公開してよいものだけ入力してください。空欄は表示されません。
const CONTACT = {
  formEndpoint: "https://formspree.io/f/xvkrrlop", // フォーム送信サービスのURL（例：https://formspree.io/f/xxxxxxxx）
  email: "",        // 入力するとサイト上に公開されます
  github: "",
  linkedin: "",
};
const box = document.getElementById("contact");
for (const [ja, en, href] of [
  ["メールを送る", "Email me", CONTACT.email && "mailto:" + CONTACT.email],
  ["GitHub", "GitHub", CONTACT.github],
  ["LinkedIn", "LinkedIn", CONTACT.linkedin],
]) {
  if (!href) continue;
  const a = document.createElement("a");
  a.href = href;
  a.textContent = ja;
  a.dataset.en = en;
  box.append(a);
}

// 言語切り替え：日本語はHTMLの本文、英語は data-en 属性に書きます。
const texts = [...document.querySelectorAll("[data-en]")].map((el) => ({
  set: (v) => { el.textContent = v; }, ja: el.textContent, en: el.dataset.en,
}));
for (const [data, attr] of [["data-en-label", "aria-label"], ["data-en-content", "content"]]) {
  for (const el of document.querySelectorAll(`[${data}]`)) {
    texts.push({ set: (v) => el.setAttribute(attr, v), ja: el.getAttribute(attr), en: el.getAttribute(data) });
  }
}

// 昼／夜の切り替え（初期設定は theme.js）
const themeButton = document.getElementById("theme");
function labelTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  const en = document.documentElement.lang === "en";
  themeButton.textContent = en ? (dark ? "Light" : "Dark") : (dark ? "昼" : "夜");
  themeButton.setAttribute("aria-label", en
    ? (dark ? "Light: switch to light colors" : "Dark: switch to dark colors")
    : (dark ? "昼：明るい配色に切り替える" : "夜：暗い配色に切り替える"));
}
themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
  labelTheme();
});

const buttons = document.querySelectorAll("[data-lang]");
function setLanguage(lang) {
  document.documentElement.lang = lang;
  for (const t of texts) t.set(t[lang]);
  for (const a of document.querySelectorAll("a[data-page]")) a.search = "?lang=" + lang;
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
  labelTheme();
}

for (const b of buttons) {
  b.addEventListener("click", () => {
    const lang = b.dataset.lang;
    setLanguage(lang);
    // 次回も同じ言語で開き、URLでも共有できるようにします。
    try { localStorage.setItem("lang", lang); } catch {}
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    } catch {}
  });
}

// 優先順位：URLの ?lang=en → 前回の選択 → 日本語
let saved = null;
try { saved = localStorage.getItem("lang"); } catch {}
const wanted = new URLSearchParams(location.search).get("lang") || saved;
setLanguage(wanted === "en" ? "en" : "ja");

// 暖簾：マウスを乗せる（スマホではタップする）と、そよ風より強く揺れます。
const calm = matchMedia("(prefers-reduced-motion: reduce)");
for (const noren of document.querySelectorAll(".noren")) {
  let gust = [];
  noren.addEventListener("pointerenter", () => {
    if (calm.matches || gust.some((a) => a.playState === "running")) return;
    // 最初と最後の形を省くと、ループ中の位置から自然につながります。
    gust = [...noren.children].map((panel, i) => panel.animate([
      { transform: "skewX(5deg) scaleY(.97)", offset: 0.15 },
      { transform: "skewX(-3deg)", offset: 0.42 },
      { transform: "skewX(1.5deg)", offset: 0.7 },
    ], { duration: 2600, delay: i * 70, easing: "ease-in-out" }));
  });
}
