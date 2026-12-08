"""
Dynamic Antigravity workflow script for verifying, extending, or auditing the
OCAI Awards 2026 MERN Assessment using `run_workflow`.
"""

phase("Inspect Workspace & Requirements")
audit_plan = await agent(
    "Read AGENTS.md and docs/ASSESSMENT_CHECKLIST.md. Return a JSON summary of any missing assessment requirements across backend/, frontend/, postman/, and docs/.",
    schema={
        "type": "object",
        "properties": {
            "missing_items": {"type": "array", "items": {"type": "string"}},
            "ready_for_parallel_checks": {"type": "boolean"},
        },
        "required": ["missing_items", "ready_for_parallel_checks"],
    },
    role="Assessment Auditor",
)
log("Audit plan:", audit_plan)

phase("Parallel Domain Reviews")
review_targets = [
    {
        "role": "Backend & Business Rules Reviewer",
        "prompt": "Follow .agents/skills/ocai-backend-architecture/SKILL.md and .agents/skills/ocai-nomination-rules/SKILL.md. Inspect backend/src/ and backend/tests/ to verify all 10+ endpoints, JWT/RBAC, server-side pagination, max 2 distinct categories, duplicate prevention, 8-17 guardian rule, and unique Nomination IDs.",
    },
    {
        "role": "Frontend Customer & Admin Reviewer",
        "prompt": "Follow .agents/skills/ocai-frontend-portal/SKILL.md. Inspect frontend/src/ to verify Customer auth, dynamic Award listing, search/filter, conditional 8-17 guardian form, My Nominations, and Admin Dashboard/Nominations/Awards/Users management.",
    },
    {
        "role": "API Docs & Postman Sync Reviewer",
        "prompt": "Follow .agents/skills/ocai-api-docs-postman/SKILL.md. Cross-check backend/src/routes/ against docs/openapi.yaml, docs/API_DOCUMENTATION.md, docs/DATABASE_SCHEMA.md, and postman/OCAI_Awards_2026.postman_collection.json.",
    },
]

reviews = await parallel(
    review_targets,
    lambda t: agent(
        t["prompt"],
        schema={
            "type": "object",
            "properties": {
                "status": {"type": "string", "enum": ["pass", "needs_attention"]},
                "findings": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["status", "findings"],
        },
        role=t["role"],
        model="flash",
    ),
)

for target, result in zip(review_targets, reviews):
    log(f"[{target['role']}] -> {result['status']}: {result['findings']}")

phase("QA Verification Summary")
qa_report = await agent(
    f"Follow .agents/skills/ocai-qa-verification/SKILL.md. Summarize readiness based on these review outputs: {reviews}. Check backend/tests and frontend/src/tests coverage.",
    schema={"type": "string"},
    role="QA Lead",
)
log("Final QA Report:", qa_report)
