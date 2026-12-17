# CodeWalnut | Java Full Stack Hiring Challenge — Brownfield Repair

**Track:** Java / Spring Boot / React / MongoDB · **Timebox:** 4–8 hours · **Target:** 2027 agentic engineering

## Your mission
Take ownership of an existing local catalog application. It starts with implemented but faulty behavior, deliberately incomplete testing and inefficient search. Investigate the ten tickets in docs/ISSUES.md, implement fixes and substantiate them with evidence. Treat this as an inherited codebase, not an invitation to rewrite everything.

Read [the complete specification](docs/SPEC.md) and [ten issue tickets](docs/ISSUES.md) before modifying code. The exercise is fictional; no customer or production data is used.

## Stack and boundaries
- Java 21, Spring Boot 3.5, Maven multi-module backend
- Auth service (8081): MongoDB auth database, BCrypt credentials, JWT issuance
- Catalog service (8082): separate MongoDB catalog database, search and admin visibility update
- React 19 + Vite + Bootstrap 5 (5173), browser calls two services through the Vite dev proxy
- MongoDB 7.0, 50,007 deterministic products, Docker Compose
- JUnit 5, Mockito, Spring Security testing and Playwright (starter tests are deliberately minimal)

## Quick start
Prerequisites: Git, Docker Engine/Desktop with Compose v2, network access to pull images and resolve dependencies. For iterative local development: JDK 21, Maven 3.9+, Node.js 22 LTS, npm, Python 3 (benchmark). Windows users may use PowerShell or WSL; use the shell-appropriate environment-variable syntax.

Clone the public assignment repository:
```sh
git clone https://github.com/CW-Codewalnut/codewalnut-catalog-repair.git
cd codewalnut-catalog-repair
git switch -c candidate/solution
docker compose up --build
```
If you received an offline Git bundle instead, replace the clone command with `git clone codewalnut-catalog-repair.bundle`.

First startup may take several minutes for dependency downloads and data seeding. In another terminal:
```sh
docker compose ps
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
docker compose exec mongo mongosh catalog --eval 'db.products.countDocuments({})'
```
Open http://localhost:5173. Expected data count: **50,007**. The baseline deliberately fails acceptance criteria. Use it only on localhost; never expose it to the internet.

Local-only accounts (seeded by auth service):
| Username | Password | Role |
|---|---|---|
| viewer | ViewerDemo123! | VIEWER |
| admin | AdminDemo123! | ADMIN |

The Compose signing secret is a known training-only value, not for real deployments. Do not commit real credentials, tokens, or external customer data. Mongo is bound to localhost; its training config has no access control.

### Development loop
Use Docker for everything, or run only Mongo via Docker and services from your IDE/terminals.
Set the SAME JWT_SECRET in both local backend processes (e.g. the training value in compose.yaml);
defaults point to localhost and separate databases.
```sh
docker compose up -d mongo
# Linux/macOS/WSL example:
export JWT_SECRET=local-training-only-not-a-prod-secret-1234567890
mvn -pl auth-service spring-boot:run
# separate terminal with same JWT_SECRET:
mvn -pl catalog-service spring-boot:run
# separate terminal:
cd frontend
npm ci
npm run dev
```
Do not run local processes on ports already occupied by Compose services. Rebuild/restart changed containers when using full Compose.
To reset only this exercise's local seeded data (destructive to its local Compose volume):
`docker compose down -v`, then `docker compose up --build`.

## Expectations
1. Read the acceptance criteria; create a short plan and use an AI coding agent as a collaborator.
2. Reproduce issues, prioritize security/data correctness, add regression tests, and fix all ten tickets.
3. Measure performance on the full dataset; record truthful commands/results and explain the query plan.
4. Add automated Java unit and API/integration tests, plus Playwright end-to-end cases. Do not bypass security in the application to make tests pass.
5. Review AI-generated code, validate assumptions, and demonstrate you understand every change.
6. Use small, meaningful Git commits. Do not edit the specification to weaken requirements.

## Suggested 6-hour plan (adjust within 4–8 hours)
| Time | Work |
|---|---|
| 30 min | Setup, read spec, plan and baseline |
| 60 min | Authentication, authorization and regression tests |
| 90 min | Search, indexes, pagination and error handling |
| 60 min | React/Bootstrap UX and request lifecycle |
| 75 min | Unit, integration and end-to-end tests |
| 45 min | Benchmark, review, docs, final commit |

## Verify and submit
```sh
mvn test
cd frontend
npm ci
npm run build
npx playwright install chromium
npm run test:e2e
cd ..
python3 scripts/benchmark.py --runs 60 --warmup 5
```
Run Playwright with the stack up; document any extra test prerequisites (e.g., Docker-backed integration tests).
Starter tests only check a DTO and the app shell; **a green starter suite does not mean the specification passes**.
Submit the solution branch or fork as instructed by the recruiter (PR preferred), plus:
- Updated README with exact run/test commands and any setup changes.
- [Design decisions](docs/DECISIONS.md), including trade-offs, known limitations and architecture.
- [Agentic work log](docs/AGENTIC_WORK_LOG.md) with at least three substantive, verified examples.
- [Performance evidence](docs/PERFORMANCE.md), including real results or an honest explanation if blocked.
- Issue resolution map: ticket → reproduction → fix → regression test → commit/evidence.
- Clean Git status, no build outputs, secrets or private AI conversation transcripts.

Stop at the timebox. Clearly mark completed, partial and outstanding items; honesty and prioritization matter. Optional extras do not compensate for core correctness. Be prepared for a live code walkthrough and a small follow-up change.
