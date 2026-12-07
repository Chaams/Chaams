# Mohamed Chamseddine Douici

QA automation and LLM evaluation. I build the part that says **no** to a release: quality gates that block a merge when quality drops, and that publish their own miss rate instead of hiding it.

Tunis · 12 years in IT, 5+ in software testing.

## Start here

**[qistas](https://github.com/Chaams/qistas)** — a quality gate for Arabic LLM applications, Apache-2.0.
Dialect (Gulf, Egyptian, Maghrebi), faithfulness, hallucination, PII leaks and prompt injection written in arabizi, measured on every commit; the pull request is blocked when quality drops.
[Docs and live demo](https://chaams.github.io/qistas).

**[test-impact-analysis](https://github.com/Chaams/test-impact-analysis)** — runs only the pytest tests a change can break.
The selection is measured, not assumed: on qistas' 118-test suite, 60 bugs seeded, nothing missed that the full suite caught, and 15% of the tests run on average.

## The rest of the pipeline

| Repository | What it decides |
| --- | --- |
| [social-publish-gate](https://github.com/Chaams/social-publish-gate) | whether a post may be published, then publishes it: media rules, quota, idempotency, and a hard stop on a policy block |
| [social-media-generator](https://github.com/Chaams/social-media-generator) | turns text into cards and vertical video at the exact platform sizes, with a manifest the gate accepts |
| [release-readiness-gate](https://github.com/Chaams/release-readiness-gate) | GO / GO WITH RISKS / NO-GO, from JUnit reports, requirements and open defects |
| [ai-shot-qa](https://github.com/Chaams/ai-shot-qa) | whether a generated or Blender-rendered shot is usable: frozen frames, flashes, jumps, colour drift, loop seam |
| [qa-automation-framework](https://github.com/Chaams/qa-automation-framework) | E2E, API contracts, access control, Kafka flow and k6 thresholds, against its own system under test |
| [clinical-edit-checks](https://github.com/Chaams/clinical-edit-checks) | data queries from clinical forms, with a tamper-evident audit trail |
| [ai-gamedev-orchestrator](https://github.com/Chaams/ai-gamedev-orchestrator) | Blender → validation → Unreal, driven over MCP |
| [android-vpn-qa](https://github.com/Chaams/android-vpn-qa) | whether a free Android VPN's tunnel is real: routes, DNS, egress IP, lifecycle, with raw ADB evidence and the bugs it found |

## Stack

Python, TypeScript, C++. Playwright, pytest, JUnit, GitHub Actions, Kafka, k6, Docker. LangGraph and MCP for the agent work; Unreal Engine and Blender automation for the game side.

## How these repositories are written

Every README has a section for what the tool does **not** see. Benchmarks are reproducible and include the runs that failed: an evaluation that only reports its good half is a sales page, not a measurement.

[Portfolio](https://chaams.github.io/) · [LinkedIn](https://www.linkedin.com/in/chamsdin/) · douici.chamsdin@gmail.com
