# AI Content Generator

> **Tested v2 candidate available:** [Explore the updated workflow, architecture and automated tests](https://github.com/saadahmedkhan1/ai-content-generator/tree/portfolio/content-review-v2). The [GitHub Actions offline checks](https://github.com/saadahmedkhan1/ai-content-generator/actions/workflows/offline-tests.yml) succeeded on the review branch; live integration remains unverified. This default branch retains the earlier workflow for reference.

**Transcript-to-content automation and multi-channel distribution**

`n8n` · `OpenAI` · `Notion` · `Google Sheets` · `Slack` · `LinkedIn OAuth`

[Watch the demo](https://www.youtube.com/watch?v=iimNpieriiE) · [Workflow export](n8n-workflow-blueprint.json) · [Setup](#setup) · [Limitations](#validation-and-limitations)

## Problem and solution

Repurposing a transcript into platform-specific drafts, archiving the results and sharing them with a team is repetitive. This portfolio workflow accepts text or a YouTube URL, transforms the transcript with an LLM and routes structured content to connected applications.

## Architecture

~~~mermaid
flowchart TD
  A[Webhook input] --> B{URL or text?}
  B -->|URL| C[Retrieve transcript]
  B -->|Text| D[Transcript text]
  C --> D
  D --> E[OpenAI structured drafts]
  E --> F[Notion and Google Sheets]
  E --> G[Slack, Telegram, Discord, Gmail]
  E --> H[LinkedIn publishing integration]
~~~

| Stage | Responsibility |
| --- | --- |
| Intake | Accept a raw transcript or YouTube URL through a webhook |
| Input routing | Fetch a transcript when a URL is provided; otherwise use submitted text |
| AI generation | Produce platform-specific drafts in structured JSON |
| Archiving | Save generated data to Notion and Google Sheets |
| Distribution | Send output to configured Slack, Telegram, Discord and Gmail destinations |
| Publishing | Demonstrate LinkedIn publishing through OAuth integration |

## Workflow evidence

![Existing n8n workflow architecture screenshot](dashboard-screenshot.png)

The repository contains an exported workflow and an existing demonstration video. This is a portfolio automation; it is not a claim that the workflow is currently deployed as an always-on service.

## Setup

1. Import [n8n-workflow-blueprint.json](n8n-workflow-blueprint.json) into your own n8n instance.
2. Reconfigure the input webhook and destinations using your own test resources and credentials. Configure OpenAI and the required Google Workspace, Notion, Slack, Discord, Telegram and LinkedIn connections.
3. Keep credentials and webhook URLs out of public exports. Check node permissions, destination IDs and input/output mappings.
4. Disable or disconnect live publishing before the first test. Trigger the workflow with a short, authorised sample transcript and verify the resulting JSON, archive entries and test notifications.
5. Review the generated content for accuracy and rights before any publication. Only enable live publishing with explicit approval and appropriate access.

## Validation and limitations

The LLM may generate inaccurate or unsuitable drafts, and transcript retrieval, provider quotas and API errors can interrupt execution. Parallel routing does not guarantee simultaneous delivery or a specific execution speed. Use only material you are authorised to process and share.

Suggested acceptance checks:

- Raw text and URL inputs follow the expected branches.
- Generated output conforms to the expected JSON structure.
- Archive records and test-channel notifications are consistent.
- An invalid URL or unavailable API does not cause unintended publishing.
- Live publishing remains disabled until a human approves the content and destination.

These are recommended checks, not a claim of completed test coverage.

---

Built by [Saad Umar Ahmed Khan](https://github.com/saadahmedkhan1). See [LICENSE](LICENSE).
