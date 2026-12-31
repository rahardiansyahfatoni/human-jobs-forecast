// Builds the letter's words, then draws it on a canvas so the saved image matches the screen.
const long = d => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const clock = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const low = t => t.label.toLowerCase();

// c: {job, rank, isHR, solo, date, team:[{t,row}], cant, line, policy, today}
// Each letter makes one point about the rank, one about the person's work and one about AI. Keep it that short.
function letterBlocks(c) {
  const when = `**${long(c.date)}, at ${clock(c.date)}**`, lead = c.team[0], B = [];
  const p = s => s && B.push({ k: "p", s }), hand = s => B.push({ k: "hand", s });
  const open = (re, dear) => { B.push({ k: "subject", s: re }); p(dear); };
  const end = (n, t, s) => { B.push({ k: "sign", n, t }); B.push({ k: "stamp", s }); };
  const handover = () => {
    if (!lead) return p("We have not found a system that can do your work. We have set the date anyway.");
    const rest = c.team.slice(1).map(x => `**${x.row[0]}** will handle ${low(x.t)}`).join(", and ");
    p(`**${lead.row[0]}** will take over your ${low(lead.t)}. ` + (lead.t.unit === "%" ? `It got ${Math.round(100 - lead.row[2])}% of its test wrong. We have decided this is acceptable.` : "It came first among the systems we compared. It was not compared with you.") + (rest ? ` ${rest}.` : ""));
  };
  const cant = () => p(`We could not find a system that can ${c.cant}. It was not in your job description, so we did not know you were doing it.`);
  const body = `Your position as **${c.job}** will be taken over by AI on ${when}. You have **${c.pays} ${c.pays === 1 ? "payday" : "paydays"}** left.`;

  if (c.rank === "ceo") {
    open("Notice of Replacement", "Dear Employee,");
    p("We regret to inform you that your position is no longer needed. Most of your work is attending meetings and approving what others have prepared. A system can now do this for ~~a very small part of your sal~~");
    hand("wait, who is this going to?");
    p("Dear Sir or Madam,");
    p("Please disregard the above. It was sent to you by mistake.");
    p(`The position of **${c.job}** is not affected. It was never under review. Nobody has checked whether AI could do your work. We did not think we were allowed to ask.`);
    p(c.solo ? "We also reviewed the rest of your staff. It is only you. Please get some sleep." : "Everyone else's letters will go out as planned.");
    end("Human Resources", "With our sincere apologies", "VOID"); return B;
  }
  if (c.isHR) {
    open("Notice of Replacement", "Dear Colleague,"); p(body);
    p("You may recognise this letter. You wrote it. We have sent it many times with your signature, and only noticed the name when this one was printed.");
    p(c.line); handover(); cant();
    p("If you have any questions, please speak to ~~Human Resources~~");
    hand("I'm sorry. It's the only template we have.");
    end("Human Resources", "", "PROCESSED"); return B;
  }
  if (c.rank === "intern") {
    open("End of Internship", "Dear Intern,");
    p(`AI will take over your work as **${c.job}** on ${when}.`);
    p("You came here to learn. You learned the work of three people who had already left. Your certificate is ready for collection.");
  } else if (c.rank === "junior") {
    open("Notice of Replacement", "Dear [First Name],"); p(body);
    p("Your role was entry-level and asked for three years of experience. The system has none. We are willing to train it.");
  } else if (c.rank === "senior") {
    open("Notice of Replacement", "Dear Colleague,"); p(body);
    p("Last month we asked you to write down everything you know, to help the team. Thank you. It was very clear.");
  } else if (c.rank === "manager") {
    open("Notice of Replacement", "Dear Manager,"); p(body);
    p("When your team asked whether their jobs were safe, you said yes, because we told you to. You never asked us about your own.");
  } else if (c.rank === "director") {
    open("Notice of Replacement", "Dear Director,"); p(body);
    p("In March, you approved a plan to reduce staff by 20 percent. The plan did not include names. We have now finished the list.");
  } else if (c.rank === "free") {
    open("Notice to Suppliers", "Dear Supplier,");
    p(`You do not work here, so this is not a dismissal. We will simply stop sending you work as **${c.job}** on ${when}.`);
    p("Your invoice from March is still with Finance. Please do not follow up. The person handling it has also been replaced.");
  } else {
    open("Notice of Replacement", "Dear Colleague,"); p(body);
    p("When you joined, we told you we were a family. We have checked with Legal, and we are a company. The date falls just before the holiday bonus. This is a coincidence.");
  }
  p(c.line); handover(); cant(); if (c.rank !== "free") p(c.policy);
  end(c.rank === "free" ? "Accounts Payable" : "Human Resources", "This letter does not need a reply", c.rank === "intern" ? "COMPLETED" : "APPROVED");
  return B;
}

const plain = b => (b.s || [b.a, b.b, b.c, b.d, b.n, b.t].filter(Boolean).join(". ").replace(/\.\./g, ".")).replace(/~~(.+?)~~/g, "(crossed out: $1)").replace(/\*\*/g, "");

