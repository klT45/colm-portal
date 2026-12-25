# Research Team Portal Content Architecture Plan

Last updated: 2026-05-11

## Goal

This plan is used to gradually move the current project from a mixed content architecture
to a clearer and maintainable structure.

The focus is:

1. Separate UI text from business content
2. Clarify which data belongs to frontend static config, mock data, or backend APIs
3. Reduce duplicated content sources
4. Make homepage and section pages easier to maintain over time
5. Keep the migration incremental so the site can continue running during refactors

## Current Diagnosis

The current project is in a transitional state.

### Existing content sources

1. Frontend i18n text
   - `contexts/LanguageContext.tsx`
2. Frontend constants / mock content
   - `constants.ts`
3. Frontend static content modules
   - `src/content/static/researchContent.ts`
   - `src/content/static/infrastructureContent.ts`
4. Backend-driven content
   - `services/pageService.ts`
   - `services/datasetService.ts`
   - part of `services/apiService.ts`

### Main architecture issues

1. Content ownership is unclear
   - Some business content is stored in frontend files
   - Some business content is fetched from backend
   - Some pages mix both approaches in the same component

2. Homepage is partially schema-driven but still heavily hardcoded
   - layout schema comes from backend
   - actual content, images, tags, and card copy still largely live in `pages/Home.tsx`

3. Mock strategy is inconsistent
   - `apiService.ts` is hardcoded to `USE_REAL_API = false`
   - `datasetService.ts` uses `VITE_USE_REAL_API`

4. Maintenance path is fragmented
   - editors or future developers must check multiple locations before understanding where content comes from

5. Business content and UI text are not consistently separated
   - navigation labels and button text belong in i18n
   - team profiles, research introductions, publications, homepage featured data, and facilities content should not be spread arbitrarily across frontend files

## Target Architecture

### A. Frontend should own

These should remain in frontend i18n or UI config:

1. Navigation labels
2. Button labels
3. Form labels
4. Empty states
5. Toast / validation / helper messages
6. Small structural UI text that is not business content

### B. Backend or CMS-like content source should own

These should gradually move to backend-managed content:

1. Homepage hero content
2. Homepage featured cards
3. Homepage product entry summaries
4. Team member data
5. News / updates
6. Research direction descriptions
7. Infrastructure / facilities content
8. Publications and research projects
9. Downloadable documents and software lists

### C. Mock data should exist only as development fallback

Rules:

1. Mock data must be isolated clearly
2. Mock mode must be controlled by environment variables
3. Real API and mock API switching must follow one shared convention
4. Production behavior must not depend on hidden hardcoded flags

## Migration Principles

1. Do not rewrite everything at once
2. Keep page rendering stable during migration
3. Move one content domain at a time
4. Prefer data contract cleanup before UI rewrites
5. Keep fallback behavior explicit and temporary

## Phases

## Progress Log

