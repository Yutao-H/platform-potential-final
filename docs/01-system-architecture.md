# 01 · System Architecture

*Clarify — web-based clarification support intervention · Platform Potentials MVS*

## 1. Technical description (one paragraph)

Clarify is a static, client-rendered web application (HTML/CSS/JS) backed by a small, role-aware data
store. In the prototype the store is the browser's `localStorage`, reached **only** through one
governed module (`assets/app.js`) that enforces the schema, the request lifecycle, retention,
deletion, role-based visibility and an append-only audit log. In a real deployment the same module
boundary would be re-pointed at a minimal server-side datastore sitting behind three authenticated
role endpoints (older user / trusted helper / restricted reviewer). There is no Douyin API client, no
scraper, no model server and no third-party login.

## 2. Layered view

```
Presentation     index · submit · my-requests · reviewer · system   (HTML + styles.css + chrome.js)
      │
Application       Clarify.*  lifecycle, claim/release, publish, anomalies, export
      │           A11y.*     accessibility preferences
      │
Governance        reviewerView() redaction · runRetention() · lintCue() verdict-blocking
      │           revealIdentity() logged · audit() append-only log
      │
Data store        prototype: localStorage   →   deployment: small role-scoped datastore
```

The **governance layer is not optional plumbing**: every read/write passes through it, so visibility,
retention and the no-verdict rule cannot be bypassed by a page. This is the principle carried since
Week 2 — *policy enforced in the system, not only written in a document.*

## 3. Full-stack requirements (deployment view)

| Concern | Prototype | Minimal real deployment |
|---|---|---|
| Front end | static HTML/CSS/JS | same, light templating |
| Hosting | `python3 -m http.server` / LAN | small community-run VPS |
| Store | `localStorage` | SQLite/Postgres, one small table |
| Auth | role chosen in UI | reviewer login only; users are link-based, no account |
| Roles | older_user · trusted_helper · reviewer | same three, server-enforced |
| AI | canned neutral-summary stub | a small LLM call for *summary only*, human-gated and logged |
| Retention | 30-day auto-purge in JS | scheduled deletion job |
| Audit | append-only log in store | append-only log table, steward-only |
| Network | optional LAN host | TLS, rate limiting, abuse controls |

## 4. Why this answers the Week 6 feedback

The earlier single-file experiment "only ran on one computer" and so did not test logic at an
infrastructural level. This MVS is now a **multi-role system over one governed data flow** with a
real lifecycle, retention engine and audit trail — the parts that *are* infrastructure logic. It can
also be hosted on a LAN and driven from a second device, crossing a genuine network boundary.

## 5. Request lifecycle (state machine)

```
submitted ──(reviewer claims)──▶ in_review ──(human publishes card)──▶ ready ──(retention)──▶ deleted
     ▲                               │                                                          ▲
     └────(reviewer releases)────────┘                                                          │
     └──────────────────── user erasure (any state) ────────────────────────────────────────────┘
```

## 6. Deliberate non-goals
Automated truth detection, scraping/downloading, full-video processing by default, cross-platform
sync, model training and account systems are out of scope by design (see `docs/03`, `docs/04`).
Adding any would require rewriting every layer above and is not what this MVS sets out to show.
