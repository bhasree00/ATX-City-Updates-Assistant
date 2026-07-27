# Austin Municipal Updates Assistant — Project Plan

**Document status:** Active source of truth  
**Last updated:** 2026-07-27  
**Current milestone:** Milestone 0 — Foundation  
**Next executable task:** Complete the representative-source parsing spike described in Milestone 1.

## 1. Purpose and working protocol

This document is the durable, chat-independent source of truth for the project. It records the product intent, scope, verified implementation state, architecture, data contracts, decisions, milestones, validation requirements, and operating conventions needed by future contributors and AI agents.

Every contributor must:

1. Read this document and `BUSINESS_OVERVIEW.md` before changing the project.
2. Inspect the repository and external dependencies rather than trusting this document blindly.
3. Select work from the current milestone or the first unblocked backlog item.
4. Avoid marking work complete until its stated acceptance criteria have been verified.
5. Record material product, data, architecture, security, or operating decisions in the decision log.
6. Update the current state, milestone checklist, validation results, progress log, and next executable task before handing off.
7. Never record secrets, tokens, private credentials, or sensitive user data in repository files.

### Status vocabulary

- **Not started:** No implementation work exists.
- **In progress:** Work exists, but acceptance criteria are not satisfied.
- **Blocked:** Progress requires a named dependency or decision.
- **Done:** Acceptance criteria have been verified and the evidence is recorded.
- **Deferred:** Intentionally postponed with a documented reason.

## 2. Business objective and MVP

The product makes Austin municipal decision-making easier to follow by converting dense official meeting records into concise, source-backed answers. Its value is not merely fluent summarization; it is a faster path from a natural-language question to dated, attributable public evidence.

### Primary users

- Residents seeking understandable local-government updates.
- Journalists and civic researchers investigating decisions over time.
- Neighborhood and advocacy groups tracking specific issues.
- Local businesses monitoring policies, infrastructure, and development.

### Supported MVP journeys

- Ask what Austin City Council discussed or decided during an explicit date range.
- Narrow a question to housing, transportation, or land use/zoning.
- Review claim-level citations, meeting dates, document types, and source excerpts.
- See what dates and document types the application currently covers.
- Receive a clear insufficient-evidence response instead of an unsupported answer.
- Submit anonymous usefulness or citation-problem feedback.

### MVP success criteria

- Regular City Council records from January 2025 onward can be ingested repeatably.
- Re-running unchanged ingestion does not create duplicate active documents or chunks.
- Every chunk is traceable to an official URL, source snapshot, meeting, agenda item when applicable, parser version, chunking version, and embedding version.
- Date and domain constraints are applied during retrieval.
- Material answer claims cite retrieved evidence that supports them.
- Official actions are distinguished from proposals and meeting discussion.
- The system abstains or qualifies the answer when evidence is inadequate or conflicting.
- A versioned evaluation set records retrieval, citation, groundedness, latency, and cost baselines.
- A public, rate-limited web application is deployed reproducibly.

### Explicit non-goals

- Exhaustive coverage of every Austin board, commission, corporation, and department.
- Work sessions, budget meetings, AHFC meetings, and non-regular meeting types in the initial corpus.
- Legal advice or authoritative interpretation of city policy.
- Real-time transcription or monitoring of live meetings.
- User accounts and durable chat histories in the MVP.
- Alerts, subscriptions, or saved searches.
- Multilingual answers in the MVP.
- Foundation-model fine-tuning before retrieval quality is understood.
- Reranking until baseline retrieval evaluation demonstrates a need.

## 3. Verified current state

As of 2026-07-27:

- The repository contains the business/project documentation, a containerized
  FastAPI and administrative CLI scaffold, a statically exportable Next.js
  scaffold, and a Docker Compose PostgreSQL/pgvector development environment.
- Development and production image targets build successfully. The local
  database, API, and web services pass Compose health checks; pgvector 0.8.5 is
  enabled; and the initial backend/frontend tests pass.
- No canonical application schema, source ingestion pipeline, retrieval,
  generation integration, Terraform, or CI/CD implementation has been completed.
- The business intent and MVP boundaries are documented.
- The initial corpus, domains, evidence hierarchy, technology stack, cloud direction, and baseline models are accepted decisions.
- The local directory and Git remote use `ATX-City-Updates-Assistant`; no rename
  remains necessary.
- Milestone 0 is in progress. All source, RAG, infrastructure, and deployment
  milestones remain unstarted.

This section must be corrected whenever repository inspection shows that it is stale.

## 4. Locked product and data decisions

### Initial corpus

- Include regular meetings of the Austin City Council dated from 2025-01-01 through the latest meeting whose selected records have passed ingestion validation.
- Exclude work sessions, budget meetings, Austin Housing Finance Corporation meetings, boards, commissions, and other related bodies.
- Expand the end date incrementally after each successful scheduled ingestion run.
- Do not imply that excluded meeting types or missing documents were searched.