- `2026-05-09`: Completed Phase 0 inventory and clarified homepage migration boundaries.
- `2026-05-09`: Added backend homepage content storage with `page_contents` and seed SQL scripts.
- `2026-05-09`: Public homepage started reading business content from the new `page_contents` API.
- `2026-05-09`: Admin homepage management now edits `page_layouts` and `page_contents` separately.
- `2026-05-09`: Internal legacy page-management logic was retired from `pages/Internal.tsx` so the homepage no longer has a second outdated management entry.
- `2026-05-09`: Phase 3 started by moving research and infrastructure reference content into an explicit frontend static content layer.
- `2026-05-09`: Phase 3 completed with research and infrastructure content legitimized as intentionally static frontend content.
- `2026-05-09`: Phase 4 completed by unifying mock/real API switching behind shared runtime data-source configuration.
- `2026-05-09`: Public `about-research` and `infrastructure` pages were connected to `page_contents` with frontend static fallback retained.
- `2026-05-09`: Admin page management was expanded from homepage-only editing to support `about-research` and `infrastructure`.
- `2026-05-09`: `about-research` and `infrastructure` editing in admin moved from raw JSON editing to structured form editing.
- `2026-05-09`: `AdminPageManagement.tsx` was further split into page-specific editor/status components to reduce main-file complexity.
- `2026-05-09`: Added an explicit shared schema version constant and centralized page-content serialization for admin-managed pages.
- `2026-05-09`: Re-inventoried About / Training / Learning / Publications and identified the next backend-content migration candidates.
- `2026-05-09`: Team members were recovered from the old frontend mock source and migrated into a dedicated backend `team_members` domain with public and admin APIs.
- `2026-05-09`: About team data now prefers the backend team API, with frontend mock data retained only as a temporary fallback path.
- `2026-05-09`: Training page bilingual seed content was completed so `training` can rely on backend `page_contents` without depending on English-only initial data.
- `2026-05-09`: About careers content started migrating into `page_contents` with a bilingual seed script and public-page backend integration, while frontend fallback content remains in place.
- `2026-05-09`: About history content started migrating into `page_contents` with a bilingual seed script and public-page backend integration, while frontend fallback content remains in place.
- `2026-05-09`: About overview content started migrating into `page_contents` with a bilingual seed script and public-page backend integration, while frontend fallback content remains in place.
- `2026-05-09`: Admin page management was expanded to support structured editing for `about-history` and `about-overview`.
- `2026-05-09`: Public `home`, `about-overview`, `about-history`, `about-careers`, `about-research`, `training`, and `infrastructure` pages were further tightened to prefer backend content directly, with runtime fallback behavior removed or reduced to empty structural defaults.
- `2026-05-09`: Public team data flow was tightened so `About` now depends on the backend team API instead of silently rendering old frontend mock members.
- `2026-05-09`: Verified live backend connectivity on `127.0.0.1:8081` for `home`, `training`, and `infrastructure`; remaining visible data issue is backend-side Chinese text encoding quality rather than frontend wiring.
- `2026-05-09`: Admin page management was further tightened by removing the `training` page fallback-merge path so the editor now reflects backend `page_contents` more directly.
- `2026-05-09`: Admin page management was further tightened by removing `infrastructure` static business defaults from the editable draft baseline; admin-side status helpers were also decoupled from legacy training fallback utilities.
- `2026-05-09`: Started end-to-end validation for migrated modules. Public content endpoints for `home`, `about-overview`, `about-history`, `about-careers`, `about-research`, `training`, and `infrastructure` all returned valid structured payloads from the live backend. Public team API also returned bilingual data. Admin page-content endpoints correctly require authentication (`401` when anonymous), so full publish-flow validation now depends on an available admin session.
- `2026-05-09`: Completed authenticated publish/restore validation for representative migrated modules. `about-overview`, `training`, `infrastructure`, and `home` content all passed `admin save draft -> publish -> public readback -> restore` checks. `home` layout also passed `admin layout publish -> public schema readback -> restore`.
- `2026-05-09`: Expanded authenticated publish/restore validation to the remaining About content pages. `about-history`, `about-careers`, and `about-research` all passed `admin save draft -> publish -> public readback -> restore` checks.
- `2026-05-09`: Completed team-member management closure validation. `AdminTeamManagement -> backend admin team API -> public /team?lang=cn|en` update and restore checks both passed, confirming that About team data now forms a working backend-managed round trip.
- `2026-05-11`: Re-checked the current frontier after the About/page-content validation pass. The migrated About modules are now considered functionally connected through admin publish and public readback.
- `2026-05-11`: Completed a first inventory pass for `Learning.tsx`. Conclusion: documents/doc types should remain on their existing backend domain APIs, while only page-level hero/media/event placeholder content would be future `page_contents` migration scope.
- `2026-05-11`: Decided to defer `Learning` migration for now and prioritize closeout work on already-migrated modules before opening the next content domain.

### Phase 0 - Inventory and boundary definition
Status: `completed`

Goal:
Create a full ownership map for all visible content.

Tasks:

- [ ] List all content domains by page
- [ ] Mark each domain as `ui_text`, `business_content`, `file_asset`, or `runtime_data`
- [ ] Mark the current source for each domain: `frontend-hardcoded`, `frontend-static-data`, `mock-service`, `backend-api`, `backend-page-schema`
- [ ] Define the target owner for each domain

Deliverable:

- A content ownership table

Exit criteria:

- Every major page has a clear content-source map

### Phase 0 Deliverable - Content Ownership Table

Legend:

