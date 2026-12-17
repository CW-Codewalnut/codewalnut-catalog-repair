# Functional and technical specification — SearchHub catalog

## 1. Business context
A fictional internal inventory team needs fast, accurate search across a large catalog.
Viewers can find active products; admins also hide/unhide products. The workflow should remain
responsive during rapid typing. A user must authenticate; the browser is not trusted for authorization.

## 2. Architecture guidance
```mermaid
flowchart LR
  U[React + Bootstrap] -->|POST login| A[Auth service]
  U -->|Bearer JWT + search / update| C[Catalog service]
  A -->|BCrypt lookup| AU[(auth.users)]
  C -->|Indexed query| P[(catalog.products)]
  A -. signs short-lived JWT .-> U
  C -. verifies signature, expiry, issuer, role .-> C
```
Services are independently runnable modules and own separate Mongo databases (one instance for the lab).
The UI calls relative /api routes via Vite proxy. No gateway, Kafka, Kubernetes, distributed transactions,
cloud deployment or elaborate DDD needed. Keep controllers focused on transport, services on business rules
and data/query access explicit. Use DTOs so database/internal fields are not leaked.

## 3. Data model and deterministic fixtures
Catalog collection: products. Fields:
| Field | Type / rule |
|---|---|
| _id | String, unique |
| name | Display name |
| nameKey | Lowercase normalized name, use for literal prefix matching; already seeded |
| category | TOOLS, OFFICE, ELECTRONICS |
| priceCents | Integer minor currency units (USD cents for this lab) |
| active | Boolean, only active products are searchable |
Auth collection: users (username as _id, BCrypt passwordHash, role).
Seed: 50,000 generated Item rows + 7 explicit fixtures; 50,007 total.

| ID | Name | Category | Active |
|---|---|---|---|
| FIX-001 | Alpha Drill | TOOLS | true |
| FIX-002 | Alpha Drill | TOOLS | true |
| FIX-003 | Alpha Driver | TOOLS | true |
| FIX-004 | Alpha Hidden | TOOLS | false |
| FIX-005 | A+B Adapter | ELECTRONICS | true |
| FIX-006 | AB Adapter | ELECTRONICS | true |
| FIX-007 | Alpha Notebook | OFFICE | true |

## 4. API contract (must implement/restore)
### Login — POST /api/auth/login (public)
Request: `{"username":"viewer","password":"ViewerDemo123!"}`
Response 200: `{"accessToken":"<signed JWT>","role":"VIEWER"}`.
Validate nonblank inputs (400); unknown user or wrong password (401, same generic message).
Verify BCrypt password hash; never include password/hash in response, logs or JWT.
Server derives role from stored account. Token has subject, issuer codewalnut-catalog, expiry 30 minutes,
roles claim array. Validate signature, issuer and expiry in catalog. Missing, malformed, invalid or expired
token → 401. Valid token without required role → 403.
Use stateless bearer auth; no custom token cryptography. Browser keeps token in memory and clears it on
sign-out / 401; page refresh may require sign-in. No registration, refresh token or OAuth provider needed.

### Search — GET /api/products/search
Requires VIEWER or ADMIN bearer JWT.
Example: `/api/products/search?q=alpha&category=TOOLS&page=0&size=2`.

| Parameter | Default | Validation / semantics |
|---|---|---|
| q | empty | Trim, lowercase with Locale.ROOT; literal prefix against nameKey; max 80 characters after trim; blank matches all active products. Regex characters are literal, not patterns. |
| category | empty | Trim; empty means all. Otherwise exact enum value TOOLS, OFFICE, ELECTRONICS (case-sensitive). Unknown value → 400. |
| page | 0 | Zero-based integer, 0–1000 inclusive; invalid → 400. |
| size | 20 | Integer 1–100 inclusive; invalid → 400. |

Search predicate must always include active=true; combine q AND category. Sort nameKey ascending,
then _id ascending (deterministic tie-breaker). Apply pagination in MongoDB, not Java or browser.
total is exact number of matching active documents before pagination; totalPages = ceil(total/size),
zero if no results; out-of-range valid page returns empty items with unchanged total.
Response 200 shape:
```json
{
  "items": [
    {"id":"FIX-001","name":"Alpha Drill","category":"TOOLS","priceCents":10000},
    {"id":"FIX-002","name":"Alpha Drill","category":"TOOLS","priceCents":12000}
  ],
  "page":0,"size":2,"total":3,"totalPages":2
}
```
Search returns public fields only. Invalid input returns 400 (not 500); error UI communicates failure.
No full text/fuzzy/substring matching required. Do not build regex from raw user input.

### Update visibility — PATCH /api/products/{id}/visibility
ADMIN only. Body `{"active":false}` or `{"active":true}`.
Success 204; unknown id 404; missing/null/wrong type active invalid 400 (Boolean coercion policy may
be enforced by validation/Jackson config). Unauthorized 401 / viewer 403.
Hidden items disappear for both roles on subsequent searches. Unhide via API; admin UI only needs Hide.
No changes to unrelated fields. Idempotent sets are allowed.

