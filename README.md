# Nexus v0.6 — Cinematic Intelligence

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
Run `node tests/import-regression.cjs` from the repository root using Node.js. No npm dependencies required. This covers 11 regression assertions plus JavaScript syntax checks; browser and Android interaction testing is separate.

## Current limitations
The analysis engine is rule-based, primarily English-language. Progress reflects detected tasks, not overall project completion. Conversation synchronization, native Android APK and real language model inference are not implemented. The local model assessment interface supports file exchange; its optional desktop companion and original separate source/test bundle are not included in this standalone repository import. Browser storage is local, best-effort and not encrypted.

## Privacy
This is a public repository. Do not commit personal conversation exports, project records, credentials, backups, model jobs or assessments. Keep those files private and process only data you are authorized to use.

Official export instructions:
- [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data)
- [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data)