- `ui_text`: navigation, labels, buttons, helper copy
- `business_content`: page body content that may change over time
- `file_asset`: images, covers, static media references
- `runtime_data`: user/session/auth state or query-driven data

Current source values:

- `frontend-hardcoded`
- `frontend-static-data`
- `mock-service`
- `backend-api`
- `backend-page-schema`
- `mixed`

Target owner values:

- `frontend-i18n`
- `frontend-ui-config`
- `backend-content`
- `backend-domain-api`
- `dev-mock-only`

| Page / Module | Content domain | Type | Current source | Target owner | Priority | Notes |
|---|---|---|---|---|---|---|
| Global Header / Footer | nav labels, login/search/help text, footer copy | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Medium | This is appropriate to keep in frontend |
| Global Header / Footer | brand title, subtitle, contact strings | `business_content` | `frontend-hardcoded` in `LanguageContext.tsx` | `backend-content` or stable site config | Medium | Team/site identity may need non-dev editing later |
| Home | section order and page-level layout schema | `business_content` | `backend-page-schema` via `pageService` | `backend-content` | High | Good direction already exists |
| Home | hero title / hero description | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Public page now reads backend content directly; remaining issue is data quality / encoding |
| Home | hero slides: title, period, resolution, tags, desc | `business_content` | `frontend-hardcoded` in `Home.tsx` | `backend-content` | High | Main architecture hotspot |
| Home | hero images and featured images | `file_asset` | `frontend-hardcoded` asset paths in `Home.tsx` | `backend-content` with asset refs | High | Keep files local if needed, but references should be structured |
| Home | highlight cards | `business_content` | `mixed` (news from service, rest hardcoded) | `backend-content` | High | Current card set mixes live and static content |
| Home | product entry summaries | `business_content` | `frontend-hardcoded` in `Home.tsx` | `backend-content` | High | Should describe real offerings from one content source |
| Home | carousel state, button labels, interaction text | `ui_text` / `runtime_data` | `frontend-hardcoded` + i18n | `frontend-i18n` / frontend runtime | Low | This is normal frontend ownership |
| About | page title, section tab labels | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Low | Reasonable as-is |
| About | team member list | `business_content` | `backend-domain-api` | `backend-domain-api` | High | Public path now depends on backend data; admin editing chain still needs final cleanup |
| About | overview intro paragraphs | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Public page + admin editing path are in place |
| About | careers long-form recruitment copy and faculty requirements | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Public integration exists; admin integration is partially expanded and still being finalized |
| About / Research tab | research intro and detailed sections | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Structured admin editing exists; public runtime fallback has been removed |
| Products landing | page title and overview labels | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Low | Fine to keep in frontend |
| Products / Dataset Center | dataset list, metadata, keywords | `business_content` | `mixed` (`datasetService` real API or mock) | `backend-domain-api` | High | Domain model already exists, should become canonical |
| Products / Dataset Center | dataset card cover mapping | `file_asset` | `frontend-hardcoded` in `DatasetDistribution.tsx` | `backend-domain-api` or dataset asset metadata | Medium | Asset refs should come with dataset data |
| Products / Models | models and files | `business_content` | `backend-api` via `apiService.getModels()` | `backend-domain-api` | Medium | Structurally reasonable |
| Products / Software | software list | `business_content` | `backend-api` via `apiService.getSoftware()` | `backend-domain-api` | Medium | Structurally reasonable |
| Infrastructure | page title | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Low | Fine |
| Infrastructure | intro, hardware, software categories, manuals | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Admin editing is structured and public runtime now depends on backend content |
| Training | title and tab labels | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Low | Fine |
| Training | intro course cards, extra intro notes, download categories/items | `business_content` | `backend-content` via `page_contents` | `backend-content` | High | Registration and review use the course-level `registrations` workflow |
| Learning | title and section labels | `ui_text` | `frontend-hardcoded` in `LanguageContext.tsx` | `frontend-i18n` | Low | Fine |
| Learning | document types and documents | `business_content` | `backend-api` via `apiService.getDocs/getDocTypes` | `backend-domain-api` | Medium | Good direction |
| Learning | webinar thumbnails/cards and event list placeholders | `business_content` / `file_asset` | `frontend-hardcoded` in `Learning.tsx` | `backend-content` | Medium | Still placeholder-style content; should not stay embedded in page code |
| Publications | title and filter labels | `ui_text` | `mixed` i18n + inline Chinese strings | `frontend-i18n` | Medium | Needs cleanup for consistency |
| Publications | publications list | `business_content` | `backend-api` via `apiService.getPublications()` | `backend-domain-api` | Medium | Good direction |
| Publications | projects list | `business_content` | `backend-api` via `apiService.getResearchProjects()` | `backend-domain-api` | Medium | Good direction |
| Publications | publication type names, search placeholder, empty/loading copy | `business_content` / `ui_text` | `frontend-hardcoded` in `Publications.tsx` | split: `frontend-i18n` + `backend-domain-api` enum labels | Medium | Mostly UI cleanup, not a full page_contents migration target |
| Admin Page Management | editable page schema | `business_content` | `backend-api` via `pageService` | `backend-content` | High | Core to future governance |
| Services / Mock strategy | service switching behavior | architecture support | `mixed` (`apiService` hardcoded false, `datasetService` env-based) | unified env-driven strategy | High | Not page content, but critical to ownership clarity |

