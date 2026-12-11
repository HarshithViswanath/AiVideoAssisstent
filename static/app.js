const $ = (s) => document.querySelector(s);
const P = (id) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${id}.png&w=1600&q=85`;
const SHEETS = {
  s1: P("hf_20261111_220652_7971eee8-dbed-4c0c-88a9-cd5772b5afc9"),
  s2: P("hf_20261111_220651_df022d4d-2138-4a6e-a7c0-d3292ed6e3af"),
  s3: P("hf_20261111_220652_551a1ee3-3deb-4057-bc02-5e070de60636"),
  s4: P("hf_20261111_220652_d0ec09b0-b7c1-4601-90ea-dd3f2b6a9284"),
  s5: P("hf_20261111_220650_88a4dc53-9985-4ca3-a53d-01ac559c178c"),
};
// sheet, crop x, y, w, h (% of the 2048 sheet)
const CROP = {
  morpho: ["s1", 9.18, 8.79, 39.06, 33.98],
  morphoSide: ["s1", 63.09, 11.72, 25.2, 31.84],
  blossom: ["s1", 63.48, 63.09, 18.55, 19.14],
  koi: ["s2", 53.91, 16.99, 40.63, 31.45],
  koiL: ["s2", 10.94, 8.79, 26.37, 37.89],
  lotus: ["s2", 58.59, 62.5, 25.98, 22.07],
  beet: ["s3", 12.11, 3.91, 26.56, 41.8],
  beet2: ["s3", 58.01, 13.09, 35.35, 28.91],
  betta: ["s4", 4.3, 5.86, 42.77, 39.65],
  betta2: ["s4", 55.08, 10.94, 38.28, 33.59],
  monarch: ["s5", 6.25, 10.35, 39.06, 28.52],
  monarch2: ["s5", 59.96, 7.62, 29.88, 33.2],
};
// background colour, card colour, objects [crop, width as fraction of viewport, left %, top %, depth]
const SCENES = {
  home: [
    "#F7C6B2",
    "#FBDDD0",
    [
      ["morpho", 0.34, 60, 8, 1.2],
      ["monarch2", 0.15, 52, 62, 1.6],
      ["blossom", 0.09, 90, 70, 0.9],
    ],
  ],
  proc: [
    "#B7D3F3",
    "#D2E3F8",
    [
      ["koi", 0.36, 56, 22, 1.2],
      ["lotus", 0.18, 80, 66, 1.5],
      ["koiL", 0.12, 46, 62, 0.9],
    ],
  ],
  summary: [
    "#F7C6B2",
    "#FBDDD0",
    [
      ["morphoSide", 0.2, 79, 6, 1.2],
      ["morpho", 0.2, 74, 62, 1.6],
    ],
  ],
  actions: [
    "#BEE5D3",
    "#D7F0E4",
    [
      ["beet2", 0.22, 76, 8, 1.2],
      ["beet", 0.13, 82, 58, 1.6],
    ],
  ],
  decisions: [
    "#F6E3A1",
    "#FAEDC4",
    [
      ["betta2", 0.22, 77, 8, 1.2],
      ["betta", 0.22, 74, 58, 1.6],
    ],
  ],
  questions: [
    "#CDBBF2",
    "#DFD3F7",
    [
      ["monarch2", 0.16, 80, 8, 1.2],
      ["monarch", 0.22, 74, 60, 1.6],
    ],
  ],
  transcript: [
    "#B7D3F3",
    "#D2E3F8",
    [
      ["koi", 0.24, 74, 8, 1.2],
      ["lotus", 0.15, 82, 62, 1.6],
    ],
  ],
  chat: [
    "#BEE5D3",
    "#D7F0E4",
    [
      ["beet2", 0.2, 77, 6, 1.2],
      ["blossom", 0.1, 86, 66, 1.5],
    ],
  ],
};
const TABS = [
  ["summary", "Summary", "summary"],
  ["actions", "Action items", "action_items"],
  ["decisions", "Key decisions", "key_decisions"],
  ["questions", "Open questions", "open_questions"],
  ["transcript", "Transcript", "transcript"],
  ["chat", "Chat", null],
];

/* ---------- paper objects ---------- */
let objs = [],
  mouse = { x: 0, y: 0 },
  scene = "home";
function paper(key, w, left, top, depth) {
  const [s, cx, cy, cw, ch] = CROP[key],
    bs = w / (cw / 100),
    h = (w * ch) / cw;
  const el = document.createElement("div");
  el.className = "obj";
  el.style.cssText = `left:${left}%;top:${top}%;width:${w}px;height:${h}px;animation-delay:${Math.random() * 0.4}s`;
  el.innerHTML =
    `<div class="sp" style="width:${w}px;height:${h}px;background-image:url('${SHEETS[s]}');background-size:${bs}px ${bs}px;background-position:${-(cx / 100) * bs}px ${-(cy / 100) * bs}px;animation-delay:${-Math.random() * 6}s"></div>` +
    `<div class="sh" style="width:${0.62 * w}px;height:${0.11 * w}px;left:${0.19 * w}px;top:${1.02 * h}px"></div>`;
  $("#stage").appendChild(el);
  return { el, depth, x: 0, y: 0 };
}
function setScene(name) {
  scene = name;
  const [bg, card, list] = SCENES[name];
  document.body.style.setProperty("--bg", bg);
  document.documentElement.style.setProperty("--card", card);
  document.body.style.background = bg;
  $("#stage").innerHTML = "";
  const mobile = innerWidth < 820;
  objs = list
    .slice(mobile ? 0 : 0, mobile ? 1 : undefined)
    .map(([k, f, l, t, d]) =>
      paper(
        k,
        Math.min(innerWidth * f * (mobile ? 1.7 : 1), 560),
        mobile ? 50 : l,
        mobile ? 70 : t,
        d,
      ),
    );
}
addEventListener("mousemove", (e) => {
  mouse.x = e.clientX - innerWidth / 2;
  mouse.y = e.clientY - innerHeight / 2;
});
addEventListener("resize", () => setScene(scene));
(function tick() {
  objs.forEach((o) => {
    o.x += (-mouse.x * o.depth * 0.03 - o.x) * 0.05;
    o.y += (-mouse.y * o.depth * 0.03 - o.y) * 0.05;
    o.el.style.transform = `translate3d(${o.x}px,${o.y}px,0)`;
  });
  requestAnimationFrame(tick);
})();

/* ---------- views ---------- */
function show(id) {
  document
    .querySelectorAll(".view")
    .forEach((v) => v.classList.toggle("on", v.id === id));
  $("#again").hidden = id !== "res";
}
setScene("home");

/* ---------- form ---------- */
let language = "english",
  session = null,
  data = null,
  timer;
document.querySelectorAll(".seg button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".seg button").forEach((x) => {
      x.classList.remove("on");
      x.setAttribute("aria-checked", "false");
    });
    b.classList.add("on");
    b.setAttribute("aria-checked", "true");
    language = b.dataset.l;
  }),
);
$("#file").addEventListener("change", (e) => {
  if (e.target.files[0]) $("#src").value = e.target.files[0].name;
});
$("#src").addEventListener("input", () => {
  $("#file").value = "";
});

const STEPS = [
  "Fetching the audio",
  "Transcribing the speech",
  "Writing the summary",
  "Pulling out actions and decisions",
  "Building your chat",
];
$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const file = $("#file").files[0],
    src = $("#src").value.trim();
  if (!file && !src) {
    $("#err").textContent = "Add a YouTube link or upload a file.";
    return;
  }
  $("#err").textContent = "";
  const fd = new FormData();
  fd.append("language", language);
  file ? fd.append("file", file) : fd.append("source", src);
  show("proc");
  setScene("proc");
  $("#bar").className = "run";
  let n = 0,
    t0 = Date.now();
  $("#step").textContent = STEPS[0];
  timer = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $("#clock").textContent =
      String(Math.floor(s / 60)).padStart(2, "0") +
      ":" +
      String(s % 60).padStart(2, "0");
    if (s && s % 8 === 0 && n < STEPS.length - 1)
      $("#step").textContent = STEPS[++n];
  }, 1000);
  try {
    const r = await fetch("/api/process", { method: "POST", body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j.detail || "Processing failed");
    data = j;
    session = j.session;
    openResults();
  } catch (err) {
    show("home");
    setScene("home");
    $("#err").textContent =
      err.message + " Check the link or file and try again.";
  } finally {
    clearInterval(timer);
    $("#bar").className = "";
  }
});

/* ---------- results ---------- */
const esc = (s) =>
  s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
function md(t) {
  let h = "",
    ul = false;
  for (let l of String(t).split("\n")) {
    l = l.trim();
    const m = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (m) {
      if (!ul) {
        h += "<ul>";
        ul = true;
      }
      h += "<li>" + inl(m[1]) + "</li>";
    } else {
      if (ul) {
        h += "</ul>";
        ul = false;
      }
      if (l) h += "<p>" + inl(l.replace(/^#+\s*/, "")) + "</p>";
    }
  }
  return h + (ul ? "</ul>" : "");
}
$("#tabs").innerHTML = TABS.map(
  (t, i) =>
    `<button class="tab" data-k="${t[0]}"><i>0${i + 1}</i>${t[1]}</button>`,
).join("");
document
  .querySelectorAll(".tab")
  .forEach((b) => b.addEventListener("click", () => tab(b.dataset.k)));

function openResults() {
  $("#log").innerHTML = "";
  show("res");
  tab("summary");
}
function tab(k) {
  const t = TABS.find((x) => x[0] === k);
  document
    .querySelectorAll(".tab")
    .forEach((b) => b.classList.toggle("on", b.dataset.k === k));
  setScene(k);
  const chat = k === "chat";
  $("#doc").hidden = chat;
  $("#chatbox").hidden = !chat;
  if (chat) {
    if (!$("#log").children.length)
      bubble(
        "a",
        "Ask me anything about this video. I answer from the transcript.",
      );
    $("#q").focus();
    return;
  }
  $("#kicker").textContent = t[1];
  $("#vtitle").textContent = data.title;
  $("#body").innerHTML =
    md(data[t[2]]) || "<p>Nothing found in this video.</p>";
  $("#copy").onclick = () => {
    navigator.clipboard.writeText(data[t[2]]);
    $("#copy").textContent = "Copied";
    setTimeout(() => ($("#copy").textContent = "Copy"), 1500);
  };
  $(".panel").scrollTop = 0;
}
$("#again").addEventListener("click", reset);
$("#logo").addEventListener("click", (e) => {
  e.preventDefault();
  if ($("#proc").classList.contains("on")) return;
  reset();
});
function reset() {
  show("home");
  setScene("home");
  $("#src").value = "";
  $("#file").value = "";
  $("#err").textContent = "";
}

/* ---------- chat ---------- */
function bubble(who, text) {
  const el = document.createElement("div");
  el.className = "m " + who;
  who === "a" ? (el.innerHTML = md(text)) : (el.textContent = text);
  $("#log").appendChild(el);
  $("#log").scrollTop = $("#log").scrollHeight;
  return el;
}
$("#cform").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = $("#q").value.trim();
  if (!q) return;
  $("#q").value = "";
  bubble("u", q);
  const wait = bubble("a", "Looking through the transcript…");
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session, question: q }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.detail || "Request failed");
    wait.innerHTML = md(j.answer);
  } catch (err) {
    wait.textContent = "I couldn't answer that. " + err.message;
  }
  $("#log").scrollTop = $("#log").scrollHeight;
});
