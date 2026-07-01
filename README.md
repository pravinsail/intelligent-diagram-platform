# Intelligent Diagram Platform

An architectural prototype for turning a structured text prompt into a standards-compliant BPMN 2.0 or draw.io diagram via an LLM pipeline — designed as a full microservices monorepo (NestJS + Next.js + pnpm/Turbo + Docker/K8s/Terraform).

## Motivation

"Describe your process in plain English, get a compliant BPMN diagram out" is a genuinely useful workflow — but doing it *properly* (strict schema-validated prompts, policy-controlled creativity, layout normalization, standards validation, artifact storage) is a multi-service problem, not a single script. This repo is a from-scratch design exercise in laying out that problem as a monorepo: a typed prompt-XML contract, a policy engine for strict-vs-creative generation modes, an LLM orchestration layer, dedicated compiler/layout/validation stages, and the supporting platform plumbing (API gateway, queue worker, CLI/SDK, Docker/K8s/Terraform infra, CI).

## Project Status — read this first

**This is an architectural scaffold / prototype, not a running production platform.** It was assembled quickly to explore a service decomposition and a prompt/policy contract, and it has **not** been built or run end-to-end. Before writing this README, I did an honest audit:

- `pnpm install` **fails outright** on a clean machine — the `validator` service depends on `libxmljs`, a native addon whose prebuilt binary is unavailable for current Node/V8 and fails to compile from source (`node-gyp` errors against the current V8 API). Installing with `--ignore-scripts` works around it.
- Even with the install worked around, `pnpm run type-check` **fails in 13 of the 14 workspace packages**. Real examples found while auditing this repo:
  - `packages/core-types/src/contracts.ts` declares `RunStatusSchema` twice (once as an enum, once as an object) — a straight name collision.
  - `services/policy-engine`, `services/llm-orchestrator`, `services/diagram-compiler` all import types (`Mode`, `TargetTool`, `PolicyConfig`) from `@diagram-compiler/core-types` that the package never actually exports.
  - `packages/utils/src/tracing.ts` calls OpenTelemetry SDK APIs that don't match the installed `@opentelemetry` package versions.
  - Missing type packages (`@types/express`, `@types/uuid`), a duplicate function implementation in `layout-normalizer`, and several `unknown`-typed `catch (error)` blocks used as if typed.
  - One outright syntax bug (mismatched template-literal/string-literal quote in `policy-engine/src/policy.service.ts`) has been fixed as part of this cleanup; the type errors above have **not** been fixed — repairing them properly means deciding what `core-types` should actually export and touches every consuming service, which is beyond a documentation pass.
- Of the **9 services the original design called for, only 6 have any code at all**: `adapters-converters`, `auth-rbac`, `billing-quota`, `observability-api`, and `prompt-builder` are empty directories with no `package.json` and no source. The `admin-console` app is likewise empty.
- There are **no test files anywhere** in the repository, despite docs referencing unit/integration/e2e/golden-file test suites.
- `infra/terraform/` contains a README describing `aws/eks`, `gcp/gke`, `azure/aks` deployments — there are no `.tf` files. `infra/k8s/` contains a single `namespace.yaml` — no Deployments/Services/Ingress.
- `infra/docker/docker-compose.yml` and per-service Dockerfiles are real and reasonably complete on paper, but have not been run.

None of that makes it worthless — the parts that do exist show real system-design and NestJS/Next.js implementation work (see below). It's presented here honestly as a **prototype/scaffold you'd use to evaluate a service decomposition and API contract**, not as something to deploy.

## What's Actually Implemented

Verified by reading source and running `wc -l` / type-checks, not by the aspirational docs that shipped with the original scaffold:

