# Nexus v1.0 Beta — Cinematic Intelligence

A responsive personal AI project intelligence prototype with a mountain-inspired interface.

## Run
Download `index.html` and open it in a compatible browser. The HTML contains the application source, JavaScript, CSS and embedded graphics; no build step or external dependencies are required.

## Features
- Import supported ChatGPT and Claude conversation exports or paste transcripts.
- Group conversations into projects; review tasks, decisions, timelines and source evidence.
- Reconcile basic task completion claims across imported conversations.
- Generate project handovers and export local backups.
- Review fictional sample data before importing your own.

## AI assessment workflow
Open a project, select Intelligence, and prepare an assessment request. Review the conversation data before sharing it with an assistant you already use. Paste or import the resulting JSON assessment. Nexus checks the snapshot fingerprint and evidence IDs, displays findings and flags assessments that become stale. It does not automatically send data to a provider or change completion status based on AI findings.

The Overview tab shows per-source imported activity, candidate tasks and matched user-reported completions.

## Incremental imports and project links
Re-import updated exports to append compatible conversation histories. Identical and shorter matching copies are ignored; divergent histories are queued for explicit comparison, with the existing version retained. The Import page shows the latest import result and up to 20 locally retained conflicts. The Intelligence page suggests possible links using shared title and user-message terms (up to 100 projects, 12 suggestions); confirm or dismiss each match. These are lexical suggestions, not semantic AI analysis. No live account access is implied.

## Tests
Run `node tests/import-regression.cjs` from the repository root using Node.js. No npm dependencies required. This covers 30 regression assertions plus JavaScript syntax checks; browser and Android interaction testing is separate.

## Project review queue (v0.7)
The Intelligence page ranks projects using user-selected priorities, candidate blockers, unverified completion claims, missing or stale AI assessments and inactivity in imported records. A 14-day inactivity signal is a review suggestion, not proof that work has stalled. Set priorities, follow-up notes and optional review dates in each project overview. Deferred projects are excluded from the active review batch and home next-action list until their review date. Marking a snapshot reviewed does not close tasks.

Prepare a batch request for up to six projects with missing or outdated assessments, review its contents, and manually paste it into an authorized AI assistant. Import the returned batch JSON; validation rejects stale fingerprints, duplicate projects and unknown evidence IDs before saving. Requests larger than 180,000 characters require individual assessment requests. No automatic account access, external requests, background notifications or embedded model inference is implemented. Follow-up settings are stored in the browser; project renames/merges may require re-entering them. Backup import does not yet restore follow-up settings or AI assessments.

## Mobile web foundation (v0.8)
The repository includes a web manifest, scalable Nexus icons and a service worker that caches the application shell. Serve the repository through HTTPS or localhost to test installation in a compatible browser. GitHub Pages is not configured by this update. Opening index.html directly remains supported, without service-worker installation. Native Android packaging and browser installation testing remain pending.

Basic explicitly labeled French and Arabic tasks, decisions, blockers and completion statements are recognized alongside the English rules. Translation and cross-language semantic matching are not implemented.

GitHub Actions runs the regression script and checks service-worker syntax on pushes to main and pull requests. See the repository Actions tab for actual run outcomes.

## Experimental on-device AI (v1.0 Beta)
Open a project’s Intelligence tab and select Analyze on this device. The experimental WebLLM worker downloads the selected Qwen model and runtime from third-party hosts. It requires HTTPS or localhost, WebGPU and sufficient memory. Use fictional data first; third-party code has not undergone a security audit. Actual model inference and device performance are not verified. The adapter divides full snapshots into at most 12 segments, each up to 2,600 UTF-8 bytes including prompt overhead. It rejects over-limit projects rather than silently omitting data. Segment findings are combined with original evidence references, not globally reconciled; conflicting interpretations require review. Manual full-snapshot assessment remains available. No automatic account synchronization or native APK is included.

## Web deployment
The public repository is ready for branch-based GitHub Pages hosting. In repository Settings > Pages, choose Deploy from a branch, main, /(root), and Save. Verify the published URL shown there, then open it in a compatible mobile browser and test installation. Do not upload private conversation data to the repository. Pages settings have not been changed by this release.

## Current limitations
The analysis engine is rule-based, primarily English-language. Progress reflects detected tasks, not overall project completion. Conversation synchronization and native Android APK are not implemented. The experimental language model adapter is implemented but actual inference is unverified. The local model assessment interface supports file exchange; its optional desktop companion and original separate source/test bundle are not included in this standalone repository import. Browser storage is local, best-effort and not encrypted.

## Privacy
This is a public repository. Do not commit personal conversation exports, project records, credentials, backups, model jobs or assessments. Keep those files private and process only data you are authorized to use.

Official export instructions:
- [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data)
- [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data)
