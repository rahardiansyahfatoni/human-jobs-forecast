{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const FRESH = () => ({ step: 0, code: "", title: "", rank: "", country: "", industry: "", size: "", kind: "", boss: "", freq: {}, view: "quiz" });
let S = FRESH(), JOBLIST = [], TITLES = [], TASKS = null, NEAR = new Map();
const keep = () => { try { sessionStorage.setItem("airc2", JSON.stringify(S)); } catch {} };
self.claude?.hot?.snapshot?.(() => S);
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const job = () => JOBLIST.find(j => j[0] === S.code), tasks = () => TASKS?.get(S.code) || [];
const label = (list, id) => list.find(x => x[0] === id);

const REGIONS = "AF AL DZ AO AR AM AU AT AZ BH BD BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO CR CI HR CU CY CZ CD DK DJ DO EC EG SV EE SZ ET FJ FI FR GA GM GE DE GH GR GT GN GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KW KG LA LV LB LS LR LY LT LU MO MG MW MY MV ML MT MR MU MX MD MN ME MA MZ MM NA NP NL NZ NI NE NG KP MK NO OM PK PS PA PG PY PE PH PL PT PR QA CG RO RU RW SA SN RS SC SL SG SK SI SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TT TN TR TM UG UA AE GB US UY UZ VE VN YE ZM ZW".split(" ");
const nm = new Intl.DisplayNames(["en"], { type: "region" }), COUNTRY = REGIONS.map(c => [c, nm.of(c)]).sort((a, b) => a[1].localeCompare(b[1]));

// ---- the estimate. The facts are real. How many years each one adds is our choice, and the page says so.
const MIDDLE = Object.values(READY).sort((a, b) => a - b)[Object.keys(READY).length >> 1], ipi = () => READY[S.country] ?? MIDDLE;
const share = () => { const j = job(); return (j[3] + j[4]) / j[2]; };
function sums() {
  const j = job(), all = (j[3] + j[4] * .5) / j[2]; let w = 0, e = 0;
  tasks().forEach((t, i) => { const f = [0, 1, 3][S.freq[i] ?? 1]; w += f; e += f * t[1] / 2; });
  const x = w ? (all + e / w) / 2 : all, out = [["Starting point: " + EXPERTS, EXPERTS - now(), `In a survey, AI researchers gave a 50% chance that AI could do every human task by ${EXPERTS}.`], ["Your tasks", -9 * x, `${j[3] + j[4]} of the ${j[2]} tasks in your job could take half the time with AI. We also counted how often you do them.`]];
  // Seniority counts for more in jobs AI can do more of, because that is where the studies found it.
  if (S.rank) { const g = { intern: -JUNIOR_GAP, junior: -JUNIOR_GAP, senior: SENIOR_GAIN, manager: SENIOR_GAIN, director: SENIOR_GAIN, ceo: SENIOR_GAIN }[S.rank];
    out.push(["Your level", g ? g * .08 * x : 0, g < 0 ? `There are ${JUNIOR_GAP}% fewer US workers aged 22 to 25 in jobs AI can do than there would otherwise be.` : g ? `Companies that started using AI had ${SENIOR_GAIN}% more senior staff than similar ones that didn't.` : "We found no clear figure for your level, so it changes nothing."]); }
  // Ready countries adopt AI sooner. That link is our assumption; the score is the IMF's. No score = the middle score.
  if (S.country) out.push([`Your country: ${nm.of(S.country)}`, (.6 - ipi()) * 5, READY[S.country] ? `It scores ${ipi().toFixed(2)} out of 1 for how ready it is to use AI. The highest is Singapore, at 0.80.` : "There is no score for it, so we used the middle score."]);
  if (S.industry) { const s = SECTOR[label(INDUSTRY, S.industry)[2]]; out.push([`Your industry: ${S.industry}`, s ? (ALL_FIRMS - s[1]) * .08 : 0, s ? `${s[1]}% of US companies in ${s[0]} use AI. The average is ${ALL_FIRMS}%.` : "There is no figure for it, so it changes nothing."]); }
  if (S.size) { const z = label(SIZE, S.size); out.push(["Your workplace size", z[2] ? (ALL_FIRMS - z[2]) * .06 : 0, z[2] ? `${z[2]}% of US companies with ${z[1].replace("2 to 4", "1 to 4").replace(" people", " staff")} use AI.` : "There is no figure for people working alone, so it changes nothing."]); }
  if (S.kind) { const k = { startup: STARTUP, old: ESTABLISHED }[S.kind]; out.push(["Startup or established company", k ? ((STARTUP + ESTABLISHED) / 2 - k) * .1 : 0, k ? `In Indonesia, ${STARTUP}% of startups use AI, against ${ESTABLISHED}% of large companies.` : "This changes nothing."]); }
  if (S.boss) { const k = { yes: BOSS_YES, no: BOSS_NO }[S.boss]; out.push(["Your manager and AI", k ? ((BOSS_YES + BOSS_NO) / 2 - k) * .03 : 0, k ? `${BOSS_YES}% of US employees use AI often when their manager supports it, against ${BOSS_NO}% when they don't.` : "This changes nothing."]); }
  return out;
}
const total = () => Math.max(2, sums().reduce((n, x) => n + x[1], 0)), year = () => Math.floor(now() + total());
const now = () => { const d = new Date(); return d.getFullYear() + d.getMonth() / 12; };
const far = () => share() < .2; // almost nothing AI speeds up: naming a year would mislead

// ---- year scale
const Y0 = new Date().getFullYear(), SPAN = 16, pos = y => Math.max(1, Math.min(99, (y - Y0) / SPAN * 100));
const TICKS = Array.from({ length: SPAN + 1 }, (_, i) => { const y = Y0 + i, big = y % 5 === 0; return `<i class="${big ? "big" : ""}" style="left:${i / SPAN * 100}%"></i>${big ? `<b style="left:${i / SPAN * 100}%">${y}</b>` : ""}`; }).join("");
$("scale").insertAdjacentHTML("beforeend", TICKS); $("scale2").insertAdjacentHTML("beforeend", TICKS);
function scale() {
  const on = S.code && S.step > 0; let mid = Y0 + SPAN / 2, half = SPAN / 2;
  if (on) { mid = Math.min(Y0 + SPAN - 1, now() + total()); half = [8, 6, 4.5, 3][S.step]; }
  const a = pos(mid - half), b = pos(mid + half); $("band").style.cssText = `left:${a}%;width:${b - a}%`; $("pin").style.left = pos(mid) + "%"; $("pin").hidden = !on;
  $("read").textContent = on ? `Step ${S.step + 1} of 4. Your estimate gets clearer with every step.` : "Step 1 of 4.";
}

// ---- job search
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
function find(q) {
  q = norm(q); if (!q) return []; const w = q.split(" "), hit = [];
  for (const t of TITLES) { let s = 0; const n = t.n;
    if (n === q) s = 100; else if (n === q + "s") s = 95; else if (n.startsWith(q)) s = 60; else if ((" " + n).includes(" " + q)) s = 40; else if (w.length > 1 && w.every(x => (" " + n).includes(" " + x))) s = 30; else if (w.length > 1 && w.some(x => x.length > 3 && (" " + n + " ").includes(" " + x + " "))) s = 5;
    if (s) hit.push([s + (t.p ? 20 : 0) - n.length / 20, t]); }
  hit.sort((a, b) => b[0] - a[0]); const got = new Set, out = [];
  for (const [, t] of hit) { const k = t.t + t.c; if (!got.has(k)) { got.add(k); out.push(t); } if (out.length > 6) break; } return out;
}

// ---- steps
const radios = (name, list, val) => list.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? "checked" : ""}><span>${esc(l)}</span></label>`).join("");
const select = (id, l, list) => `<label class="f">${l}<select id="${id}"><option value="">Choose one</option>${list.map(([v, n]) => `<option value="${esc(v)}" ${S[id] === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
const STEPS = [
  () => `<label class="f" for="job">What's your job title?<input id="job" role="combobox" aria-expanded="false" aria-controls="list" placeholder="Start typing, such as game developer" value="${esc(S.title)}"></label><ul id="list" role="listbox" aria-label="Matching jobs"></ul>
    <details ${S.fallback ? "open" : ""}><summary>My job isn't listed</summary><label class="f" style="margin-top:12px">Pick the closest field<select id="fallback"><option value="">Choose one</option>${Object.entries(FIELDS).map(([k, f]) => `<option value="${k}">${f[0]}</option>`).join("")}</select></label></details>`,
  () => `<fieldset><legend>What's your level?</legend><div class="opts">${radios("rank", RANKS, S.rank)}</div></fieldset>`,
  () => `<div class="two">${select("country", "Which country do you work in?", COUNTRY)}${select("industry", "What industry are you in?", INDUSTRY)}${select("size", "How big is your workplace?", SIZE)}${select("kind", "What kind of company is it?", [["startup", "Startup or unicorn"], ["old", "Established company"], ["none", "Neither, or not sure"]])}</div><fieldset><legend>Does your manager support using AI at work?</legend><div class="opts">${radios("boss", [["yes", "Yes, actively"], ["no", "Not really, or it's banned"], ["none", "Not sure, or I have no manager"]], S.boss)}</div></fieldset>`,
  () => `<h2>How often do you do these?</h2><p class="soft">These are typical tasks for ${esc(job()[1].toLowerCase())}.</p>${tasks().map((t, i) => `<fieldset class="task"><legend>${esc(t[0])}</legend><div class="freq">${radios("t" + i, [[0, "Never"], [1, "Sometimes"], [2, "Often"]], S.freq[i])}</div></fieldset>`).join("")}`
];
const ready = () => [S.code, S.rank, S.country && S.industry && S.size && S.kind && S.boss, tasks().every((_, i) => S.freq[i] != null)][S.step];
function draw(move) {
  $("quiz").hidden = S.view !== "quiz"; $("real").hidden = S.view !== "real";
  if (S.view === "quiz") {
    $("intro").hidden = S.step > 0;
    $("form").innerHTML = STEPS[S.step]() + `<div class="nav">${S.step ? '<button type="button" id="prev">Back</button>' : ""}<button class="go" id="next">${S.step < 3 ? "Continue" : "Get my result"}</button></div><p class="small soft" id="need" role="status"></p>`;
    scale();
  }
  if (S.view === "real") numbers();
  if (move) { scrollTo(0, 0); const f = S.view === "quiz" && S.step ? $("form").querySelector("legend,h2,label") : null; if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } } keep();
}
const choose = t => { if (S.code !== t.c || S.title !== t.t) { S.freq = {}; } S.code = t.c; S.title = t.t; };
let cur = -1, opts = [];
function suggest() {
  opts = find($("job").value); cur = -1; $("job").setAttribute("aria-expanded", !!opts.length);
  $("list").innerHTML = opts.map((t, i) => `<li role="none"><button type="button" role="option" aria-selected="false" data-i="${i}">${esc(t.t)}<small>${esc(t.o)}</small></button></li>`).join("");
}
const mark = () => $("list").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", i === cur));
$("form").addEventListener("input", e => {
  const t = e.target; if (t.id === "job") { S.code = ""; S.title = t.value; $("need").textContent = ""; suggest(); keep(); return; }
  if (t.id === "fallback") { if (t.value) { const T = S.title.trim(); choose({ c: FIELDS[t.value][1], t: T && T.length < 60 ? T : FIELDS[t.value][0] + " worker" }); } keep(); return; }
  if (t.name?.[0] === "t") S.freq[+t.name.slice(1)] = +t.value; else if (t.type === "radio") S[t.name] = t.value; else if (t.id in S) S[t.id] = t.value;
  $("need").textContent = ""; scale(); keep();
});
$("form").addEventListener("keydown", e => { if (e.target.id !== "job") return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (opts.length) { cur = (cur + (e.key === "ArrowDown" ? 1 : opts.length - (cur < 0 ? 0 : 1))) % opts.length; mark(); } } else if (e.key === "Enter" && !S.code && opts.length) { e.preventDefault(); pickJob(Math.max(cur, 0)); } });
const pickJob = i => { choose(opts[i]); $("job").value = S.title; $("list").innerHTML = ""; $("job").setAttribute("aria-expanded", false); $("need").textContent = ""; keep(); $("next").focus(); };
$("form").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) pickJob(+b.dataset.i); if (b.id === "prev") { S.step--; draw(true); } });
$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (S.step === 0 && !S.code && TITLES.length) { const x = find(S.title)[0]; if (x && norm(x.t) === norm(S.title)) choose(x); }
  if (!TASKS || !JOBLIST.length) { $("need").textContent = "The job list is still loading. Try again in a moment."; return; }
  if (!ready()) { $("need").textContent = S.step ? "Please answer everything above to continue." : S.title ? "Pick the closest match from the list, or open \"My job isn't listed\"." : "Type your job title to continue."; return; }
  if (S.step < 3) S.step++; else S.view = "real"; draw(true);
});

