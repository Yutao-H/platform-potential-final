# 10 · Operations & Load

*Treating Clarify as a service that must keep its promises at volume — not just a screen.*

## 1. Why "load" matters for this intervention
A clarification service only reduces the verification burden if it answers people **in time.** An
older user who is about to stop their medication cannot wait three days. So the system must be
reasoned about operationally: how deep is the backlog, how fast are cards produced, how many reviewers
are needed, and which requests are about to miss their target. The operations dashboard
(`operations.html`) makes all of this measurable from the live store.

## 2. Triage & service levels (SLA)
Every request is auto-triaged to a priority on submission (`Clarify.triage`):

| Priority | Trigger | SLA target |
|---|---|---|
| **Urgent** | user marks "this feels urgent" (e.g. may stop medication / buy today) | **6 hours** |
| **Priority** | chronic-disease or supplement/"cure" topics | **24 hours** |
| **Routine** | everything else | **72 hours** |

The SLA target is stored as `slaDueAt`. An open request past `slaDueAt` is an **SLA breach**; one within
six hours of it is **at risk.** These drive escalation, not punishment.

## 3. Capacity model
Capacity is deliberately simple and honest:

```
daily capacity = ACTIVE_REVIEWERS (4) × REVIEWER_CAPACITY_PER_DAY (8 cards) = 32 cards/day
utilisation    = open requests ÷ daily capacity
```

When utilisation exceeds 100%, the dashboard flags **over capacity** — the steward's signal to recruit
or roster more reviewers, or to widen routine SLA targets. This is the kind of staffing decision a real
community-run service must make, surfaced as a number rather than a guess.

## 4. Metrics the dashboard computes (`Clarify.metrics`)
- **Backlog depth** and **oldest backlog age**
- **In review** count and **per-reviewer workload** (`Clarify.reviewerLoad`)
- **Throughput:** cards published in the last 24 hours and 7 days
- **Median time-to-clarification** (submission → publish) across completed cards
- **SLA breaches** and **at-risk** counts
- **Load vs capacity** (utilisation %)
- **Mix by priority and by topic** (for staffing and training focus)

## 5. Load simulation (how to demonstrate it)
Because the prototype carries no real traffic, the dashboard can generate synthetic volume
(`Clarify.seedMany`) and simulate reviewers clearing it (`Clarify.autoProcess`, which works urgent +
oldest first). This lets a marker watch backlog, utilisation, throughput and SLA respond in real time.
Every simulation action is written to the audit log (`LOAD_SIM`, `AUTO_PROCESS`) so it is never mistaken
for real activity.

## 6. Queue management at volume
The reviewer workspace scales with the queue: **search**, **sort** (priority+age / SLA due / oldest),
**status filter** and **pagination** (`Clarify.queue`). Priority badges and SLA countdowns appear on
every queue item so a reviewer always works the most time-critical request next.

## 7. Deployment notes
In production the same metrics would be computed server-side over the request table, the retention and
auto-purge jobs would run on a scheduler, and SLA breaches could raise a steward alert. None of this
changes the model above — only where it runs. The capacity numbers are assumptions to be replaced with
the real roster once a community team is staffed.
