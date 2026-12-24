# Mettle • implementation and handover

See [BETA.md](BETA.md) for account setup, email verification, the eleven-seat cap and testing.

This repository contains the Mettle learning beta. Course version 2 separates Module 0 progress from old demonstration results. Local project work can be exported as text. In Module 0 the four checks, proposal, baseline, starting card and six correct assessment responses are required alongside marking each lesson complete. The scenario and personal selections are practice. Connect a dedicated Supabase project before inviting learners. No checkout runs during beta.

## Run it

Tested on Node 24.18 and npm 11. Use the lockfile. Run these commands from the project root in PowerShell.

```powershell
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000. Set METTLE_LOCAL_PREVIEW=1 with Supabase variables unset for the original local authoring experience in development only.

## What to explore

- Open **Courses** and filter by subject text or status. Six official courses appear in the specified order. Open a course or bookmark it.
- The first course has the approved 10 modules, 53 lesson topics, 12 outcomes and 18 capstone requirements. The four published Module 0 lessons replace the demo material. Module 1 adds five lessons on workflow foundations. Module 2 adds five lessons on choosing an opportunity. Module 3 adds five lessons on workflow mapping. Module 4 adds five lessons on instruction design. Module 5 adds six lessons on controlled prototyping. Module 6 adds six lessons on reliability testing. Module 7 adds six lessons on responsible operation. Module 8 adds five lessons on measuring value and managing adoption. Module 9 adds six capstone lessons, completing all 53 lessons. Course 2 has a 10-module, 53-lesson outline. All 53 lessons are available independently of Course 1. Module 1 requires completion of Module 0 and adds five lessons on framing the decision. Module 2 adds five lessons on data structure and quality. Module 3 adds six lessons on transparent preparation and validation. Module 4 adds six lessons on descriptive measures and findings. Module 5 adds six lessons on fair comparisons and causal claims. Module 6 adds five lessons on honest visualisations and dashboard design. Module 7 adds five lessons on uncertainty, evidence strength and responsible use. Module 8 adds five lessons on traceable findings, options, recommendations and decision briefs. Module 9 completes the course with six capstone lessons. Course 3 has 42 published lessons in a 54-lesson, ten-module outline. Module 0 introduces the cyber-safety cycle, business impacts, roles, a fictional escalation card and an exportable baseline. The confidence check is optional. The quiz requires 7 of 8. Module 1 links service cards, an asset register, a trust map, eight priorities and improvement targets. Revising evidence reopens dependent confirmations while preserving drafts. Module 2 covers account priority, password practices, MFA, a role matrix, recovery, offboarding and a private account review. The quiz requires 8 of 10. Use fictional labels only. Module 3 links maintenance, device checks, home working, applications and physical safeguards to a private control register. The quiz requires 8 of 10. Module 4 uses static fictional message reviews, a supplier verification exercise, a printable reporting card and a private communication plan. The quiz requires 8 of 10. Module 5 connects a fictional information inventory to minimisation, safe sharing, retention, backup reviews and a private data-flow plan. The quiz requires 8 of 10. Module 6 covers shared responsibility, cloud settings, suppliers, contractor access, remote work, AI dependencies and three service failure cards with exit plans. The quiz requires 8 of 10. Module 7 links warning signs, trusted reporting, event records, triage and a near-miss review in a private escalation plan. The quiz requires 8 of 10. Courses 4–6 are planned.
- Course 2 uses `analysisVisual` for the decision cycle, record display and portfolio map, and `analysisLab` for the optional inventory, topic and baseline. The 80% quiz requires 7 of 8. A topic edit reopens the baseline and clears its safety confirmation while preserving the draft. Project notes export as local text. The synthetic CSV includes 120 January enquiries (72 marked completed) and 60 February enquiries. Module 1 uses `frameVisual` and `frameLab` for the decision funnel, audience map, question revisions, measures and analysis brief. The brief imports earlier answers into blank fields only. Changes to the audience, measures or baseline reopen the brief for review and preserve the learner’s edits. Written responses use local self-review. Module 2 uses `inspectionVisual` and `inspectionLab` for row units, source notes, field counts, issue logs, coverage, dictionary entries and a suitability report. Its 120-row inspection sample is separate from the Module 0 file. The final inspection pack exports all five worksheets locally. Revising the brief or supporting evidence reopens the report for review. Module 3 uses `prepVisual` and `prepLab` for file control, missing data, standardisation, transformation rules, validation and a versioned preparation log. The working copy starts with the same 120 rows as the inspection file. Learners can describe a simulation and export the log alongside the inspection evidence. Drafts stay local. Changes to preparation decisions reopen validation and the log. Module 4 uses `findingsVisual` and `findingsLab` for category shares, numeric summaries, comparable dot plots, operating-day rates, measure selection and an exportable findings table. The exercise uses simulation mode unless the preparation decision permits proceeding or narrowing the scope. Changing the preparation log reopens dependent summaries. Module 5 uses `compareVisual` and `compareLab` for baseline changes, unequal groups, a campaign scenario and a comparison finding. Revisions to the source findings reopen the comparison definition and final submission while preserving draft text. Module 6 uses `chartVisual` and `chartLab` for chart selection, scale, annotation, accessibility and a dashboard. The local HTML export includes exact-value tables, text alternatives and the review worksheets. Use one `Label | value` pair per line, with `NA` for a missing observation. Module 7 uses `limitsVisual` and `limitsLab` for evidence levels, scope, language, privacy and fairness, and an exportable limitations note. Changes to the dashboard reopen the scope, fairness review and note without discarding drafts. Review copies are local and do not grant permission to publish. Module 8 assembles a private decision brief. Module 9 adds the evidence board, calculation and responsible-use reviews, decision record, reflection, diagnostic rubric and private package. The final quiz requires 8 of 10. Completion records local self-review only.
- **Preview a lesson** opens a text-first reader. Explore the workflow diagram and make an incorrect choice to see feedback. Retry, complete the check, mark the lesson complete and continue. Adjust text size or switch to focus mode.
- Module 1 allows reading ahead. Completion requires Module 0, each lesson check, a confirmed AI role and control note and a minimum of 7 correct answers out of 8. Lesson 1.5 loads the local starting card. The reflection supports unknowns and can fill blank fields in the note. Project export combines the card and the control note. Learners may retry the quiz and retain a previous passing result.
- Module 2 follows Module 1 and uses the same progress record. Learners compare a primary task with a manual alternative and optionally another task. The six decisions contribute up to 6 points for the selected labels and 12 for reasoning assessed against a self-review rubric. Completion requires a confirmed review, all project steps, the lesson checks, and at least 7/8 quiz answers. The text export includes the starting card, role and control note, and decision record.
- Module 3 carries the decision into a twelve-part canvas. Learners may map a safer alternative. Each required output links to a source, transformation or unknown rule. The review gate, exception table and final self-check feed a combined Modules 0–3 text download. The quiz requires 7/8. Free-text responses are self-reviewed and stored with progress.
- Module 4 reuses the confirmed workflow map. Learners filter synthetic context, trace required output fields, build five examples and define review and refusal rules. The seven automatic checks measure completeness only. Learners self-review the final instruction and can download Modules 0–4 together. No model service receives their work. Passing the quiz requires 7/8.
- Module 5 carries the instruction package into a five-case dataset, a manual first-run record, connections, a trace log and a twelve-item review gate. Learners perform the run in their chosen practice environment and capture the original output before recording corrections. They can export Modules 0–5 and separate versioned instruction and workflow files. Redesign and stop decisions allow lesson completion while blocking a ready status. The quiz requires 7/8.
- Module 6 locks the expected behaviour for at least eight cases before results are recorded. Learners compare three cases, annotate a fictional output, simulate boundaries and evaluate six acceptance criteria. A prototype awaiting redesign or investigation stays on the fictional route. Critical failures and simulated findings block continuation to responsible-use review. Editing the plan archives the latest run locally. Export the current Modules 0–6 report before further revisions. The quiz requires 7/8.
- Module 7 adds fictional classification and rights exercises, an access register, privacy and fairness scenarios, an accountability review and a responsible-use plan. Proceed requires a controlled prototype, a supporting Module 6 decision, documented controls and confirmation of approvals. Redesign, escalation and rejection are valid outcomes. The Modules 0–7 package is generated locally. The quiz requires 7/8.
- Module 8 records observed and estimated baseline values, six measurement rows, matched trial totals, training guidance and a decision memo. Adoption requires Module 7 to permit proceeding, an observed trial, passing gates and no critical failures. The memo and Modules 0–8 package download separately. The quiz requires 7/8.
- **My learning** resumes work, lists bookmarked courses and can reset their learning data. The project checklist records preparation only. A downloadable copy appears in Resources and the third lesson. Lesson 0.2 links to a fillable safety checklist.
- Support uses an optional public mail link. Policies are marked pending review. Beta access is free. There are no fabricated reviews, credentials, time estimates or enrolment claims.

## Project map

| Location | Purpose |
| --- | --- |
| app/ | Next.js App Router pages, metadata, sitemap, robots and error states |
| app/globals.css and app/learning.css | Tailwind CSS, provisional tokens, responsive layouts and reading controls |
| components/ | React and TypeScript UI, course catalogue, navigation, reader, activity feedback and dashboard |
| content/courses.json | Ordered course content and stable identifiers |
| lib/schema.ts and scripts/validate.ts | Zod schema, ID checks, file references and build validation |
| lib/content.ts | Server-only import, draft filtering and lesson payload selection |
| lib/progress.ts and components/Progress.tsx | Completion rules, account sync and local authoring |
| lib/account.ts | Server-side membership checks and progress validation |
| lib/site.ts | Tagline, pricing text, site URL and policy placeholders |
| proxy.ts and next.config.ts | Per-request script policy and response headers |
| public/ | Optimised site artwork and the public checklist file |
| tests/ | Unit tests and Playwright browser checks with axe |

The server renders public HTML per request to support script nonces. Interactive controls use client components. Course data stays separate from page layouts. Fonts are bundled locally with Fontsource. Source Serif 4 and DM Sans, the forest and ivory palette, and the illustrations are provisional. Edit the global tokens to change the theme. The original prompts and image paths are in ARTWORK.md.

## Import course material

1. Generate or edit UTF-8 JSON in `content/courses.json`. The top-level array controls catalogue order. Append a course by copying a planned record and giving it a unique, lowercase, hyphen-separated ID, approved title, category, status, positive integer version and cover. Add the cover file before validation. The first entry is featured.
2. Add objects to `modules` in teaching order. Each needs an id, title and lessons array. Lesson IDs are unique across their course. Keep IDs stable through title changes. Parents determine course and module membership. The reader derives previous and next from accessible lessons in array order.
3. For an existing lesson, retain its ID and replace the blocks array. Set state to `draft` for unpublished work, `outline` for a visible title with empty blocks, `demo` for public examples, or `published` for public lessons. Archived courses disable the reader. Course status alone does not restrict access to a published or demo lesson. Remove demo examples when releasing the real material.
4. Use the first three lessons as working examples. Optional metadata includes description, minutes, objectives, safety, checked (ISO date), references, and assessment. Add ordered blocks matching lib/schema.ts. Text is plain text. Do not insert executable code, HTML or MDX. Reference links require HTTPS.
5. Put only reviewed public assets in public/resources or public/covers. Use a simple filename with letters, numbers, hyphens or underscores and a supported extension. Images need alt text. Resource blocks need title, description and file, with optional source attribution. Private files need protected storage and server authorisation before use.
6. Run `npm run validate`, preview, review and rebuild. Validation rejects unknown fields, duplicate IDs, invalid states, unsupported paths and missing files. Generated material still needs human editorial, safety and rights review. Increment the course version when progress should reset, especially when replacing demos or changing assessment rules or checklist order. Update the fixture expectations in tests when the approved catalogue changes.

An example module for a development copy is shown below. Replace sample material before publication.

```json
{
  "id": "sample-module",
  "title": "Sample module",
  "lessons": [{
    "id": "sample-decision",
    "title": "Sample decision",
    "state": "draft",
    "blocks": [
      { "type": "heading", "text": "Review a draft" },
      {
        "type": "decision",
        "id": "verify",
        "required": true,
        "prompt": "A draft contains an unverified date. What should happen next?",
        "answers": [
          { "text": "Verify it", "correct": true, "feedback": "A reliable record can confirm the date." },
          { "text": "Send the draft", "feedback": "The recipient may rely on a date that has not been checked." }
        ]
      }
    ]
  }]
}
```

### Block families

- Text, headings, definitions, concepts, examples, annotations, notes, warnings, tips, recaps and code use text and optional title.
- Image and diagram use a local file. Flowchart, interactive and tool demonstrations use labelled steps. Comparison uses the same data as a definition list.
- Checks, decisions, classification, scenarios and simulations use choice-based feedback. A quiz groups several questions. Multiple correct answers turn on multi-select. Each answer requires explanatory feedback. The current simulation model is a choice with consequences. Bespoke simulations, free-text grading and complex branching require additional renderers.
- Atlas blocks show process, pattern, failure and control diagrams. Sorting accepts alternative correct matches. Screen stores a yes/no decision path. Journal connects the reflection and project export to the starting card using the course version. Module prerequisites use the ID of an earlier module.
- Exercises, reflections and assignments have self-check criteria. Rubrics display criteria. Sources and resources link to references or downloads.
- For a new interaction add its strict schema to the block union, implement rendering in components/Blocks.tsx or Activity.tsx and add completion tests. Supply keyboard controls and textual alternatives.

### Progress and assessment

Opening a lesson only records the last visit. Successful checks and confirmed self-checks unlock manual completion. Optional activities do not block completion. A series uses passPercent, rounded up to the next whole correct answer. The default is 100%. Attempts are counted, and retries preserve an earlier success. The dashboard calculates completed lessons against those accessible and labels previews. A module requires all its listed lessons. Course 1 records local completion after all 53 lessons and required activities, including the confirmed capstone portfolio and 7/8 on the final quiz. This is a self-reviewed learning record. External submission, assessor grading and certification remain unavailable. The 18-section evidence dashboard replaces manual preparation ticks. Revisions reopen dependent confirmations. Learners can export a print-friendly offline HTML portfolio or a plain-text copy from lesson 9.6.

## Verification and deployment

```powershell
npm run validate
npm run check
npm test
npm audit
npm run build
npm run start -- --hostname 127.0.0.1 --port 3220
```

In a second PowerShell window in the same folder, use installed Google Chrome with `$env:CHROME='1'` then `npm run test:browser`. Alternatively install Playwright Chromium with `npx playwright install chromium` and leave CHROME unset. TEST_URL overrides the test origin. Use a disposable local preview for these tests.

At the Module 1 handover, the production build, eighteen unit tests and browser flow passed. Chrome checked 80 routes at 320, 390, 768, 1024 and 1440 CSS pixels for horizontal overflow, checked missing routes, and exercised lesson completion, persistence, downloads, search, bookmarks, reset and navigation. Automated axe checks covered representative desktop pages. No vulnerabilities were reported by npm audit at the time of testing. This is a point-in-time check. Manual screen-reader testing, other browsers and a security review of the eventual live services remain outstanding.

For a deployment use a Next.js server host with Node 24, npm ci and npm run build. Use npm start on a self-hosted server behind HTTPS, or the host's Next.js integration. Static export is unsuitable for the nonce policy. On Vercel the production domain is used automatically when system variables are available. Set SITE_URL to the final HTTPS origin before building to override it for canonical links, the sitemap and social previews. Redeploy after connecting the domain. Set SUPPORT_EMAIL only to an approved public address. See .env.example. No secrets or services are required for the local demo. Keep the proxy active and avoid shared HTML caching. Retest production headers, links, assets and mobile layouts after deployment.

## Security and launch boundaries

The free beta requires verified accounts on the server. Never commit credentials. See [the setup guide](BETA.md). Public resources and course outlines remain accessible. Client-side self-assessment is for practice only.


The Mettle beta is open to its first ten testers.