// ---- buttons
const mine = () => S.title === job()[1] ? S.title.replace(/(er|or|ist|ant|ent|ian|ic|man|ive)s\b/g, "$1") : S.title;
$("copy").onclick = async () => { const t = `${far() ? `AI won't be able to do my job (${mine()}) any time soon.` : `AI could be able to do my job (${mine()}) around ${year()}.`} What about yours? ${location.href.split(/[?#]/)[0]}`; try { await navigator.clipboard.writeText(t); $("copied").textContent = "Copied. Paste it anywhere."; } catch { $("copied").textContent = t; } };
$("again").onclick = $("again2").onclick = () => { S = FRESH(); draw(true); };

// ---- real numbers
const testHTML = (k, mine) => { const t = TESTS[k], top = t.rows[0][2], pc = t.unit === "%", lo = pc ? 0 : Math.min(...t.rows.map(r => r[2])) - 60;
  return `<div class="test"><div><h3>${t.label}</h3>${mine ? `<details class="which"><summary>For ${mine.length} of your tasks</summary><ul>${mine.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}<p class="small"><a href="${t.url}">${t.test}</a>. ${t.what}</p><p class="small soft">By ${t.by}. ${t.date}.${t.note ? " " + t.note : ""}${pc ? "" : " Bars start near the lowest score, so gaps look bigger than they are."}</p></div><div>${t.rows.map(r => `<div class="row${top - r[2] <= (pc ? 1 : 20) ? " tie" : ""}"><div><span><strong>${r[0]}</strong>${r[1] ? ` <small class="soft">${r[1]}</small>` : ""}</span><span class="score">${pc ? r[2] + "%" : r[2]}</span></div><u><i style="width:${pc ? r[2] : (r[2] - lo) / (top - lo) * 100}%"></i></u>${r[3] ? `<small class="soft">${r[3]}${t.per ? " " + t.per : ""}</small>` : ""}</div>`).join("")}${t.rows.some(r => r[3]) ? "" : '<small class="soft">The source lists no comparable prices.</small>'}</div></div>`; };
function numbers() {
  const j = job(), n = j[2], a = j[3], b = j[4], c = n - a - b, pct = x => x / n * 100;
  $("when").textContent = far() ? "Not any time soon" : `Around ${year()}`;
  $("whenText").textContent = (far() ? `That's our estimate for a ${mine()}. AI doesn't make most of your tasks much faster yet, so we can't name a year.` : `That's our estimate for a ${mine()}. It could easily be a few years earlier or later.`);
  const mid = Math.min(Y0 + SPAN - 1, now() + total()), l = pos(mid - 3), r = far() ? 100 : pos(mid + 3); $("band2").style.cssText = `left:${l}%;width:${r - l}%`; $("pin2").style.left = pos(mid) + "%"; $("pin2").hidden = far(); $("copied").textContent = "";
  $("expoText").innerHTML = `The database lists <strong>${n} tasks</strong> for ${esc(j[1].toLowerCase())}. Researchers had an AI rate which ones AI could help finish in half the time or less, at the same quality.`;
  $("mix").innerHTML = [["m1", a], ["m2", b], ["m0", c]].filter(x => x[1]).map(x => `<div class="${x[0]}" style="width:${pct(x[1])}%">${x[1]}</div>`).join("");
  $("key").innerHTML = [["m1", a, "faster with an AI chatbot alone"], ["m2", b, "faster with AI built into other software"], ["m0", c, "no big speed-up"]].map(x => `<li><span class="${x[0]}"></span><strong>${x[1]}</strong> ${x[2]}</li>`).join("");
  const doing = tasks().map((t, i) => [t[0], t[1], S.freq[i] ?? 1]).filter(t => t[2]).sort((a, b) => b[2] - a[2]);
  $("plan").innerHTML = [[2, "Could change first", "An AI chatbot alone could halve the time these take. If they fill your week, start here: learn to do them with AI before someone asks why you don't."], [1, "Could change next", "These need AI built into the tools you use. Watch for new features in the software you already work with."], [0, "Hardest to hand over", "The researchers' ratings show no big speed-up here. Spending more time on these is the safer choice."]].map(([k, h, p]) => { const l = doing.filter(t => t[1] === k); return l.length ? `<div class="test"><div><h3>${h}</h3><p class="small soft">${p}</p></div><ul>${l.map(t => `<li>${esc(t[0])}</li>`).join("")}</ul></div>` : ""; }).join("");
  const by = {}, none = []; tasks().forEach((t, i) => { if ((S.freq[i] ?? 1) === 0) return; t[2] === "none" ? none.push(t[0]) : (by[t[2]] ??= []).push(t[0]); });
  $("tests").innerHTML = Object.keys(by).map(k => testHTML(k, by[k])).join("");
  $("none").innerHTML = none.length ? `<div class="test"><div><h3>No reliable test found</h3><details class="which"><summary>For ${none.length} of your tasks</summary><ul>${none.map(t => `<li>${esc(t)}</li>`).join("")}</ul></details><p class="small soft">We found no good public test for these, so we won't guess a score.</p></div></div>` : "";
  const near = NEAR.get(S.code).filter(k => !by[k]).slice(0, 4), rest = Object.keys(TESTS).filter(k => !near.includes(k)), opt = l => l.map(k => `<option value="${k}">${TESTS[k].label}</option>`).join("");
  $("nearText").textContent = near.length ? `You didn't pick these, but they're the closest matches for a ${mine()}.` : "Pick any type of work to see its top five.";
  $("pick").innerHTML = (near.length ? `<optgroup label="Closest to your job">${opt(near)}</optgroup>` : "") + `<optgroup label="Everything else">${opt(rest)}</optgroup>`;
  $("pick").onchange = () => $("one").innerHTML = testHTML($("pick").value); $("pick").onchange();
  $("made").tBodies[0].innerHTML = sums().map(([l, v, why], i) => `<tr><td>${esc(l)}<br><small class="soft">${esc(why)}</small></td><td>${Math.abs(v) < .05 ? "no change" : `${Math.abs(v).toFixed(1)} years${i ? v < 0 ? " sooner" : " later" : ""}`}</td></tr>`).join("") + `<tr><td><strong>Added up</strong></td><td><strong>${far() ? "no clear year" : total().toFixed(1) + " years, so around " + year()}</strong></td></tr>`;
  $("lineup").textContent = LINEUP;
}

// ---- start
async function load() {
  $("form").querySelector("#need") && ($("need").textContent = "Loading the job list…");
  const get = async f => { const r = await fetch(f); if (!r.ok) throw r.status; return r.json(); };
  try {
    const [a, b] = await Promise.all([get("jobs.json"), get("tasks.json")]); JOBLIST = a; TASKS = new Map(b); b.forEach(x => NEAR.set(x[0], x[2]));
    for (const j of a) { TITLES.push({ t: j[1], n: norm(j[1]), c: j[0], o: j[1], p: true }); j[6].split("|").forEach((t, i) => t && TITLES.push({ t, n: norm(t), c: j[0], o: j[1], p: i < j[5] })); }
    if ($("need")) $("need").textContent = ""; if (S.view !== "quiz" || S.step) draw(); else if ($("job")?.value && !S.code) suggest();
  } catch { $("need").innerHTML = 'The job list didn\'t load. <button type="button" id="retry">Try again</button>'; $("retry").onclick = load; }
}
function start(d) {
  try { d = d?.step != null ? d : JSON.parse(sessionStorage.getItem("airc2")); } catch {}
  if (d?.step != null) S = { ...FRESH(), ...d };
  if (!S.boss && (S.step > 2 || S.view !== "quiz")) S = FRESH(); // saved before this question existed
  
  const want = { ...S }; if (!JOBLIST.length && (S.step || S.view !== "quiz")) { S = { ...S, step: 0, view: "quiz" }; draw(); S = want; } else draw(); load();
}
self.claude?.hot?.ready ? self.claude.hot.ready(start) : start(self.claude?.hot?.data);
}