async function drawLetter(canvas, c) {
  const F = "Tinos,'Times New Roman',serif", H = "Caveat,'Segoe Print',cursive", W = 1080, M = 92, R = W - M;
  try { await Promise.race([Promise.all([`40px ${F}`, `bold 40px ${F}`, `italic 40px ${F}`, `600 60px ${H}`].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3000))]); } catch {}
  const blocks = letterBlocks(c); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paint = (g, draw) => {
    let y = 100; const ink = "#1b1c20";
    const words = (s, size, x0, w, style = "", gap = 1.34) => {
      const parts = []; let bold = false, cut = false;
      s.split(/(\*\*|~~)/).forEach(z => { if (z === "**") bold = !bold; else if (z === "~~") cut = !cut; else z.split(/(\s+)/).forEach(t => t && parts.push({ t, bold, cut })); });
      let x = x0; const lh = size * gap;
      parts.forEach((q, i) => {
        g.font = `${style} ${q.bold ? "bold" : ""} ${size}px ${F}`; const wide = g.measureText(q.t).width, sp = !q.t.trim();
        let run = wide; for (let j = i + 1; !sp && j < parts.length && parts[j].t.trim(); j++) run += g.measureText(parts[j].t).width;
        if (!sp && x + run > x0 + w && x > x0) { x = x0; y += lh; }
        if (sp && x === x0) return;
        if (draw) { const j = rnd() * 1.4 - .7; g.globalAlpha = .86 + rnd() * .14; g.fillStyle = ink; if (!sp) g.fillText(q.t, x, y + j); g.globalAlpha = 1;
          if (q.cut) { g.strokeStyle = "#b3202a"; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 2, y - size * .28 + rnd() * 5); g.lineTo(x + wide + 2, y - size * .28 + rnd() * 5 - 2); g.stroke(); } }
        x += wide;
      }); y += lh; return x;
    };
    // letterhead
    g.textBaseline = "alphabetic"; words("**HUMAN RESOURCES**", 50, M, R - M); words("Private and confidential", 32, M, R - M, "italic");
    if (draw) { g.fillStyle = ink; g.fillRect(M, y - 20, R - M, 3); g.fillRect(M, y - 13, R - M, 1); } y += 44;
    words(c.today.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), 34, M, R - M);
    words(`Our reference: HR-${c.ref}`, 34, M, R - M); y += 26;
    let stamp = null;
    for (const b of blocks) {
      if (b.k === "subject") { words(`**Re: ${b.s}**`, 41, M, R - M); y += 16; }
      if (b.k === "p") { words(b.s, 39, M, R - M); y += 20; }
      if (b.k === "h") { y += 14; words(`**${b.s}**`, 39, M, R - M); y += 6; }
      if (b.k === "row") { const y0 = y - 30; words(`${b.a}: **${b.b}**`, 37, M + 26, R - M - 26); words(b.c, 33, M + 26, R - M - 26); if (b.d) words(b.d, 34, M + 26, R - M - 26, "italic");
        if (draw) { g.fillStyle = "#1b1c2055"; g.fillRect(M, y0, 4, y - y0 - 22); } y += 14; }
      if (b.k === "hand") { y += 40; if (draw) { g.save(); g.translate(W / 2, y); g.rotate(-.05); g.font = `600 62px ${H}`; g.fillStyle = "#1c3fa8"; g.textAlign = "center"; g.fillText(b.s, 0, 0, W - 2 * M); g.restore(); } y += 70; }
      if (b.k === "sign") { y += 78; if (draw) { g.strokeStyle = "#1c3fa8"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); let x = M + 6; g.moveTo(x, y - 20); for (let i = 0; i < 9; i++) { const u = 22 + rnd() * 26; g.bezierCurveTo(x + 8, y - 90 + i * 6 + rnd() * 20, x + u, y - 60, x + u, y - 14 - rnd() * 18); x += u; } g.lineTo(x + 110, y - 34); g.stroke(); }
        y += 34; stamp = y - 60; words(b.n, 39, M, R - M); b.t && words(b.t, 33, M, 520, "italic"); y += 20; }
      if (b.k === "stamp" && draw) { g.save(); g.translate(R - 180, stamp); g.rotate(-.17); g.globalAlpha = .74; g.strokeStyle = g.fillStyle = "#b3202a"; g.lineWidth = 7; g.font = `bold 50px ${F}`; g.textAlign = "center"; const w = Math.min(380, g.measureText(b.s).width + 48); g.strokeRect(-w / 2, -50, w, 78); g.fillText(b.s, 0, 7, w - 30); g.restore(); }
    }
    y += 26; if (draw) { g.fillStyle = "#1b1c2088"; g.fillRect(M, y - 26, R - M, 1); } y += 10;
    words("**This letter is a joke. It is not a real notice, and the date is (mostly) made up.**", 34, M, R - M); words("AI test scores as of " + LINEUP + ".", 27, M, R - M); return y + 50;
  };
  const probe = document.createElement("canvas").getContext("2d"), h = Math.round(paint(probe, false));
  canvas.width = W; canvas.height = h; const g = canvas.getContext("2d");
  g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, W, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(60,50,30,${rnd() * .09})`; g.fillRect(rnd() * W, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  // coffee ring
  const cx = W - 190, cy = 190; for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(122,74,28,${.03 + rnd() * .1})`; g.lineWidth = 2 + rnd() * 7; g.beginPath(); const a = rnd() * 6.3; g.ellipse(cx + rnd() * 4, cy + rnd() * 4, 112 + rnd() * 5, 108 + rnd() * 5, 0, a, a + .4 + rnd() * 1.9); g.stroke(); }
  // toner streak and folds
  g.fillStyle = "rgba(20,20,30,.05)"; g.fillRect(W * .71, 0, 5, h);
  [1 / 3, 2 / 3].forEach(f => { const y = h * f, s = g.createLinearGradient(0, y - 34, 0, y + 34); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(.48, "rgba(0,0,0,.09)"); s.addColorStop(.5, "rgba(255,255,255,.75)"); s.addColorStop(.56, "rgba(0,0,0,.03)"); s.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = s; g.fillRect(0, y - 34, W, 68); });
  seed = 11; paint(g, true);
  return blocks.map(plain).join("\n");
}