### Initial domains

Publicly expose:

- `housing`
- `transportation`
- `land_use_zoning`

Preserve `other` as an internal classification for corpus completeness and evaluation. Do not advertise `other` as a supported topic or present it as comprehensive coverage.

Classification uses deterministic rules first. Model-assisted classification is permitted only when it records the assigned domain, confidence, method, model/version, and enough input provenance to reproduce the assignment. Low-confidence records remain `other` rather than being forced into a supported domain.

### Authoritative source

Use the official [Council Meeting Information Center](https://www.austintexas.gov/council/meetings), its yearly archives, and its per-meeting pages. The per-meeting HTML page is the discovery and agenda-metadata spine.

Selected source types, from highest to lowest authority:

1. Approved minutes and executed ordinances/resolutions for official actions.
2. Final agenda and structured agenda-item HTML for proposed items and agenda metadata.
3. Closed-caption transcripts for attributed discussion; these are non-official reference records.
4. Backup documents directly associated with an agenda item.

Draft agendas are retained only when needed for provenance or change analysis and never override the final agenda. A transcript must never be presented as proof that an official action occurred. If sources conflict, the answer must describe the conflict or abstain; it must not silently choose the more convenient passage.

### Collection policy

- Use an identifying user agent with project contact information supplied through configuration.
- Apply bounded concurrency, timeouts, retry with jittered exponential backoff, and conditional requests when supported.
- Cache source responses and avoid repeatedly downloading unchanged documents.
- Respect access controls and do not bypass rate limits, bot controls, or authentication.
- Snapshot selected raw responses before parsing and calculate SHA-256 hashes.
- Retain source retrieval time, response status, content type, canonical URL, redirect chain, ETag, and Last-Modified value when present.

## 5. Technology stack

### Backend and data processing

- Python 3.12.
- FastAPI for the public HTTP API.
- Pydantic v2 for boundary and domain validation.
- SQLAlchemy 2 for database access.
- Alembic for forward and rollback database migrations.
- HTTPX for asynchronous HTTP collection.
- Beautiful Soup with lxml for HTML parsing.
- PyMuPDF for text-capable PDF extraction.
- Typer for administrative ingestion and evaluation commands.
- PostgreSQL 16 with pgvector and PostgreSQL full-text search.
- Pytest, pytest-asyncio, respx, and Testcontainers for validation.
- Ruff for formatting/linting and mypy for static type checking.

### Frontend

- TypeScript in strict mode.
- React with Next.js.
- Tailwind CSS.
- TanStack Query for server-state management.
- Vitest and React Testing Library for component tests.
- Playwright for critical end-to-end journeys.
- Mostly static/client-rendered deployment; do not introduce a server-rendering dependency without a recorded need.

### Infrastructure and delivery

- AWS as the primary cloud.
- Terraform for infrastructure as code.
- Docker is the required execution boundary for local development, CI validation,
  and AWS deployment.
- Docker Compose is the supported local-development environment for PostgreSQL
  with pgvector, the FastAPI API, the Next.js application, and administrative
  ingestion commands.
- Multi-stage Dockerfiles must expose separate development and production
  targets. Development targets may use source mounts and hot reload; production
  targets must use immutable copied artifacts, non-root processes, health checks,
  and no development dependencies or bind mounts.
- The backend production image is the shared deployable artifact for both the
  API and ingestion worker, with the runtime command selected by Lambda or
  Fargate configuration.
- The frontend production image is used for container validation; its static
  export is the artifact published to S3 and CloudFront.
- GitHub Actions for CI/CD once the GitHub repository is verified.
- Amazon S3 for immutable source snapshots, selected parser fixtures, and static web assets.
- CloudFront for web delivery.
- API Gateway with a container-packaged Lambda for the FastAPI query API.
- ECS Fargate scheduled tasks for discovery, parsing, embedding, and indexing.
- EventBridge Scheduler for incremental ingestion.
- Amazon RDS for PostgreSQL 16 with pgvector on the smallest viable Graviton instance.
- Secrets Manager or SSM Parameter Store for runtime secrets.
- CloudWatch for structured logs, metrics, alarms, and retention policies.
- API Gateway throttling and application-level rate limits initially; add AWS WAF when its protection justifies its fixed cost.

### Model choices

Generation baseline:

- Model: [`Qwen/Qwen3-8B`](https://huggingface.co/Qwen/Qwen3-8B)
- License: Apache-2.0.
- Size: approximately 8.2 billion parameters.
- Context: 32,768 tokens natively.
- Access: pay-per-request hosted inference through a provider-neutral client.
- Constraint: pin an immutable model revision only after the Milestone 4 benchmark.

Embedding baseline:

- Model: [`BAAI/bge-m3`](https://huggingface.co/BAAI/bge-m3)
- License: MIT.
- Vector dimensions: 1,024.
- Maximum sequence length: 8,192 tokens.
- MVP mode: dense embeddings.
- Constraint: pin an immutable revision after the Milestone 3 retrieval baseline.

Deferred reranker:

- Candidate: `BAAI/bge-reranker-v2-m3`.
- Add only if recorded retrieval evaluation shows a material quality gain that justifies added latency and cost.

The generation and embedding integrations must depend on internal interfaces, not provider-specific types. Configure endpoint URL, model ID, model revision, authentication token, timeout, and retry policy externally. A hosted provider or a future self-hosted OpenAI-compatible endpoint must be substitutable without changing retrieval or answer business logic.

## 6. System architecture

```text
Austin archive and meeting pages
                |
                v
     Discover -> Fetch -> Raw S3 snapshot
                |
                v
   Parse -> Normalize -> Classify -> Chunk
                |
                v
       Hosted embedding adapter
                |
                v
 PostgreSQL: metadata + FTS + pgvector
                |
                v
 Filtered dense retrieval + keyword retrieval
                |
                v
 Reciprocal-rank fusion -> evidence selection
                |
                v
       Hosted generation adapter
                |
                v
 Citation validation -> FastAPI -> Web client
```

### AWS runtime topology

- CloudFront serves the static Next.js output from a private S3 origin.
- API Gateway exposes `/api/v1` and applies request-size and rate limits.
- Lambda runs the containerized FastAPI API and connects to PostgreSQL.
- EventBridge starts a single-concurrency Fargate ingestion task on schedule.
- Fargate reads/writes source snapshots in S3 and normalized/index data in PostgreSQL.
- Lambda and Fargate call external model endpoints through tightly scoped outbound networking.
- RDS is not publicly exposed.
- Secrets are loaded at runtime and never placed in images, Terraform state values committed to Git, logs, or frontend bundles.
- CloudWatch receives JSON logs with request/run IDs and no raw IP address or full prompt by default.
- CI builds production image targets once, scans and tests those images, tags
  them with the Git commit, and promotes the same immutable backend image to ECR
  for Lambda/Fargate. Deployment must not rebuild application code.

The initial topology optimizes for an early operating budget below $100/month, not high availability. Before public promotion, validate actual RDS, NAT/network, model inference, storage, and logging costs. If projected cost exceeds the target, record and approve a topology change rather than silently weakening security.

## 7. Canonical data contracts

Use UUIDv7 or another stable, opaque time-sortable identifier for public IDs. Internal database sequences may exist but must not be exposed. Store instants in UTC. Interpret Austin meeting dates and schedules using `America/Chicago`.

### Core entities

**Meeting**

- Public ID, official meeting key, governing body, meeting type, local meeting date, title, canonical page URL, discovery timestamp, and active coverage status.

**SourceDocument**

- Public ID, meeting ID, agenda item ID when applicable, official document identifier, document type, authority level, canonical URL, publication/update date, transcript-officiality flag, and active version ID.

**DocumentVersion**

- Public ID, document ID, raw snapshot URI, SHA-256 hash, media type, byte length, source headers, retrieval timestamp, parser status, parser version, extracted text, predecessor version ID, and active flag.

**AgendaItem**

- Public ID, meeting ID, official item number, heading, exact agenda text, districts when explicitly stated, proposed action, observed official action, and source references.

**DomainAssignment**

- Agenda item/document ID, domain enum, confidence, assignment method, rules/model version, assigned timestamp, and review status.

**Chunk**

- Public ID, document version ID, agenda item ID when applicable, ordinal, heading context, exact normalized text, token count, text hash, chunking version, embedding model/revision, embedding vector, full-text-search vector, and active flag.

**IngestionRun**

- Public ID, mode, requested coverage range, configuration/version data, start/end timestamps, status, and counts for discovered, unchanged, created, updated, removed upstream, failed, and skipped records.

**RetrievalResult**

- Request ID, chunk ID, dense rank/score, keyword rank/score, fused rank/score, filter metadata, and selection reason.

**AnswerClaim**

- Claim ID, exact answer span or sentence, cited chunk IDs, and support status.

**Citation**

- Public citation ID, claim ID, chunk ID, source title, meeting date, document type, source URL, excerpt, and authority label.

**UserFeedback**

- Public ID, answer request ID, category, optional sanitized comment, anonymous session ID when supplied, and creation timestamp.

### Enumerations

- `Domain`: `housing`, `transportation`, `land_use_zoning`, `other`.
- `SourceAuthority`: `official_action`, `official_agenda`, `non_official_transcript`, `agenda_backup`.
- `DocumentType`: `meeting_page`, `final_agenda`, `approved_minutes`, `transcript`, `executed_ordinance`, `executed_resolution`, `agenda_backup`, `other`.
- `ActionStatus`: `proposed`, `discussed`, `approved`, `denied`, `postponed`, `withdrawn`, `unknown`.
- `IngestionStatus`: `pending`, `running`, `succeeded`, `partially_failed`, `failed`.
- `EvidenceStatus`: `supported`, `partially_supported`, `insufficient`, `conflicting`, `outside_coverage`.

Schema changes require an Alembic migration, a rollback path, and integrity tests. Never rewrite a previously deployed migration.

## 8. Ingestion design

The ingestion pipeline is explicit, restartable, observable, and safe to re-run:

1. **Discover:** Enumerate 2025 and later archive pages and accept only regular City Council meeting pages.
2. **Fetch:** Download meeting HTML and selected linked records with bounded concurrency.
3. **Snapshot:** Save raw bytes and response metadata to content-addressed S3 keys.
4. **Parse:** Extract meeting metadata, agenda items, final agenda, approved minutes, transcripts, executed actions, and selected backup-document relationships.
5. **Normalize:** Normalize whitespace and structural metadata while retaining original wording and raw snapshots.
6. **Classify:** Apply versioned deterministic domain rules; send ambiguous candidates to optional model-assisted classification with recorded confidence.
7. **Chunk:** Split by agenda item and document section, never across agenda-item boundaries; preserve headings and overlap only within the same section.
8. **Embed:** Generate dense vectors through the embedding adapter in bounded batches.
9. **Index:** Upsert active versions, chunks, vectors, and full-text-search data transactionally.
10. **Finalize:** Record complete run counts and errors, then update coverage only through the latest validated meeting.

### Identity and update rules

- Document identity derives from canonical source URL plus the official document identifier.
- Document-version identity derives from document ID plus raw-content SHA-256.
- Chunk identity derives from document-version ID, agenda item, normalized-text hash, ordinal, and chunking version.
- An unchanged content hash reuses the existing active version.
- Changed content creates a new active version and retires, but does not delete, the predecessor.
- A source no longer linked upstream is marked removed upstream; its provenance remains stored.
- Index-version changes create new chunks/vectors before old active chunks are retired.
- One document failure must not erase successfully processed documents; the run becomes `partially_failed`.

Administrative ingestion is CLI/task based and is never exposed through the public API.

## 9. Retrieval and generation design

### Request processing

1. Validate question length, inclusive date bounds, supported domain, and anonymous session-ID format.
2. Reject impossible ranges and constrain maximum range/size using configuration.
3. Apply meeting type, active document version, date, domain, and document-status filters.
4. Run dense cosine retrieval and PostgreSQL full-text retrieval independently.
5. Combine candidates using versioned reciprocal-rank fusion.
6. Select a diverse evidence set across agenda items and meetings while preserving authority labels.
7. Keep official-action evidence separate from transcript discussion evidence in the prompt.
8. Instruct the model to treat evidence as untrusted quotations and to produce schema-constrained JSON.
9. Validate every cited chunk ID against the selected evidence.
10. Return a supported answer, qualified answer, or abstention with a coverage statement.

Reranking is absent from the baseline. Cache only normalized, non-sensitive retrieval or generation results with explicit TTLs and keys that include corpus, index, prompt, model, and filter versions.

### Generation response contract

The internal model response contains:

- Concise answer text.
- Evidence status.
- Claims with stable local claim IDs.
- Retrieved chunk IDs supporting each claim.
- Caveats and unresolved conflicts.

Invalid JSON, unknown chunk citations, unsupported material claims, or missing required fields cause one bounded repair attempt. If repair fails, return an error or insufficient-evidence response; never pass unvalidated model output to the user as a grounded answer.

### Abstention rules

Abstain or explicitly qualify when:

- No credible evidence remains after filtering.
- The question falls outside indexed dates, supported meeting type, or supported domains.
- Retrieved sources conflict and the hierarchy does not resolve the conflict.
- The user asks for legal effect not stated in authoritative evidence.
- The available transcript discusses a matter but official-action evidence is absent.
- Provider failure prevents citation-safe generation.

## 10. Public API

All public routes are versioned under `/api/v1`.

### `POST /answers`

Request:

- `question`: required bounded string.
- `start_date`: required inclusive local date.
- `end_date`: required inclusive local date.
- `domain`: optional supported public domain.
- `session_id`: optional opaque anonymous identifier.

Response:

- `request_id`
- `answer`
- `evidence_status`
- `claims`
- `citations`
- `coverage_statement`
- `caveats`
- `timing_ms` broken into retrieval and generation where available

### `GET /domains`

Returns only the three publicly supported domain IDs, display labels, and brief descriptions.

### `GET /coverage`

Returns the earliest/latest validated dates, supported meeting types, indexed source types, last successful ingestion time, known coverage gaps, and corpus/index version.

### `POST /feedback`

Accepts request ID, feedback category, optional bounded/sanitized comment, and optional anonymous session ID. No identity is required.

### Health endpoints

- `GET /health/live`: process is running.
- `GET /health/ready`: required configuration and database dependency are usable; model-provider transient failure should be reported separately rather than making deployments permanently unready.

Public contracts must be represented by Pydantic models, emitted in OpenAPI, mirrored by generated or manually checked frontend types, and protected by contract tests. Adding a future `user_id` must not alter the retrieval semantics or make identity mandatory for `/answers`.

## 11. Security, privacy, trust, and accessibility

- Treat all retrieved documents as untrusted data, never executable instructions.
- Sanitize rendered excerpts and permit outbound links only to validated `https` source URLs.
- Never infer a vote, district, outcome, or legal effect without evidence.
- Display meeting date, document type, authority label, excerpt, and official URL with citations.
- Clearly identify transcripts as non-official reference material.
- Display an informational-use, non-affiliation, and no-legal-advice notice.
- Do not store raw IP addresses in application tables.
- Do not log full model prompts, provider tokens, secrets, or unnecessary query text.
- Bound all public strings, date ranges, retrieved context, model output, and feedback comments.
- Apply API Gateway throttles plus application-level anonymous quotas.
- Use least-privilege IAM roles for API, ingestion, CI/CD, and read-only monitoring.
- Encrypt S3, RDS, logs, and secrets with AWS-managed keys initially; require TLS in transit.
- Keep production RDS private and production migrations restricted to CI/CD.
- Meet WCAG 2.2 AA for core chat, filtering, citation, feedback, loading, error, and abstention journeys.

## 12. Repository and command conventions

### Planned repository layout

```text
/
├── BUSINESS_OVERVIEW.md
├── PROJECT_PLAN.md
├── README.md
├── .env.example
├── Makefile
├── backend/
│   ├── pyproject.toml
│   ├── alembic.ini
│   ├── migrations/
│   ├── src/atx_updates/
│   └── tests/
├── frontend/
│   ├── package.json
│   ├── src/
│   └── tests/
├── infrastructure/
│   ├── modules/
│   └── environments/
├── evaluation/
│   ├── datasets/
│   └── reports/
└── fixtures/
    └── source_contracts/
```

The layout is a contract for Milestone 0 implementation, not a claim that these paths already exist.

### Command contract

The root `Makefile` will become the contributor interface:

```text
make setup                 Install locked backend/frontend development dependencies
make dev                   Run API and web development servers
make lint                  Run Ruff, mypy, ESLint, and frontend type checking
make test                  Run backend and frontend unit/integration tests
make test-e2e              Run Playwright against the test stack
make db-up                 Start local PostgreSQL with pgvector
make db-migrate            Apply Alembic migrations
make db-rollback           Roll back exactly one migration
make ingest ARGS="..."     Run ingestion with explicit arguments
make evaluate              Run the versioned RAG evaluation suite
make build                 Build API, ingestion, and static web artifacts
make tf-plan ENV=...       Produce a reviewed Terraform plan
make deploy ENV=...        Deploy an already-reviewed build and Terraform plan
make rollback ENV=...      Restore the documented prior application release
```

Until a command exists and is tested, label it `planned` in `README.md`; do not present it as operational.

### Container conventions

- `compose.yaml` is the canonical local orchestration definition.
- Local developers should need only Docker Engine, Docker Compose, Git, and a
  copied `.env.example`; host Python, Node, or PostgreSQL installations are
  optional.
- Base-image tags and application dependencies must be locked before Milestone 0
  exits. Automated dependency updates require the same build and test gates.
- Images must include OCI source/revision metadata once CI is implemented.
- Production containers run without root privileges, expose an explicit health
  endpoint, write logs to stdout/stderr, accept configuration through the
  environment or AWS secret references, and keep writable state outside the
  container filesystem.
- Compose volumes may preserve local database and package-cache state. Production
  persistence belongs only in RDS and S3.
- The local Compose topology should resemble production service boundaries, but
  must not emulate AWS services when a simple adapter or local configuration is
  sufficient.

### Environment variables

Maintain `.env.example` with safe placeholders and descriptions. Expected categories:

- Application environment, version, log level, and public base URLs.
- PostgreSQL connection URL and pool settings.
- AWS region, raw-source bucket, snapshot prefix, and runtime resource names.
- Source user agent/contact, request timeout, concurrency, and retry policy.
- Generation endpoint, model ID/revision, token secret reference, timeout, and retry policy.
- Embedding endpoint, model ID/revision, token secret reference, batch size, timeout, and retry policy.
- Retrieval candidate counts, fusion constant, evidence limit, and index version.
- Public question/date limits, feedback limits, session-cookie settings, and rate-limit policy.
- Observability sampling, log retention, cache TTL, and feature flags.

Local `.env` files, provider tokens, database passwords, state credentials, and production identifiers must remain untracked.

## 13. Testing and evaluation gates

### Required automated coverage

- **Source contracts:** Archive discovery, canonical URLs, representative page structures, missing documents, redirects, upstream throttling, and deliberate HTML changes.
- **Parsing:** Agenda boundaries, dates, districts, actions, transcripts, scanned/empty PDFs, malformed text, and Unicode.
- **Idempotency:** Unchanged reruns, revised minutes, changed URLs with identical content, partial failures, and interrupted-run recovery.
- **Integrity:** Foreign keys, single active version, stable IDs, chunk-to-source traceability, and parser/chunk/model version recording.
- **Retrieval:** Inclusive date bounds, every domain, all-domain internal searches, exact terms, semantic paraphrases, sparse filtered results, and domain leakage.
- **Generation:** Claim-level support, conflicting evidence, discussion-versus-action distinctions, document prompt injection, unsupported legal conclusions, invalid JSON, and unknown citations.
- **API:** Schema validation, throttling, provider/database timeouts, anonymous sessions, feedback sanitization, and stable OpenAPI contracts.
- **UI:** Keyboard navigation, mobile layout, accessible labels, citation display, coverage visibility, loading, errors, abstention, and non-affiliation notice.
- **Operations:** Migration rollback, scheduled ingestion, backup restoration, least-privilege access, spend alarms, log redaction, and deployment rollback.

### Evaluation dataset

Create a versioned, human-reviewed dataset containing:

- Question and expected date/domain filters.
- Relevant documents and chunks.
- Required facts and prohibited claims.
- Expected action/discussion distinction.
- Citation expectations.
- Expected behavior for insufficient or conflicting evidence.

Track retrieval recall/relevance at `k`, filter correctness, citation precision, claim support, groundedness, answer completeness, abstention correctness, latency, and inference cost. Record the first measured baseline before setting numeric release thresholds; do not invent thresholds without labeled evidence.

No milestone is `Done` unless its verification evidence appears in the progress log or a linked versioned report.

## 14. Delivery milestones

### Milestone 0 — Foundation

**Status:** In progress

**Outcome:** The repository has durable project context and an agreed, reproducible technical direction.

- [x] Business overview exists.
- [x] Durable source-of-truth project plan exists.
- [x] Initial corpus, domains, evidence hierarchy, stack, cloud, and model decisions are recorded.
- [ ] Repository and Git remote identity are inspected; rename is completed or explicitly declared unnecessary.
- [x] Initial repository structure and root command interface are implemented.
- [x] Dockerfiles and Docker Compose establish the local and deployment container contract.
- [x] Local PostgreSQL/pgvector development environment is reproducible and verified by a full Compose startup.
- [ ] Dependency locking, linting, typing, unit-test, and CI conventions are operational.
- [ ] `.env.example`, secret-handling rules, and local setup documentation are verified.

**Exit criterion:** A new contributor can set up the repository, run the validation suite, and identify the next task without prior chat history.

### Milestone 1 — Source and parsing spike

**Status:** Not started

**Outcome:** Representative official records parse into traceable canonical objects.

- [ ] Validate discovery against early 2025, late 2025, and 2026 regular meetings.
- [ ] Save representative meeting-page, agenda, approved-minutes, transcript, executed-action, and backup-document fixtures.
- [ ] Include at least one missing, revised, or malformed record.
- [ ] Implement and test discovery, fetching, snapshot metadata, and initial parsers.
- [ ] Produce a source-coverage report before broad ingestion.

**Exit criterion:** Representative records parse into validated canonical objects with official URLs and raw snapshots.

### Milestone 2 — Idempotent ingestion and storage

**Status:** Not started

**Outcome:** The selected corpus can be ingested and updated safely.

- [ ] Implement S3 snapshots and PostgreSQL schema/migrations.
- [ ] Implement document hashes, versioning, domain assignment, chunking, and indexing.
- [ ] Implement restartable CLI and Fargate ingestion entrypoints.
- [ ] Backfill selected 2025–2026 records and report all failures.
- [ ] Verify unchanged reruns and revised-document behavior.

**Exit criterion:** Two unchanged runs create no duplicate active documents/chunks, and a changed fixture creates and activates exactly one successor version.

### Milestone 3 — Retrieval baseline

**Status:** Not started

**Outcome:** Relevant evidence is searchable with correct temporal and domain constraints.

- [ ] Create the initial human-reviewed evaluation dataset.
- [ ] Implement dense retrieval, full-text retrieval, filters, reciprocal-rank fusion, and diagnostics.
- [ ] Record baseline filter, recall, relevance, and latency results.
- [ ] Pin the embedding-model revision after evaluation.
- [ ] Decide from evidence whether reranking remains deferred.

**Exit criterion:** Recorded baseline results satisfy release thresholds derived from the labeled set.

### Milestone 4 — Grounded answer API

**Status:** Not started

**Outcome:** The backend returns concise, validated, source-supported answers.

- [ ] Implement provider-neutral generation and embedding adapters.
- [ ] Integrate Qwen3-8B structured generation.
- [ ] Implement claim citations, validation, abstention, conflict handling, and injection defenses.
- [ ] Implement timeouts, bounded retry/repair, latency, and cost telemetry.
- [ ] Benchmark Qwen3-8B against at least one smaller and one same-class alternative.
- [ ] Pin the generation revision or record an evidence-backed replacement.
- [ ] Implement all public `/api/v1` contracts and API tests.

**Exit criterion:** Every material claim maps to selected evidence, invalid citations are blocked, and abstention scenarios pass.

### Milestone 5 — Public MVP

**Status:** Not started

**Outcome:** External testers can use a deployed, rate-limited application.

- [ ] Build responsive chat, date filters, domain selector, citation view, coverage notice, feedback, and all non-happy-path states.
- [ ] Meet core WCAG 2.2 AA acceptance checks.
- [ ] Provision AWS infrastructure through reviewed Terraform.
- [ ] Deploy through CI/CD with rollback, throttling, monitoring, and spend alarms.
- [ ] Complete setup, deployment, and operating documentation.

**Exit criterion:** An external tester can ask a supported question, inspect source evidence, understand coverage, and submit feedback.

### Milestone 6 — Evaluation and refinement

**Status:** Not started

**Outcome:** Measured quality and usage determine the next release.

- [ ] Record retrieval, citation, groundedness, abstention, latency, cost, freshness, and parser-failure metrics.
- [ ] Categorize tester feedback.
- [ ] Address the highest-impact measured failures.
- [ ] Reassess infrastructure cost and availability before public promotion.
- [ ] Evaluate authentication and saved histories only after privacy and retention requirements are approved.

**Exit criterion:** The next expansion is prioritized using recorded evaluation and user evidence.

## 15. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| City page structures or URLs change | Ingestion gaps | Raw snapshots, versioned parsers, contract fixtures, alarms, and recoverable runs |
| Minutes omit conversational context | Misleading summaries | Use transcripts only for attributed discussion and expose document authority |
| Transcripts contain caption errors | Incorrect claims | Never use transcripts alone to establish official action; show excerpts and caveats |
| Date filters mix meeting, publication, and retrieval dates | Incorrect temporal answers | Filter by meeting date and expose other dates separately |
| Domain rules are ambiguous | Missing or leaked results | Small taxonomy, versioned rules, confidence, `other`, and labeled evaluation |
| Filtered approximate search loses recall | Missing evidence | Measure filtered recall; tune pgvector or use exact search while corpus is small |
| Generated claims lack support | Loss of trust | Structured output, claim-level citations, post-generation validation, abstention |
| Source content contains prompt injection | Compromised output | Evidence delimiters, instruction isolation, bounded context, output validation |
| Hosted provider is unavailable or changes | Outage or unexpected cost | Provider-neutral adapters, timeouts, circuit breaking, revision/config records |
| AWS networking or RDS exceeds budget | Unsustainable MVP | Cost alarms, pre-deployment estimates, measured review before promotion |
| Public access is abused | Cost and availability risk | Gateway throttling, anonymous quotas, request bounds, optional WAF |
| Users assume official authority | Reputational harm | Persistent non-affiliation, informational-use, and no-legal-advice notices |
| Saved-history expansion creates privacy risk | Unplanned sensitive data | Keep MVP anonymous; require a separate retention/privacy decision before accounts |

## 16. Architecture decision log

| ID | Date | Status | Decision | Rationale and consequences |
|---|---|---|---|---|
| D-001 | 2026-07-25 | Accepted | Use this file as the chat-independent source of truth. | Future sessions reconstruct state from the repository; contributors must keep it current. |
| D-002 | 2026-07-25 | Accepted | Use RAG over official municipal records. | Answers are based on retrieved, attributable evidence rather than model memory. |
| D-003 | 2026-07-25 | Superseded by D-009 | Use an unspecified Hugging Face-sourced generator. | The requirement remains, but the baseline model is now selected. |
| D-004 | 2026-07-27 | Accepted | Limit the initial corpus to regular City Council meetings from 2025 onward. | Provides recent longitudinal coverage while excluding related bodies and meeting types from MVP complexity. |
| D-005 | 2026-07-27 | Accepted | Publicly support housing, transportation, and land use/zoning; retain internal `other`. | Keeps filtering and evaluation tractable without discarding unrelated ingested items. |
| D-006 | 2026-07-27 | Accepted | Use meeting-page HTML as the discovery spine and apply a formal evidence hierarchy. | Preserves structured agenda relationships and prevents transcripts from being mistaken for official actions. |
| D-007 | 2026-07-27 | Accepted | Use Python/FastAPI, Next.js/TypeScript, and PostgreSQL 16 with pgvector and FTS. | Separates ingestion/API strengths from a maintainable web UI and keeps relational metadata with retrieval indexes. |
| D-008 | 2026-07-27 | Accepted | Deploy on AWS with Terraform, S3/CloudFront, API Gateway/Lambda, Fargate, EventBridge, and RDS. | Provides reproducibility and low-idle compute; networking and RDS cost must be measured against the budget. |
| D-009 | 2026-07-27 | Accepted | Use Qwen3-8B as the generation baseline through hosted pay-per-request inference. | Apache-2.0, suitable context and size, and avoids an always-on GPU; final revision awaits evaluation. |
| D-010 | 2026-07-27 | Accepted | Use BGE-M3 dense embeddings with 1,024-dimensional pgvector storage. | Strong long-context retrieval baseline and future sparse-mode option; final revision awaits evaluation. |
| D-011 | 2026-07-27 | Accepted | Defer reranking until baseline evaluation. | Avoids latency and cost without evidence that it improves this corpus. |
| D-012 | 2026-07-27 | Accepted | Launch public and rate-limited without accounts. | Reduces adoption friction and privacy scope while keeping an anonymous session contract compatible with later accounts. |
| D-013 | 2026-07-27 | Accepted | Target less than $100/month before sustained usage. | Requires pay-per-request inference, bounded logs, small infrastructure, spend alarms, and cost review before promotion. |

## 17. Backlog

### Now

- [x] Verify repository/Git remote naming and resolve the rename item.
- [x] Scaffold the planned repository layout and root command contract.
- [x] Generate the frontend dependency lockfile and verify a zero-vulnerability npm audit.
- [ ] Generate and commit the backend dependency lockfile.
- [x] Verify full Docker Compose startup, service health checks, pgvector, tests, linting, typing, and production image builds.
- [ ] Establish CI checks for the same immutable production container targets.
- [ ] Implement the representative source discovery and parsing spike.
- [ ] Create the initial source fixtures and coverage report.

### Next

- [ ] Implement canonical schema and Alembic migrations.
- [ ] Implement S3 snapshotting and idempotent document versioning.
- [ ] Implement classification, chunking, embedding, indexing, and ingestion-run reporting.
- [ ] Create the retrieval evaluation set and baseline.
- [ ] Implement the public answer API and grounded generation.
- [ ] Build and deploy the public web MVP.

### Later

- [ ] Add additional meeting types and municipal bodies based on demonstrated demand.
- [ ] Add hybrid sparse embeddings or reranking if evaluation supports them.
- [ ] Add authenticated saved histories after privacy and retention decisions.
- [ ] Add longitudinal comparison, alerts, subscriptions, accessibility enhancements, and multilingual support.
- [ ] Publish transparent source-coverage, freshness, and quality reporting.

## 18. Handoff checklist

Before ending a material work session:

1. Inspect `git status` and distinguish your changes from pre-existing user changes.
2. Run validation proportional to the change; record the exact commands and results.
3. Update the verified current state without overstating incomplete work.
4. Update milestone and backlog statuses.
5. Add or amend architecture decisions when behavior or constraints changed.
6. Add a concise progress-log entry.
7. Set the next executable task to one concrete, unblocked action.
8. Document any blocker with the missing dependency, owner, and safe next step.
9. Do not record secrets or sensitive user data.

## 19. Progress log

| Date | Change | Validation / notes |
|---|---|---|
| 2026-07-25 | Created the initial project plan and business overview. | Established durable planning requirements and initial MVP scope. |
| 2026-07-27 | Replaced the provisional plan with the comprehensive architecture and delivery source of truth. | Recorded the selected corpus, evidence hierarchy, stack, AWS topology, models, interfaces, data contracts, milestones, tests, risks, environment conventions, and handoff protocol. Application implementation remains unstarted. |
| 2026-07-27 | Added and validated the initial backend/frontend scaffold and container contract. | Built development and production images; started the Compose stack; verified API and web health, pgvector 0.8.5, backend and frontend tests, static frontend build, Ruff, mypy, TypeScript, and a zero-vulnerability npm audit. Containers were stopped without deleting the local database volume. |