| Component | Lines | Real content? |
|---|---:|---|
| `services/diagram-compiler` | ~575 | Yes — generates well-formed BPMN 2.0 XML (with `bpmndi` diagram-interchange elements) and a draw.io `mxGraphModel` generator. LLM-output parsing back into structured elements is a naive regex, explicitly noted in-code as simplified. |
| `services/layout-normalizer` | ~356 | Yes — grid alignment / spacing logic for BPMN and draw.io layouts. |
| `services/validator` | ~361 | Partial — real structural checks (required elements, duplicate IDs, bounds/geometry sanity) via `libxmljs` XPath queries. XSD validation and semantic validation are explicit no-op stubs (`// not yet implemented`) despite being marked "✅ complete" in the original docs. |
| `services/policy-engine` | ~286 | Yes — strict vs. creative mode enforcement logic (temperature/token bounds per mode). |
| `services/llm-orchestrator` | ~196 | Yes — real `openai` SDK wiring (chat completion call, mode-aware system prompt assembly from a checked-in prompt template). Requires a real `OPENAI_API_KEY` to actually call out; never exercised against a live key. |
| `services/project-service` | ~126 | Basic CRUD scaffold. |
| `apps/api-gateway` | ~210 | Yes — NestJS controllers/services for runs and artifacts. |
| `apps/worker` | ~270 | Yes — a Bull/Redis queue processor that chains policy → LLM → compile → layout → validate → store as HTTP calls between services. The MinIO "storage" call POSTs raw JSON to a made-up URL, not the actual S3/MinIO API, so artifact storage does not really work as written. |
| `apps/web-app` | ~30 (10 files) | A single real Next.js page (shadcn/ui form) that POSTs a prompt to the API gateway and polls for a run — thin but functional-looking UI code. |
| `apps/admin-console` | 0 | Empty. |
| `services/adapters-converters`, `auth-rbac`, `billing-quota`, `observability-api`, `prompt-builder` | 0 | Empty directories — named in the architecture diagrams, no code. |
| `packages/core-types` | ~295 | Zod contracts + a Prisma schema; has the duplicate-export bug noted above. |
| `packages/sdk-cli` | ~297 | A CLI (`dcp`) with login/project/run subcommands, unverified against a running API. |
| `packages/utils` | ~245 | Structured logging, HTTP client, OpenTelemetry tracing helper (tracing helper doesn't type-check against the pinned OTel version). |

The best-designed artifact in the repo is arguably `packages/core-types/src/prompt-xml.xsd` and `samples/hello-strict.prompt.xml` — a genuinely thought-out XML contract for "strict mode" diagram prompts (naming conventions, grid/layout defaults, validation flags) that the rest of the pipeline is built around.

## Architecture (as designed)

```mermaid
flowchart TB
    subgraph Clients
        Web[apps/web-app<br/>Next.js UI]
        CLI[packages/sdk-cli<br/>dcp CLI]
    end

    Gateway[apps/api-gateway<br/>NestJS REST API]
    Worker[apps/worker<br/>Bull/Redis queue processor]

    subgraph "Pipeline services (have real code)"
        Policy[policy-engine<br/>strict/creative enforcement]
        LLM[llm-orchestrator<br/>OpenAI chat completion]
        Compiler[diagram-compiler<br/>BPMN 2.0 / draw.io XML generation]
        Layout[layout-normalizer<br/>grid alignment & routing]
        Validator[validator<br/>structural checks<br/>+ stubbed XSD/semantic checks]
        Project[project-service<br/>project CRUD]
    end

    subgraph "Named in design, not implemented (empty dirs)"
        Auth[auth-rbac]
        Billing[billing-quota]
        Adapters[adapters-converters]
        Observability[observability-api]
        PromptBuilder[prompt-builder]
        Admin[apps/admin-console]
    end

    subgraph Infra
        PG[(PostgreSQL<br/>via Prisma)]
        Redis[(Redis / Bull queue)]
        MinIO[(MinIO — S3-compatible<br/>artifact storage, not actually wired)]
    end

    Web -->|POST /api/v1/runs| Gateway
    CLI -->|REST| Gateway
    Gateway --> Worker
    Worker --> Policy
    Worker --> LLM
    Worker --> Compiler
    Worker --> Layout
    Worker --> Validator
    Gateway --> Project
    Worker -.->|intended, not functional| MinIO
    Gateway --> PG
    Worker --> Redis
```

**Designed request flow:** prompt XML → policy validation (strict/creative bounds) → LLM generates diagram XML → diagram compiler emits BPMN 2.0/draw.io → layout normalizer applies grid/routing → validator checks structure/compliance → artifact stored → client polls run status and downloads the result. The queue orchestration (`apps/worker`) and the individual pipeline stages exist as real code; the storage step and several supporting services do not.

## Tech Stack

Verified against `package.json` / `pnpm-workspace.yaml` / `docker-compose.yml` / `prisma/schema.prisma`:

- **Monorepo**: pnpm workspaces + Turborepo
- **Backend services**: NestJS (TypeScript, strict mode)
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, shadcn/ui
- **CLI/SDK**: TypeScript, built with `tsup`
- **Data**: PostgreSQL via Prisma (schema defined, not exercised), Redis + Bull for the job queue
- **Object storage**: MinIO (S3-compatible) — referenced in compose/env, integration in `worker.service.ts` is not a real S3 client call
- **AI**: OpenAI SDK (`openai` npm package) — real integration code, requires a valid API key to exercise
- **XML tooling**: `libxmljs` (validator), `xml2js`, `uuid`
- **Infra-as-code**: Docker Compose (real, 6 Dockerfiles), Kubernetes (namespace manifest only), Terraform (README only, no `.tf` files)
- **CI**: GitHub Actions workflow (`install` → `lint` → `type-check` → `test` → `build`) — would fail today at the install/type-check steps for the reasons above

## Setup (as intended — see Status above for what actually works)

```bash
pnpm install               # currently fails on libxmljs native build; workaround below
pnpm install --ignore-scripts   # gets dependencies in, skips the native compile

cp env.example .env.local  # fill in OPENAI_API_KEY etc. if you want to try llm-orchestrator

pnpm docker:up              # Postgres, Redis, MinIO via infra/docker/docker-compose.yml
pnpm dev                    # turbo run dev across workspaces (not verified end-to-end)
```

`pnpm run type-check` / `pnpm run build` will surface the compile errors listed above. Fixing them — deciding what `core-types` should export, aligning the OpenTelemetry helper with the pinned SDK version, replacing or vendoring `libxmljs` — is the realistic next step to turn this from a scaffold into a runnable dev environment.

## What I'd Do Next

1. Fix the `core-types` export surface (the duplicate `RunStatusSchema` and the missing `Mode`/`TargetTool`/`PolicyConfig` exports) so the workspace type-checks.
2. Swap `libxmljs` for a pure-JS XML/XSD validator (or pin a version with working prebuilt binaries) so `pnpm install` succeeds without native compilation.
3. Wire `worker.service.ts` to a real MinIO/S3 client (e.g. `@aws-sdk/client-s3`) instead of the placeholder HTTP POST.
4. Either implement or remove the five empty services and the admin console from the architecture docs so the diagrams match the repo.
5. Add a minimal test suite (even one golden-file test per pipeline stage) before making any "tested" claims.

## License

MIT — see [LICENSE](./LICENSE). Copyright (c) 2026 Pravin Sail.