### Phase 0 Summary

#### Domains that are already on a reasonable path

1. Datasets
2. Models
3. Software
4. Documents
5. Publications
6. Research projects
7. Admin page schema editing

These mostly already point toward backend-managed domain APIs, though some still need cleanup.

#### Domains that are the main architecture hotspots

1. Homepage featured content
2. About research content
3. Infrastructure content
4. Training descriptive content
5. Learning placeholder media/events
6. Mixed mock strategy across services

#### Boundary decision from Phase 0

The project should adopt this default rule:

1. `LanguageContext.tsx` keeps only reusable UI wording and system copy
2. Page business content should not live inline inside page components unless it is intentionally fixed forever
3. If content may be updated by non-developers, it should move toward backend-managed content
4. Mock content must be explicit development fallback, not silent production behavior

### Phase 1 - Standardize source-of-truth rules
Status: `completed`

Goal:
Define a stable rule set so future changes stop increasing entropy.

Tasks:

- [x] Define a naming rule for UI text vs content data
- [x] Define where page-level editable content should live
- [x] Define which content remains frontend-only by design
- [~] Define a single mock toggle strategy for all services

Deliverable:

- A short architecture rule section added to this file

Exit criteria:

- New features can follow one clear content rule

### Phase 1 Rule Set

1. `LanguageContext.tsx` and frontend i18n keep reusable UI wording only:
   - navigation
   - buttons
   - form labels
   - validation and system messages
   - small structural labels that are not business content

2. Page business content must not be authored inline inside page components when editors may need to change it later.

3. Backend-editable page content is split by responsibility:
   - `page_layouts`: section order and structural schema
   - `page_contents`: page business copy, cards, media references, and editor-facing content payloads

4. Frontend runtime behavior remains frontend-owned:
   - carousel timing
   - hover interactions
   - animation state
   - local UI state

5. Frontend fallback content is temporary and should stay thin:
   - prevent component crashes during transition
   - not become a second long-term source of truth
   - once a module is production-seeded in backend, silent business fallback should be removed

6. Static frontend content is acceptable only when intentionally frozen and documented as such.

7. Mock/real switching should eventually follow one env-driven convention across services.

### Phase 2 - Homepage content normalization
Status: `completed`

Goal:
Reduce the current homepage mixing of backend schema and frontend hardcoded content.

Current problem area:

- `pages/Home.tsx`

Tasks:

- [x] Separate homepage layout structure from homepage content data
- [x] Move hero slides into a structured content source
- [x] Move featured card copy into a structured content source
- [x] Move product entry summaries into a structured content source
- [~] Keep UI-only labels in i18n

Phase 2 exact migration scope:

Will migrate to backend content:

1. hero title and hero description
2. hero slide content and asset references
3. homepage highlight cards
4. homepage product entry summaries

Will stay in frontend for now:

1. section order and layout schema
2. navigation and button wording
3. section structural labels and small UI wording
4. carousel runtime behavior
5. quick stat labels unless they later need editor control

Preferred target:

