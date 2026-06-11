

const Clarify = (() => {
  const KEY   = "clarify.requests.v2";
  const LOG   = "clarify.audit.v2";
  const ROLE  = "clarify.role.v2";
  const RETENTION_DAYS = 30;

  const SLA_HOURS = { urgent: 6, priority: 24, routine: 72 };
  const REVIEWER_CAPACITY_PER_DAY = 8;   // cards one trained volunteer can clear/day
  const ACTIVE_REVIEWERS = 4;            // assumed roster size for capacity planning
  function slaFor(priority){ return (SLA_HOURS[priority] || SLA_HOURS.routine) * 36e5; }
  /* auto-triage from category + the user's "urgent?" hint */
  function triage(category, urgentHint){
    if (urgentHint) return "urgent";
    if (category === "chronic_disease" || category === "supplement") return "priority";
    return "routine";
  }

  /* ---------------- audit log (append-only) ---------------- */
  function logs() { try { return JSON.parse(localStorage.getItem(LOG)) || []; } catch { return []; } }
  function audit(event, ref, detail) {
    const entry = { at: Date.now(), event, ref: ref || "—", detail: detail || "" };
    const l = logs(); l.unshift(entry); localStorage.setItem(LOG, JSON.stringify(l.slice(0, 200)));
    return entry;
  }
  function clearLog() { localStorage.setItem(LOG, "[]"); }

  /* ---------------- store ---------------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
  function persist(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  /* retention engine: enforced storage limitation, logged */
  function runRetention(list) {
    const now = Date.now();
    const expired = list.filter(r => r.expiresAt && r.expiresAt <= now);
    if (expired.length) {
      expired.forEach(r => audit("RETENTION_DELETE", r.id, `record passed ${r.retentionDays}-day limit; purged`));
      const kept = list.filter(r => !(r.expiresAt && r.expiresAt <= now));
      persist(kept);
      return kept;
    }
    return list;
  }

  function all()  { return runRetention(load()); }
  function get(id){ return all().find(r => r.id === id); }

  function create(data) {
    const list = all();
    const now = Date.now();
    const priority = triage(data.category, data.urgent);
    const req = {
      id: "REQ-" + now.toString(36).toUpperCase().slice(-6),
      createdAt: now,
      status: "submitted",                 // submitted -> in_review -> ready
      priority,                             // urgent | priority | routine
      slaDueAt: now + slaFor(priority),     // service-level target
      category: data.category || "general",
      evidenceType: data.evidenceType,      // link | screenshot
      evidenceValue: data.evidenceValue,
      description: data.description || null, // optional
      contactName: data.contactName || "(not provided)",
      contactConsent: !!data.contactConsent,
      followUpOk: !!data.followUpOk,         // granular consent
      helperSubmitted: !!data.helperSubmitted,
      retentionDays: RETENTION_DAYS,
      expiresAt: now + RETENTION_DAYS * 864e5,
      claimedBy: null,
      card: null,
      anomaly: null                          // e.g. broken_link | partial_evidence
    };
    list.unshift(req);
    persist(list);
    audit("SUBMIT", req.id, `${req.evidenceType} evidence; priority=${priority}; consent=${req.contactConsent}`);
    return req;
  }

  function update(id, patch, logEvent) {
    const list = all();
    const i = list.findIndex(r => r.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], ...patch };
    persist(list);
    if (logEvent) audit(logEvent, id, patch.status ? `status -> ${patch.status}` : "");
    return list[i];
  }

  function claim(id, reviewer) {
    const r = get(id); if (!r) return null;
    audit("CLAIM", id, `claimed by ${reviewer}`);
    return update(id, { status: "in_review", claimedBy: reviewer });
  }
  function release(id) {
    audit("RELEASE", id, "returned to queue");
    return update(id, { status: "submitted", claimedBy: null });
  }

  function publish(id, card) {
    audit("PUBLISH", id, `card published by ${card.reviewer}; ai_assisted=${card.aiAssisted}`);
    return update(id, { status: "ready", card });
  }

  function flagAnomaly(id, kind, reviewer) {
    const labels = {
      broken_link: "link unreachable / expired",
      partial_evidence: "screenshot incomplete",
      needs_clinician: "requires a real clinician"
    };
    audit("ANOMALY", id, `${reviewer} flagged: ${labels[kind] || kind}`);
    return update(id, { anomaly: kind });
  }

  function remove(id) {                        // user right to erasure
    audit("USER_ERASURE", id, "deleted by owner");
    persist(all().filter(r => r.id !== id));
  }

  /* ---------------- governance: role-based visibility ----------------
     Reviewer is a RESTRICTED role. They get evidence + description but
     NOT the contact identity by default. Identity is revealed only via
     an explicit, logged follow-up action. */
  function reviewerView(req) {
    return { ...req, contactName: "[withheld — follow-up not yet authorised]", _identityRedacted: true };
  }
  function revealIdentity(id, reviewer, reason) {
    const r = get(id); if (!r) return null;
    audit("IDENTITY_REVEAL", id, `${reviewer}; reason: "${reason}"`);
    return r.contactName;
  }

  /* ---------------- AI assist (summary only, never a judge) ----------------
     Canned, transparent stand-in. No model is called, by design, to keep
     the prototype within the unit's technical scope. */
  function aiDraftSummary(req) {
    const what = req.evidenceType === "link"
      ? "a short health video shared on Douyin"
      : "a screenshot of a Douyin health post";
    const desc = req.description ? ` The person noted: “${req.description}”.` : "";
    return `AI summary draft (unverified, not a verdict): This request concerns ${what}.${desc} `
      + `The clip appears to make a health-related claim. It is not yet established who produced it, `
      + `whether a product is being promoted, or whether any cited authority is genuine. A human `
      + `reviewer must confirm each cue below before publishing.`;
  }

  /* tone lint — flags forbidden binary-verdict language in a cue */
  function lintCue(text) {
    const banned = /\b(true|false|fake|real|hoax|debunk(ed)?|confirmed true|proven|100%|guaranteed)\b/i;
    return banned.test(text)
      ? { ok: false, msg: "Avoid true/false-style verdicts. Describe the cue, do not rule on the claim." }
      : { ok: true, msg: "No verdict language detected." };
  }

  /* ---------------- stats for dashboards ---------------- */
  function stats() {
    const a = all();
    return {
      total: a.length,
      submitted: a.filter(r => r.status === "submitted").length,
      inReview: a.filter(r => r.status === "in_review").length,
      ready: a.filter(r => r.status === "ready").length
    };
  }

  /* ---------------- operations / load metrics ----------------
     Everything a steward needs to reason about the system UNDER LOAD. */
  function metrics() {
    const a = all(), now = Date.now();
    const backlog = a.filter(r => r.status === "submitted");
    const inReview = a.filter(r => r.status === "in_review");
    const ready = a.filter(r => r.status === "ready");
    const open = a.filter(r => r.status !== "ready");

    // time-to-clarification (submit -> publish), median over published cards
    const ttc = ready.filter(r => r.card).map(r => r.card.publishedAt - r.createdAt).sort((x,y)=>x-y);
    const medianTTC = ttc.length ? ttc[Math.floor(ttc.length/2)] : 0;

    // throughput
    const publishedLast24h = ready.filter(r => r.card && now - r.card.publishedAt < 864e5).length;
    const publishedLast7d  = ready.filter(r => r.card && now - r.card.publishedAt < 7*864e5).length;

    // SLA: open requests already past their target
    const slaBreaches = open.filter(r => r.slaDueAt && r.slaDueAt < now);
    const atRisk = open.filter(r => r.slaDueAt && r.slaDueAt >= now && r.slaDueAt - now < 6*36e5);

    // capacity: daily clearing capacity vs current open load
    const dailyCapacity = REVIEWER_CAPACITY_PER_DAY * ACTIVE_REVIEWERS;
    const utilisation = dailyCapacity ? Math.min(999, Math.round(open.length / dailyCapacity * 100)) : 0;
    const oldestBacklogAge = backlog.length ? now - Math.min(...backlog.map(r=>r.createdAt)) : 0;

    const byPriority = ["urgent","priority","routine"].map(p => ({ p, n: a.filter(r=>r.priority===p).length }));
    const byCategory = {};
    a.forEach(r => byCategory[r.category] = (byCategory[r.category]||0)+1);

    return {
      total:a.length, backlog:backlog.length, inReview:inReview.length, ready:ready.length,
      medianTTC, publishedLast24h, publishedLast7d,
      slaBreaches:slaBreaches.length, atRisk:atRisk.length,
      dailyCapacity, utilisation, oldestBacklogAge,
      reviewers:ACTIVE_REVIEWERS, capacityPer:REVIEWER_CAPACITY_PER_DAY,
      byPriority, byCategory
    };
  }

  /* reviewer workload split (who is carrying what) */
  function reviewerLoad() {
    const map = {};
    all().filter(r => r.status === "in_review" && r.claimedBy).forEach(r => map[r.claimedBy] = (map[r.claimedBy]||0)+1);
    return map;
  }

  /* ---------------- load simulation (demonstrate the system at volume) ----
     Generates synthetic requests so the queue, capacity model and SLA panel
     can be observed under realistic load. Clearly logged as simulation. */
  function seedMany(n) {
    const cats = ["chronic_disease","supplement","diet","device","general"];
    const samples = [
      "Says you can stop blood-pressure medicine if you drink this.",
      "Claims this tea reverses diabetes in a month.",
      "An expert in a white coat recommends this joint supplement.",
      "Video says hospitals hide this cheap cure.",
      "Promises weight loss without diet using this device."
    ];
    const list = all(); const now = Date.now();
    for (let i=0;i<n;i++){
      const cat = cats[Math.floor(Math.random()*cats.length)];
      const urgent = Math.random() < 0.12;
      const priority = triage(cat, urgent);
      const ago = Math.floor(Math.random()* 60) * 36e5;   // up to ~2.5 days old
      const created = now - ago;
      list.push({
        id: "REQ-" + (now+i).toString(36).toUpperCase().slice(-6),
        createdAt: created, status: "submitted", priority, slaDueAt: created + slaFor(priority),
        category: cat, evidenceType: Math.random()<.5?"link":"screenshot",
        evidenceValue: Math.random()<.5?"https://v.douyin.com/sim/"+i:"sim-screenshot-"+i+".png",
        description: samples[Math.floor(Math.random()*samples.length)],
        contactName:"(simulated)", contactConsent:true, followUpOk:Math.random()<.4, helperSubmitted:Math.random()<.3,
        retentionDays:RETENTION_DAYS, expiresAt: created + RETENTION_DAYS*864e5, claimedBy:null, card:null, anomaly:null
      });
    }
    persist(list);
    audit("LOAD_SIM", "—", `generated ${n} simulated requests`);
  }

  /* auto-process the backlog (simulate reviewers clearing load) */
  function autoProcess(n) {
    const queue = all().filter(r => r.status !== "ready")
      .sort((a,b)=> rank(b)-rank(a));   // urgent + oldest first
    let done = 0;
    for (const r of queue) {
      if (done >= n) break;
      publish(r.id, {
        publishedAt: Date.now(),
        reviewer: "Reviewer #R-" + (10 + (done % ACTIVE_REVIEWERS)),
        aiAssisted: true,
        cues: {
          source:"The poster shows no verifiable identity or medical credential.",
          commercial:"Check whether the clip promotes or links to a product.",
          authority:"Note any white coat or “expert” caption used to look official.",
          uncertainty:"This claim lacks reliable medical evidence; treat with caution.",
          next:"Ask a registered doctor before acting; bring a family member."
        }
      });
      done++;
    }
    audit("AUTO_PROCESS", "—", `cleared ${done} request(s) from backlog`);
    return done;
  }
  function rank(r){ const p={urgent:3,priority:2,routine:1}[r.priority]||1; return p*1e13 - r.createdAt; }

  /* ---------------- queue search + sort + pagination ---------------- */
  function queue({ search="", filter="all", sort="priority", page=0, pageSize=8 } = {}) {
    let items = all().filter(r => r.status !== "ready");
    if (filter !== "all") items = items.filter(r => r.status === filter);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(r => (r.id+" "+r.category+" "+(r.description||"")+" "+r.evidenceValue).toLowerCase().includes(q));
    }
    if (sort === "priority") items.sort((a,b)=>rank(b)-rank(a));
    else if (sort === "sla")  items.sort((a,b)=>a.slaDueAt-b.slaDueAt);
    else items.sort((a,b)=>a.createdAt-b.createdAt);   // oldest
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total/pageSize));
    return { items: items.slice(page*pageSize, page*pageSize+pageSize), total, pages, page };
  }

  /* ---------------- roles ---------------- */
  function role()      { return localStorage.getItem(ROLE) || "older_user"; }
  function setRole(r)  { localStorage.setItem(ROLE, r); }

  /* ---------------- export (right to access) ---------------- */
  function exportRequest(id) {
    const r = get(id); if (!r) return;
    audit("USER_EXPORT", id, "owner exported a copy of their data");
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u; a.download = `clarify-${id}.json`; a.click();
    URL.revokeObjectURL(u);
  }

  /* ---------------- demo seed ---------------- */
  function seedIfEmpty() {
    if (load().length) return;
    const now = Date.now();
    const ready = {
      id: "REQ-7F3K2A", createdAt: now - 26*36e5, status: "ready",
      priority: "priority", slaDueAt: now - 26*36e5 + slaFor("priority"),
      category: "chronic_disease", evidenceType: "link",
      evidenceValue: "https://v.douyin.com/example-health-clip/",
      description: "My mother saw an “old TCM doctor” say eating this every day lowers blood pressure and lets you stop medication. Can you check it for her?",
      contactName: "Ms. Chen", contactConsent: true, followUpOk: true, helperSubmitted: true,
      retentionDays: RETENTION_DAYS, expiresAt: now + 4*864e5, claimedBy: "Reviewer #R-14", anomaly: null,
      card: {
        publishedAt: now - 2*36e5, reviewer: "Reviewer #R-14 (community volunteer, health-comms trained)", aiAssisted: true,
        cues: {
          source: "This video does not show the poster's real identity or any medical credential. The account name includes “old TCM doctor”, but no licence or institution is shown anywhere on the page. The source cannot be verified — that does not prove the content is wrong, but it means you cannot tell who is speaking.",
          commercial: "In the second half, the video pushes viewers to “tap the link below to buy” a supplement. When a piece of health information is also selling something, its purpose may not be only to inform you — it may be to make a sale.",
          authority: "The video uses a white coat, a hospital-sounding background and an “expert” caption to look authoritative. These are common authority-packaging techniques: they look official, but looking official is not the same as being official.",
          uncertainty: "The claim that you can “stop medication and lower blood pressure with food alone” is not supported by reliable medical evidence, and stopping prescribed medication on your own can be dangerous. We cannot judge this video true or false for you, but we can tell you this is a claim to treat with caution.",
          next: "Do not stop or change any medication based on this video. Bring the video to your community doctor or a doctor at a registered hospital and ask before you decide. If someone in your family can ask together with you, it will be easier."
        }
      }
    };
    const pending = {
      id: "REQ-4M2P9X", createdAt: now - 3*36e5, status: "submitted",
      priority: "priority", slaDueAt: now - 3*36e5 + slaFor("priority"),
      category: "supplement", evidenceType: "screenshot", evidenceValue: "douyin-screenshot-2026.png",
      description: "A video says this tea cures diabetes in 30 days.",
      contactName: "Mr. Wang", contactConsent: true, followUpOk: false, helperSubmitted: false,
      retentionDays: RETENTION_DAYS, expiresAt: now + 30*864e5, claimedBy: null, anomaly: null, card: null
    };
    persist([pending, ready]);
    audit("SEED", "—", "demo data loaded");
  }

  return {
    all, get, create, update, claim, release, publish, flagAnomaly, remove,
    reviewerView, revealIdentity, aiDraftSummary, lintCue, stats,
    role, setRole, exportRequest, logs, clearLog, audit, seedIfEmpty,
    metrics, reviewerLoad, seedMany, autoProcess, queue, triage,
    RETENTION_DAYS, SLA_HOURS, ACTIVE_REVIEWERS, REVIEWER_CAPACITY_PER_DAY
  };
})();


