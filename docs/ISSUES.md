# Ten incoming defect tickets

The list gives symptoms and expected outcomes, not source locations or patches. Reproduce,
prioritize, fix, test and document evidence. Do not simply rewrite the app or patch fixture IDs.
See docs/SPEC.md for precise acceptance criteria. These are training-only defects in a local stack.

| Ticket | Severity | Reported behavior / acceptance |
|---|---|---|
| CW-01 Invalid credentials accepted | Critical | A known username with a wrong password can receive a token. Prove wrong/unknown credentials return 401 while valid credentials work; role is derived server-side. |
| CW-02 Unauthorized visibility changes | Critical | A signed-in viewer can change visibility through a direct API request despite the UI hiding the action. Enforce 403 at server; admin succeeds, invalid token gets 401. |
| CW-03 Hidden products leak | High | Inactive inventory can appear in search. Both roles must see only active items; admin hide/unhide updates search results. |
| CW-04 Incorrect literal name search | High | Padded/mixed-case terms and regex metacharacters yield wrong results or errors. Apply normalized literal prefix semantics, including A+B and .* cases. |
| CW-05 Category mismatches | High | Invalid/partial category values can act as valid filters; expected exact allowlist and AND combination, invalid → 400. |
| CW-06 Broken pagination and input bounds | High | First page skips results and invalid/unbounded inputs produce incorrect output or failures. Implement zero-based, bounded pagination and query-length validation; correct total/totalPages and empty-page behavior. |
| CW-07 Non-deterministic contract ordering | High | Results are sorted by price instead of the required stable name/id order. Duplicate names must have a deterministic tie-breaker across pages. |
| CW-08 Search does not scale | High | Broad searches perform poorly as dataset grows. Replace unbounded in-application materialization/filtering with indexed database predicates, sort and limit. Benchmark before/after and include explain evidence; do not reduce dataset or compromise correctness. |
| CW-09 Unreliable interaction under typing/filtering | Medium | Rapid typing starts excessive requests and slower old responses can overwrite newer ones; filtering on later pages does not reset page. Implement debounce, latest-result ownership, page reset, session/error handling and accessible feedback. |
| CW-10 Regression safety missing | High | Existing smoke tests do not prove any of the behavior above. Add meaningful unit, HTTP/real-Mongo integration and browser tests per specification, including negative security and race cases. Include test results and repeatability evidence. |

## Definition of done
Reproduce and link each ticket to test(s), implementation and verification (or explicitly mark it partial).
Required matrix (add rows or append columns):
| Ticket | Baseline reproduction | Fix / commit | Regression test | Result / limitation |
|---|---|---|---|---|
| CW-01 | | | | |
| CW-02 | | | | |
| CW-03 | | | | |
| CW-04 | | | | |
| CW-05 | | | | |
| CW-06 | | | | |
| CW-07 | | | | |
| CW-08 | | | | |
| CW-09 | | | | |
| CW-10 | | | | |