- layout schema from backend
- homepage business content from backend or one dedicated content endpoint
- UI labels still from frontend i18n

Exit criteria:

- `Home.tsx` no longer carries large business-content blocks inline

### Phase 2 Progress

Completed:

1. Added backend `page_contents` storage and homepage seed SQL
2. Added homepage content admin/public APIs in backend
3. Connected public homepage to `GET /api/page-contents/home`
4. Split homepage admin management into two tracks:
   - `page_layouts` for section order
   - `page_contents` for hero copy, hero slides, highlight cards, and product entries
5. Added save draft / publish flow that writes both layout and content together
6. Removed homepage runtime business fallback so `pages/Home.tsx` now depends on backend `page_contents` for real content rendering
7. Migrated homepage section intro copy and quick stats into `page_contents`
8. Added `home_page_content_v2_seed.sql` to backfill the newly migrated homepage fields

Remaining follow-up notes:

1. Homepage button-level CTA copy is intentionally kept frontend-owned for now
2. Homepage content may later evolve into reusable section-level content models, but this is no longer required for Phase 2 closeout

### Phase 3 - Static research and infrastructure content migration
Status: `completed`

Goal:
Remove large business text blocks from frontend static data files unless intentionally frozen.

Current problem area:

- `src/content/static/researchContent.ts`
- `src/content/static/infrastructureContent.ts`

Tasks:

- [x] Decide whether these are permanent static archive content or editable content
- [x] If intentionally static, move them into a clearly named frontend content layer
- [x] Document why they remain static
- [x] Close the phase without forcing premature backend migration

Exit criteria:

- These files are either legitimized as stable static content or replaced by backend-managed data

### Phase 3 Decision

Original decision:

1. `About / Research` content is treated as stable academic reference content for now
2. `Infrastructure` content is treated as stable capability/reference content for now
3. Neither domain has an immediate editor workflow requirement comparable to homepage content
4. Therefore, they are not being forced into backend storage in this phase
5. Instead, both domains are moved into an explicit frontend static content layer:
   - `src/content/static/researchContent.ts`
   - `src/content/static/infrastructureContent.ts`

Why this is acceptable now:

1. It removes ambiguity about ownership
2. It avoids premature backend modeling for low-frequency content
3. It satisfies the Phase 3 requirement that static content must be intentional and clearly named

When to revisit backend migration:

1. If non-developers need to edit these pages
2. If these pages begin changing frequently
3. If the project introduces a broader backend-managed content workflow beyond homepage

Phase 3 follow-up that has now happened:

1. The project later did introduce a broader backend-managed content workflow
2. `about-research` and `infrastructure` have since been moved into `page_contents`
3. The original Phase 3 decision was still useful as an intermediate stabilization step, but it is no longer the current runtime architecture

### Phase 4 - Mock service cleanup
Status: `completed`

Goal:
Make service behavior predictable across environments.

Current problem area:

- `services/apiService.ts`
- `services/datasetService.ts`

Tasks:

- [x] Replace hardcoded `USE_REAL_API = false`
- [x] Use a shared environment-driven strategy across services
- [x] Ensure fallback paths are explicit
- [x] Separate mock adapters from production adapters where practical

Exit criteria:

- All content/data services use one consistent mock/real switching approach

### Phase 4 Result

Implemented:

1. Added shared runtime data-source control in `services/runtimeDataSource.ts`
2. Unified `apiService.ts` and `datasetService.ts` behind `shouldUseRealApi(domain)`
3. Preserved explicit mock fallback behavior when real API calls fail
4. Added optional domain-level env overrides:
   - `VITE_USE_REAL_API_DATASETS`
   - `VITE_USE_REAL_API_NEWS`
   - `VITE_USE_REAL_API_TEAM`
   - `VITE_USE_REAL_API_PRODUCTS`
   - `VITE_USE_REAL_API_RESEARCH`
   - `VITE_USE_REAL_API_FACILITIES`

Resulting rule:

1. `VITE_USE_REAL_API` is the global default
2. Domain env vars can override the global default when needed
3. Mock-vs-real behavior is no longer hidden inside individual service files

### Phase 5 - Content model unification for admin-managed pages
Status: `in_progress`

Goal:
Unify backend-editable pages around predictable schema rules.