const A11y = (() => {
  const SCALE = "clarify.a11y.scale", CONTRAST = "clarify.a11y.contrast";
  const scales = { normal: 1, large: 1.16, xlarge: 1.34 };
  function applyScale(name) {
    document.documentElement.style.setProperty("--scale", scales[name] || 1);
    localStorage.setItem(SCALE, name);
    document.querySelectorAll("[data-scale]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.scale === name)));
  }
  function applyContrast(on) {
    document.body.classList.toggle("contrast", on);
    localStorage.setItem(CONTRAST, on ? "1" : "0");
    const b = document.querySelector("[data-contrast]"); if (b) b.setAttribute("aria-pressed", String(on));
  }
  function init() {
    applyScale(localStorage.getItem(SCALE) || "normal");
    applyContrast(localStorage.getItem(CONTRAST) === "1");
    document.querySelectorAll("[data-scale]").forEach(b => b.addEventListener("click", () => applyScale(b.dataset.scale)));
    const c = document.querySelector("[data-contrast]");
    if (c) c.addEventListener("click", () => applyContrast(!document.body.classList.contains("contrast")));
  }
  return { init };
})();

/* ---------------- shared helpers ---------------- */
function toast(msg){ let t=document.querySelector(".toast"); if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t);} t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); }
function fmtDate(ts){ return new Date(ts).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); }
function fmtTime(ts){ return new Date(ts).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit"}); }
function daysLeft(ts){ return Math.max(0, Math.ceil((ts - Date.now())/864e5)); }
function qs(k){ return new URLSearchParams(location.search).get(k); }
function escapeHtml(s){ return (s||"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

/* scroll reveal */
function initReveal(){
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(el=>el.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }), {threshold:.08, rootMargin:"0px 0px -5% 0px"});
  els.forEach(el => io.observe(el));
  // safety net: never leave content hidden
  setTimeout(()=>els.forEach(el=>el.classList.add("in")), 3000);
}

document.addEventListener("DOMContentLoaded", () => { A11y.init(); Clarify.seedIfEmpty(); initReveal(); });
