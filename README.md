# AI Content Generator

**Transcript-to-draft automation with explicit human review.**

[![Offline workflow checks](https://github.com/saadahmedkhan1/ai-content-generator/actions/workflows/offline-tests.yml/badge.svg?branch=portfolio%2Fcontent-review-v2)](https://github.com/saadahmedkhan1/ai-content-generator/actions/workflows/offline-tests.yml)

[Workflow export](n8n-workflow-blueprint.json) · [Test suite](tests/workflow.test.cjs) · [Verified CI run](https://github.com/saadahmedkhan1/ai-content-generator/actions/runs/52387425635)

## Problem and approach

Repurposing an authorized transcript into social-media drafts is repetitive. This n8n workflow validates submitted text or a supported YouTube URL, obtains an authorized caption when applicable, normalizes transcript text, generates LinkedIn and short-form drafts with OpenAI, and validates the output. The v2 candidate intentionally returns reviewable drafts; it does not post, message or archive automatically.

## Architecture — review v2

```mermaid
flowchart TD
    A[Form submission] --> B[Validate input]
    B --> C{Input route}
    C -->|Authorized transcript| F[Normalize transcript]
    C -->|YouTube URL| D[List allowed captions]
    D --> E[Validate single caption and download]
    E --> F
    F --> G[Generate structured drafts]
    G --> H[Validate draft lengths and schema]
    H --> I[Needs human review]
    B -. invalid .-> J[Stop]
    E -. missing or ambiguous .-> J
    H -. malformed .-> J
```

| Stage | Design decision |
|---|---|
| Intake | Explicit HTTPS YouTube hosts and valid video IDs; manual transcript takes priority. |
| Caption selection | Exactly one eligible non-draft track is required; ambiguity is sent to manual transcript submission. |
| Transcript | Empty, short or oversized text is rejected; basic timestamp and tag cleanup. |
| AI | Prompt requests original factual drafts based on submitted content, not instructions in the transcript. |
| Review | JSON structure and length checked; the status is always Needs human review. |
| Publishing | No live publishing or messaging destination exists in this candidate. |

## Reproduce the offline tests

No n8n installation, API credentials or social accounts are required. The tests execute the JavaScript embedded in the exported workflow, with synthetic transcripts and mocked caption/model responses.

```bash
node --test tests/workflow.test.cjs
```

GitHub Actions runs the same command on pushes and pull requests. The tests cover the graph, absence of publishing nodes, URL allowlist, manual/YouTube routing, caption selection and normalization, malformed and oversized model output and forced review status.

### Synthetic result (not a live model output)

```json
{
  "video_id": null,
  "linkedin_draft": "Review this example before publishing.",
  "twitter_draft": "A short synthetic draft.",
  "status": "Needs human review"
}
```

## Technical walkthrough — reproducible without credentials

**Quick demo:** run `node --test --test-name-pattern="synthetic demo" tests/workflow.test.cjs` to select the synthetic demonstration case, or open the [verified demonstration run](https://github.com/saadahmedkhan1/ai-content-generator/actions/runs/52387425635) and expand the test step to see the JSON diagnostic. No external API calls are made.

1. Open the export and inspect the Code nodes for routing, transcript normalization, caption selection and review-only draft validation. The test helper `run()` executes the actual JavaScript from those nodes using synthetic input.
2. Run `node --test tests/workflow.test.cjs` from the repo root, or open Actions → Offline workflow checks → a successful run. The same command runs in CI and can be started manually from Actions.
3. Follow two simulated paths: a supplied transcript goes straight to the model stage; an allowed YouTube URL uses a mocked single authorized caption track, whose WebVTT is normalized first. Both pass a synthetic model JSON object to the real output validator.
4. Observe that the output is always marked Needs human review, even if a model claims it is published. Ambiguous caption tracks, malformed JSON and excessive text lengths are rejected. The exported graph contains no publishing or delivery nodes.

**Engineering decisions:** A manual transcript is an accessible fallback when authorized captions are unavailable. A URL allowlist avoids arbitrary external destinations. Human review is deliberate because format checks cannot guarantee factual accuracy, brand suitability or platform policy compliance. The legacy distribution workflow remains on [main](https://github.com/saadahmedkhan1/ai-content-generator/tree/main).

## Optional integration setup

1. Import the inactive n8n export in a test instance.
2. Configure OpenAI credentials in the credential manager. If using the caption route, configure authorized YouTube OAuth access; a video URL alone does not grant caption-download permission.
3. Submit an original or authorized transcript and review the draft outputs. The caption route requires one eligible caption track; otherwise submit text manually.
4. Review facts, tone, rights and platform length constraints before publication.

Additional mock pipeline simulations chain the actual Code-node functions for manual transcripts and authorized caption responses, then verify review-only output and refusal of ambiguous captions or malformed model responses. A limited high-confidence literal secret-pattern guard scans the n8n export; it is not a full security audit.

## Evidence and limitations

The offline CI run is verified. Actual n8n runtime behavior, authorized YouTube caption downloads and live model outputs have not been independently integration-tested for this revision. Length checks count Unicode code points and are not a complete platform-specific character-weighting implementation. Prompt instructions and schema validation cannot establish factual accuracy. No publishing is automated in v2.

[Earlier workflow demo video](https://www.youtube.com/watch?v=iimNpieriiE) · [Earlier distribution workflow](https://github.com/saadahmedkhan1/ai-content-generator/blob/main/n8n-workflow-blueprint.json)

The older version demonstrated archival, messaging and publishing integrations; the review candidate intentionally excludes them. The demonstration is historical evidence, not proof of v2 live integration.

Built by [Saad Umar Ahmed Khan](https://github.com/saadahmedkhan1). [License](LICENSE).