Current problem area:

- `services/pageService.ts`
- `pages/Internal.tsx`
- `pages/admin/AdminPageManagement.tsx`

Tasks:

- [x] Review current page schema shape
- [x] Separate homepage layout storage from homepage content storage
- [x] Expand admin page management beyond homepage-only assumptions
- [x] Move `about-research` and `infrastructure` to structured admin editing while preserving `page_contents`
- [x] Recover About team members into a dedicated backend domain module and connect public/admin flows
- [x] Ensure `training` has bilingual backend seed data aligned with its structured page-content model
- [x] Continue splitting oversized page-management modules into page-specific editors
- [x] Add a stable schema versioning rule
- [x] Remove silent runtime fallback from already-migrated public pages
- [~] Remove remaining admin-side fallback merge logic for migrated pages
- [x] Verify each migrated public content domain through live backend readback and authenticated publish/restore checks
- [ ] Re-check backend content encoding only if it becomes a visible frontend issue during later validation
- [ ] Decide whether content blocks should be modular by section type

Exit criteria:

- Editable pages use a schema that is understandable and expandable

### Next `page_contents` Candidates

Based on the latest frontend inventory, the next recommended backend-content targets are:

1. `pages/Learning.tsx`
   - webinar/media cards
   - event list placeholder data
   - document types/documents should stay on their existing backend domain APIs
2. remaining About sub-pages with still-static long-form content that have not yet been fully folded into admin workflows
3. any homepage-adjacent asset metadata that still lives as implicit local file assumptions instead of explicit managed references

Not recommended as full `page_contents` targets right now:

1. `Publications.tsx` publication list
   - already owned by backend domain APIs
2. `Publications.tsx` research projects
   - already owned by backend domain APIs
3. publication filter names / search placeholder / loading copy
   - should be cleaned up into frontend i18n or backend enum-label mapping, not a standalone page content model

Current decision:

1. `Learning` has been inventoried but is not the active migration target right now.
2. The page remains a valid next candidate, but only after the current backend-managed modules are fully closed out from an architecture and governance perspective.

### Phase 6 - Final content governance
Status: `pending`

Goal:
Prevent the architecture from drifting back into mixed ownership.

Tasks:

- [ ] Add a short contributor rule for where new content should live
- [ ] Add a review checklist for new pages
- [ ] Mark legacy fallback files for removal or retention

Exit criteria:

- Future contributors can tell where content belongs before writing code

## Suggested Priority Order

Priority 1:

1. Phase 0
2. Phase 1
3. Phase 2

Priority 2:

4. Phase 4
5. Phase 3

Priority 3:

6. Phase 5
7. Phase 6

## Practical Recommendations

### Recommendation 1

Do not move every text string to backend.

Keep these in frontend:

- navigation
- action labels
- system messages
- filter labels
- small UI wording

### Recommendation 2

Do move editor-facing business content out of page components.

Examples:

- homepage featured content
- team intros
- research descriptions
- facilities descriptions
- publications intro blocks

### Recommendation 3

Do not let service files hide architecture decisions.

If a module uses mock mode, that should be obvious and configurable.

### Recommendation 4

Treat homepage as a content product, not only a React page.

It should have:

1. layout structure
2. content model
3. asset references
4. fallback policy

## Progress Log

### 2026-05-09

- Created initial content architecture migration plan
- Confirmed that the current project uses a mixed content model
- Identified homepage, research content, infrastructure content, and mock services as the main architecture hotspots
- Added the Phase 0 content ownership table covering major pages and modules
- Established the default ownership boundary between frontend i18n, backend content, and development-only mock data

## Next Recommended Action

The next step should be:

1. finish Phase 5 closeout for modules that are already migrated
2. continue reducing remaining admin/config-level fallback and legacy static coupling for migrated pages
3. add one lightweight verification checklist for each migrated module so future edits can be checked quickly
4. only after that, decide whether to start `Learning` or another new content-domain migration

Why this is the right next step:

The project has already crossed the risky middle stage where several important pages are backend-managed in practice but still carry some transitional assumptions in admin/config layers. Right now the highest-value work is not opening a new module, but making the existing migrated chain easier to trust, easier to verify, and easier to maintain when the site moves toward deployment.
