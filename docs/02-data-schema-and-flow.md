# 02 · Data Schema & Data Flow

*What is collected, where it goes, who can see it, when it is deleted.*

## 1. Data-minimisation principle

Clarify collects the **least** it needs to return a useful card. One piece of evidence (link **or**
screenshot) is enough for a reviewer to understand the request. Full-video upload is **not** a default
entry point: it would raise privacy risk, data burden and accessibility barriers for older users.

## 2. The `request` record

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | yes | system-generated, e.g. `REQ-7F3K2A` |
| `createdAt` | timestamp | yes | submission time |
| `status` | enum | yes | `submitted` → `in_review` → `ready` |
| `category` | enum | no | chronic_disease / supplement / diet / device / general |
| `evidenceType` | enum | yes | `link` or `screenshot` |
| `evidenceValue` | string | yes | the URL, or the screenshot filename |
| `description` | string | **no** | optional one line from the user |
| `contactName` | string | no | only to allow follow-up; redacted from reviewers by default |
| `contactConsent` | bool | yes | explicit consent captured at submission |
| `followUpOk` | bool | no | granular consent: may identity be revealed for follow-up |
| `helperSubmitted` | bool | yes | true if a trusted helper submitted on someone's behalf |
| `retentionDays` | int | yes | default **30** |
| `expiresAt` | timestamp | yes | auto-deletion deadline (storage limitation) |
| `claimedBy` | string / null | no | reviewer who is handling it |
| `anomaly` | enum / null | no | broken_link / partial_evidence / needs_clinician |
| `card` | object / null | no | the published clarification card (see `docs/05`) |

We deliberately do **not** collect: account credentials, device identifiers, full video files (by
default), location, contacts, or any tracking/analytics signal.

## 3. Data flow (end to end)

```
1. Submit    user/helper → request{evidence, optional note, category, consent}
2. Queue     stored, status=submitted, expiresAt = now + 30 days; SUBMIT logged
3. Claim     reviewer opens → status=in_review, claimedBy set; identity REDACTED; CLAIM logged
4. Assist    AI drafts a neutral summary (no model reasoning stored)
5. Review    human writes five cues; tone-lint blocks verdict language
6. (Anomaly) if evidence unusable, reviewer flags it; ANOMALY logged; card explains next step
7. Publish   card attached, status=ready, returned to the user; PUBLISH logged
8. Expire    on/after expiresAt the whole record is purged; RETENTION_DELETE logged
9. (Any time) user can delete (USER_ERASURE) or export (USER_EXPORT) their own data
```

## 4. Audit log

Every transition above writes an entry `{at, event, ref, detail}` to an **append-only** log. Stewards
inspect it in the governance console (`system.html`). Events include `SUBMIT, CLAIM, RELEASE,
IDENTITY_REVEAL, ANOMALY, PUBLISH, RETENTION_DELETE, USER_ERASURE, USER_EXPORT`.

## 5. Retention & deletion
- **Storage limitation:** every record carries `expiresAt`; the retention engine runs on every load
  and on demand, purging anything past its deadline (logged).
- **Right to erasure:** the owner can delete any request immediately.
- **Right to access:** the owner can export a JSON copy of their own record.
- **No silent retention:** the user sees a live "auto-deletes in N days" countdown.