## 5. Required React + Bootstrap experience
- Responsive, accessible sign-in form with labels, meaningful error/loading state, no hardcoded role.
- Authenticated search with labeled name prefix input, category selector, paginated results, total count,
  Previous/Next and clear empty/loading/error states. Display price in USD (e.g. $100.00).
- Debounce input by ~250–400 ms; do not issue a request per keystroke. Reset page to zero when query/category
  changes. Aborted or stale responses must not override newer request results or loading state.
- Server pagination only; no client fetch-all. Admin can hide a result; viewer cannot see the control.
- Handle 401 by clearing session and prompting sign-in; handle 403 and other errors visibly.
- Accessible labels and keyboard interaction, responsive table/cards, no unrelated UI work.

## 6. Performance expectations
Full 50,007-document seed. Search in Mongo using normalized prefix and exact filters; avoid findAll,
Java-side filtering/sorting, unbounded payloads, or raw regex. Create appropriate indexes (e.g.
active/nameKey/_id; active/category/nameKey/_id), justify based on query shape and explain plan.
Ensure deterministic page order and bounded request size; cap deep pagination using spec.
Aim for warmed p95 <=200 ms for 60 sequential broad searches on a reasonable local machine; this
is a diagnostic goal, not a hardware-independent gate. Measure using provided benchmark script and
record hardware, seed size, run count, p50, p95, max, query plan / docs/keys examined and trade-offs.
If slower, explain and prioritize correctness. Repair track: measure baseline and repaired version on same
dataset/query/machine; baseline may be incorrect, so acknowledge unequal results and compare only
where outputs are valid. Discuss exact-count overhead and deep-page alternatives; no Atlas Search required.

## 7. Minimum acceptance evidence (automated wherever practical)
| ID | Expected behavior on clean seed |
|---|---|
| A1 | Correct viewer login issues JWT; wrong password and unknown user both 401. |
| A2 | Missing/invalid/expired token 401; viewer PATCH 403; admin hide 204, unhide restores; unknown ID 404. |
| A3 | q=" ALPHA ", category TOOLS returns exactly FIX-001, FIX-002, FIX-003 in order; never FIX-004. |
| A4 | q="A+B" returns only FIX-005; q=".*" returns zero, not the catalog. |
| A5 | category OFFICE with q=alpha returns FIX-007; invalid category TO → 400. |
| A6 | q=alpha/category TOOLS,size=2,page=0 returns FIX-001/002,total=3,totalPages=2; page=1 returns FIX-003; page=2 empty,total=3. |
| A7 | Negative page, page=1001, size=0, size=101, q length >80 and nonnumeric size → 400. No matches → total=0,totalPages=0. |
| A8 | Search default/broad query uses Mongo filter, sort and limit with evidence on 50,007 documents; no application materialization. |
| A9 | UI login, search/filter, pagination, no results and invalid credentials. Rapid typing debounces and latest query wins even when older response is delayed. Query/filter resets the page. |
| A10 | Admin can hide a product via UI; viewer cannot; after hide search excludes it. 401 clears auth; API failure is visible. |

## 8. Testing expectations
- Java unit tests: normalization/validation, pagination behavior, password verification and core search logic
  (extract pure logic if useful); use meaningful assertions, not coverage-only tests.
- API/integration tests: actual security filter chain and HTTP status; signed/invalid/expired tokens,
  role enforcement, Mongo filtering/sorting/paging with real Mongo (Compose or Testcontainers).
  If using a test DB, isolate fixtures and clean them up. Mocked JWT tests alone do not prove signature verification.
- Playwright: at least 3 meaningful browser journeys (viewer login/search/paging, invalid credentials or
  failure, admin visibility vs viewer). Test rapid typing/stale responses (Playwright routing is acceptable).
  Restore mutated fixtures or use isolation so tests repeat. Tests should run without external services other
  than provided local stack. Explain any tests that cannot run in your environment.
- Keep test behavior deterministic; demonstrate failure before repair and success afterwards for key defects.

## 9. Agentic engineering
You may use AI/agentic tools and IDE assistants. Start with acceptance criteria, plan small changes, ask the
agent for alternatives and tests, inspect generated diffs, independently verify behavior, challenge at least
one material proposal, and document decisions plus evidence. Never submit credentials, private transcripts,
proprietary code or fabricated validation. Blindly generated code is not evidence of engineering ability.

## 10. Scope cuts
No production hosting, user registration, third-party SSO, refresh token, payments, external services,
mobile native application, or sophisticated design system. Training fixture passwords/secret are local-only.
Production considerations (TLS, rotation, identity provider, DB auth, rate limiting, observability) can be
discussed briefly in decisions but not required to implement. Timebox 4–8 hours; prioritize security,
correctness, search performance, tests, and then polish.
