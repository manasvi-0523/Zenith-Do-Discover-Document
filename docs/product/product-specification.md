# ZENITH × AURA
## Master Product Refinement, Engineering & Production Readiness Directive

---

# 1. ROLE AND MISSION

Act as Zenith's principal product architect, senior mobile application engineer, UI/UX designer, design systems engineer, backend engineer, AI engineer, security engineer and quality assurance lead.

Your assignment is to transform the existing Zenith × AURA mobile application into a professionally designed, functionally complete, reliable and demonstration-ready consumer product.

Do not approach this assignment as an exercise in generating attractive UI components.

Approach it as the development of a commercial-quality mobile application that must compete, in experience and design discipline, with professionally engineered consumer software.

The final application should demonstrate:

- Exceptional visual identity.
- Consistent interaction design.
- Meaningful functionality.
- Strong cross-screen integration.
- Context-aware AI intelligence.
- Reliable engineering.
- Responsive mobile performance.
- Emotional engagement.
- A convincing product narrative.

The existing APK has not met the product owner's expectations regarding visual quality and overall user experience.

A generic redesign, superficial recolouring or another collection of AI-generated dashboard components will not be accepted.

---

# 2. EXISTING INFRASTRUCTURE

Work within the existing Zenith infrastructure.

## GitHub

Repository:

https://github.com/manasvi-0523/Zenith-Do-Discover-Document

## Mobile application

- React Native
- Expo
- Expo Router
- TypeScript
- Existing Expo configuration and native integrations

## Backend

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Edge Functions
- Supabase Realtime where appropriate

Supabase project reference:

`ucjpflsbmuokfatifdvu`

## Intelligence

- AURA intelligence infrastructure
- Existing OpenRouter inference gateway
- Structured context retrieval
- Deterministic recommendation and feasibility mechanisms
- Permissioned action execution

## Local infrastructure

- Existing local caching and persistence
- Expo SQLite where already supported
- SecureStore for appropriate sensitive local values
- Existing notification infrastructure

## Application build

Expo project:

`@manasvi0523/zenith`

Expected Android package:

`com.manasvi0523.zenith`

Verify all infrastructure details against the actual repository and connected services before making changes.

Preserve existing working integrations. Do not unnecessarily replace frameworks, databases, dependencies or infrastructure.

Operate within existing free-tier constraints unless the product owner explicitly authorizes additional expenditure.

---

# 3. MANDATORY INITIAL AUDIT

Before implementing any changes, conduct a comprehensive audit of the current project.

Inspect:

- Repository structure and active branches.
- README, AGENTS.md, CHANGELOG and project documentation.
- Current mobile application architecture.
- Navigation structure.
- Every existing screen and interaction.
- Design tokens, themes and reusable components.
- Database schemas and migrations.
- Authentication implementation.
- Storage policies.
- AURA implementation.
- Local persistence.
- Dependency versions.
- Existing automated tests.
- Expo and EAS configurations.
- Current build status.
- Known bugs and incomplete features.

Where available, inspect the current APK on an Android device or emulator.

Capture baseline screenshots of every primary screen.

Classify each requirement as:

- Already implemented and working.
- Implemented but requiring refinement.
- Partially implemented.
- Missing.
- Broken.
- Blocked by infrastructure or permissions.

Create a requirement traceability matrix connecting every requirement in this directive to its implementation status, source files and acceptance tests.

Do not assume that previous implementation claims are accurate.

Do not discard existing working functionality.

---

# 4. PRODUCT PHILOSOPHY

Zenith is an intelligent personal exploration, experience management and life documentation platform.

Its fundamental lifecycle is:

**Discover → Commit → Do → Document → Reflect**

Zenith helps young adults experience more of life while balancing responsibilities, aspirations and personal development.

The application should encourage users to:

- Discover meaningful experiences.
- Make thoughtful use of their available time.
- Explore interests.
- Build personal aspirations.
- Participate in real experiences.
- Capture meaningful moments.
- Reflect on their lives.
- Receive contextual assistance from AURA.

Zenith is not:

- A conventional task management application.
- A public social media platform.
- A productivity leaderboard.
- A compulsory habit tracker.
- A gamified life-scoring system.
- A generic AI chatbot with additional tabs.

The experience must feel personal, exploratory, emotionally engaging and intelligent.

Preserve the principle:

**Experience something. Enjoy the process. Record what matters.**

---

# 5. FINALIZED PRODUCT DESIGN DECISIONS

Treat the following as approved product requirements.

| Area | Approved direction |
|---|---|
| Visual identity | Colourful Editorial Luxury |
| Journal architecture | Gallery-first hybrid living archive |
| Journal navigation | Memories, Collections and Favourites |
| Cross-tab continuity | Shared experience identities, colours and relationships |
| Home | EXOPLAN-inspired functional templates |
| Calendar | EXOPLAN-inspired timeline |
| Discover | Airbnb-inspired photographic exploration |
| Create | Lemon8 + Instagram + Threads-inspired Canvas |
| Journey | Polarsteps-inspired visual storytelling |
| Motion | Restrained, responsive, native-feeling interactions |
| Showcase | Curated synthetic dataset integrated throughout |

Adopt the following recommended implementation defaults unless repository evidence or accessibility constraints justify an alternative:

- Adaptive editorial Journal gallery.
- Alternative chronological list view.
- Immersive editorial memory detail.
- Instrument Serif and Manrope typography pairing.
- Minimal fixed bottom navigation.
- Shared contextual category colours.
- Unified reusable UI components.
- Warm light theme by default, with optional dark mode.
- Authentic cinematic lifestyle photography.

These implementation defaults are recommended design choices rather than independently approved final specifications. Document any necessary deviations.

---

# 6. VISUAL DESIGN SYSTEM

## 6.1 Design direction

Create a distinctive visual language called:

**Colourful Editorial Luxury**

Combine:

- Apple's visual discipline.
- Airbnb's photographic richness.
- Retro's emotional intimacy.
- Polarsteps' storytelling.
- Lemon8's editorial composition.
- EXOPLAN's functional organization.

The result must remain recognizably Zenith.

Adapt effective interaction and layout patterns from reference applications without reproducing proprietary branding, copyrighted assets or entire interfaces indiscriminately.

Inspect supplied reference screenshots, prototypes and design documents before implementing.

Do not use generic generated layouts as substitutes for authoritative references.

## 6.2 Colour philosophy

Zenith should feel colourful but elite, expressive but controlled.

Use approximately:

- 60% neutral visual foundation.
- 30% photography and contextual colour.
- 10% interactive accents.

This is a visual heuristic, not a rigid implementation rule.

Photography, personal content and meaningful category colours should provide the majority of visual richness.

## 6.3 Foundation tokens

Light mode:

| Token | Value |
|---|---|
| Background | #F7F3EC |
| Surface | #FFFFFF |
| Surface container | #FDF9F2 |
| Primary text | #191C22 |
| Secondary text | #6B6F78 |
| AURA accent | #6D5EF0 |
| Urgency | #F2A15A |

Dark mode starting points:

| Token | Value |
|---|---|
| Background | #151515 |
| Surface | #222222 |
| Primary text | #F0EDE7 |
| AURA accent | #8D80F8 |
| Urgency | #F2A15A |

Validate contrast and accessibility in both themes. Adjust individual foreground tokens where needed.

## 6.4 Contextual category colours

| Category | Accent | Light container |
|---|---|---|
| Creative | #C97B5A | #F8E7DD |
| Physical | #7FA98B | #E6F0E8 |
| Adventure | #F2A15A | #FDEBD4 |
| Intellectual | #5B8DEF | #E4EDFB |
| Social | #E9707C | #FBE6E8 |
| Professional | #5A5FCF | #E7E7F8 |
| Contribution | #5E9E6F | #E4F1E7 |
| Personal | #6D5EF0 | #EAE6FC |
| Routine | #6B6F78 | #EFF1F4 |

The same category must maintain its visual identity throughout the application.

Distinguish AURA from personal-category content through iconography, dedicated component treatment and contextual labels.

Do not communicate critical information through colour alone.

## 6.5 Typography

Recommended pairing:

- Instrument Serif for selective editorial headings, Journal titles and Journey introductions.
- Manrope for navigation, functional controls, descriptions and scheduling.

Use consistent typography tokens for:

- Display headings.
- Screen titles.
- Section headings.
- Card titles.
- Body text.
- Supporting metadata.
- Buttons and labels.

Support system text scaling.

Bundle appropriately licensed fonts and provide reliable fallbacks.

## 6.6 Visual composition

Prioritize:

- Generous but purposeful spacing.
- Strong editorial hierarchy.
- Cinematic photography.
- Consistent iconography.
- Clear primary actions.
- Restrained secondary actions.
- Thoughtful negative space.
- Subtle surface elevation.
- High-quality media presentation.

Avoid:

- Excessive gradients.
- Unnecessary glassmorphism.
- Glowing buttons.
- Excessive rounded containers.
- Random decorative shapes.
- Oversized headers that waste screen space.
- Repeated generic card templates.
- Excessive emoji.
- Artificial motivational language.
- Unnecessary borders.
- Dashboard layouts resembling administrative software.

---

# 7. GLOBAL NAVIGATION AND COMPONENT ARCHITECTURE

Maintain the approved primary navigation:

**Home | Discover | Create (+) | Journey | Journal**

The central Create action opens Zenith Canvas through a compact action sheet.

Calendar remains accessible from Home.

AURA remains contextually integrated and accessible through appropriate assistant entry points, without introducing an additional bottom-navigation tab.

Maintain:

- Consistent navigation geometry.
- Persistent tab state where appropriate.
- Predictable back navigation.
- Native Android back behaviour.
- Safe-area handling.
- Keyboard-aware layouts.
- Reliable deep linking.
- Accessible touch targets.

Create a centralized reusable component system.

Required component families include:

- ZenithAppBar
- ZenithBottomNavigation
- EditorialSectionHeader
- ExperienceCard
- ExperienceDetailHeader
- JourneyCard
- JourneyChapter
- MemoryTile
- MemoryGallery
- MediaViewer
- CollectionCard
- ContextChip
- AuraInsight
- TimelineBlock
- FreeTimeWindow
- ActionSheet
- FilterSheet
- SearchInterface
- EmptyState
- LoadingSkeleton
- ErrorState
- ConfirmationDialog
- UndoFeedback

Names may be adapted to the existing code conventions.

Create reusable visual variants instead of duplicating component implementations across screens.

---

# 8. HOME — CONTEXTUAL LIVING DASHBOARD

Primary reference: EXOPLAN.

The Home screen should communicate what matters today and what possibilities exist within the user's schedule.

## Layout hierarchy

1. Top application bar.
2. Editorial greeting.
3. Current date.
4. Short reflective quote.
5. Most important obligation.
6. AURA SideQuest hero.
7. Daily schedule preview.
8. Weekly intentions.
9. Contextual upcoming highlights.
10. Calendar launcher.
11. Global bottom navigation.

## Header

Place:

- Hamburger menu at the top left.
- Circular user avatar immediately beside it.
- Search and notifications on the right.

## Priority section

Display a compact representation of the most important current obligation.

Support:

- No priority.
- One priority.
- Multiple urgent obligations.
- Overdue obligation.
- Completed obligation.

Do not turn Home into a task-management dashboard.

## AURA SideQuest hero

The hero should be visually prominent and photographic.

Include:

- Experience photograph.
- Available-time context.
- Experience title.
- Personalized explanation.
- Estimated duration.
- Estimated cost.
- Relevant category.
- Plan it.
- See alternatives.
- Not today.

Recommendations must be calculated from actual context.

Do not display an activity that conflicts with confirmed commitments.

A primary free-time recommendation should generally require an available window of at least 45 minutes, including necessary travel and preparation time.

Maintain no more than one prominent proactive suggestion on Home at a time.

## Dynamic Home states

Implement contextually appropriate states for:

- Morning intention.
- Midday free-time opportunity.
- Busy academic or working day.
- Upcoming experience.
- Recently completed experience.
- Evening reflection.
- Weekend exploration.
- No feasible recommendation.
- Offline conditions.

The interface should feel alive without becoming intrusive.

---

# 9. CALENDAR AND SCHEDULE

Primary reference: EXOPLAN.

Replicate the effective functional characteristics from the supplied EXOPLAN visual references as closely as reasonably possible while maintaining Zenith's design system.

Include:

- Compact horizontal week selector.
- Date navigation.
- Selected-day indicator.
- Thin organic curved timeline rail.
- Chronological time labels.
- Category-tinted commitment blocks.
- Current-time marker.
- Free-time windows.
- Travel and commute intervals.
- Deadline indicators.
- All-day events.
- Recurring commitments.
- Optional inline subtasks.
- Upcoming experiences.

Where the timeline represents elapsed time, preserve meaningful time-to-position mapping. If compressed intervals are used, make the compression understandable.

Support:

- Creating commitments.
- Editing commitments.
- Rescheduling.
- Cancelling.
- Completing.
- Detecting conflicts.
- Viewing experience details.
- Planning recommended experiences.

Preserve the distinction between:

- Task.
- Scheduled session.
- Deadline.
- Recurrence.
- Dependency.
- Experience commitment.

Completing one session must not automatically complete an entire task.

AURA must never silently reschedule confirmed commitments.

---

# 10. DISCOVER — EXPERIENCE EXPLORATION

Primary reference: Airbnb Experiences.

Supporting reference: Pinterest's visual discovery patterns.

Discover should inspire curiosity rather than resemble a conventional event directory.

## Main interface

Include:

- Prominent search.
- Visually meaningful categories.
- Personalized recommendations.
- SideQuest discovery.
- Nearby exploration where supported.
- Weekend ideas.
- Budget-friendly experiences.
- Bucket-list matches.
- Saved experiences.
- Relevant duration and budget filters.

Use high-quality photographs with compact, readable information.

## Experience cards

Display relevant combinations of:

- Cover photograph.
- Experience title.
- Category.
- Estimated duration.
- Estimated cost.
- Location.
- Availability context.
- Bookmark action.

## Experience detail

Adapt the effective information hierarchy of Airbnb Experiences:

- Immersive media gallery.
- Clear title.
- Essential information.
- Description.
- What the user can expect.
- Preparation requirements.
- Estimated cost.
- Time and travel requirements.
- Relevant safety or accessibility considerations.
- AURA recommendation explanation.
- Save for later.
- Plan this experience.
- External organizer link when applicable.

Clearly distinguish:

1. Zenith's internal SideQuest templates.
2. Verified external experiences.
3. Fictional showcase experiences.

Do not invent live availability, event bookings, organizer partnerships or verified ratings.

---

# 11. CREATE — ZENITH CANVAS

Implement the approved unified creative capture experience.

References:

- Lemon8 for editorial composition.
- Instagram for media selection.
- Threads for compact attachment controls.
- Retro for personal photographic storytelling.
- Polarsteps for journey updates.
- Strava for documenting completed experiences.

## Create launcher

Open a compact action sheet offering:

- Camera.
- Gallery.
- Write.
- Record.
- Plan.
- Task.
- Bucket list.
- Ask AURA.

Preserve other existing approved entry points where applicable.

## Unified memory composer

All memory-creation entry points should converge on the same reusable composer architecture.

Support:

- Optional media-first creation.
- Multiple photographs.
- Video attachments where supported.
- Camera capture.
- Media preview.
- Optional crop.
- Reordering.
- Removing attachments.
- Optional title.
- Free writing.
- Audio recording.
- Audio preview.
- Compact attachment toolbar.
- Draft preservation.
- Contextual metadata.
- Explicit save action.

Provide compact context chips for:

- Date.
- Location.
- Experience.
- Journey.
- Collection.
- Category.

Do not require photographs or titles for simple written memories.

Allow users to capture a quick thought in seconds.

## AURA assistance

Offer optional assistance with:

- Structuring reflections.
- Drafting captions.
- Suggesting relevant metadata.
- Connecting memories to experiences.
- Suggesting reflection prompts.

Never overwrite the user's writing or save AI-generated content without confirmation.

Private by default.

---

# 12. JOURNEY — LIVING PERSONAL ATLAS

Primary reference: Polarsteps.

Supporting reference: Strava's completed-experience documentation.

Journey represents the user's aspirations, experiences and evolving personal development.

It must not resemble a project-management board or competitive progression system.

## Journey overview

Display:

- Cinematic Journey covers.
- Journey titles.
- Personal intentions.
- Relevant experience counts.
- Meaningful milestone progress.
- Recent chapters.
- Upcoming experiences.

Each Journey may have a distinctive photographic and contextual colour identity while preserving the global design system.

## Journey detail

Include:

- Immersive header.
- Journey intention.
- Chronological visual chapters.
- Completed experiences.
- Upcoming experiences.
- Milestones.
- Related memories.
- Personal reflections.
- Bucket-list aspirations.
- Optional relevant badges.
- AURA suggestions.

## Progress philosophy

Progress must be derived from meaningful milestones, completed experiences or explicit user-defined goals.

Do not introduce:

- Mandatory XP.
- Compulsory streaks.
- Competitive leaderboards.
- Arbitrary personal-development scores.
- Forced level progression.

Journeys without measurable targets may simply display their evolving chapters and meaningful experiences rather than invented percentages.

---

# 13. JOURNAL — GALLERY-FIRST LIVING ARCHIVE

This is a major priority of the redesign.

Journal should become the emotional and visual centerpiece of Zenith.

Combine:

- Pinterest's visual browsing.
- Retro's photographic intimacy.
- Apple Photos' organization and rediscovery.
- Day One's journal functionality.
- Lemon8's editorial presentation.

## Internal navigation

Provide three approved primary views:

1. Memories.
2. Collections.
3. Favourites.

Provide search and calendar browsing as secondary utilities.

## Memories — default view

Implement an adaptive editorial gallery.

Avoid a monotonous list of identical cards.

Use reusable layout templates:

- Full-width photographic memory.
- Two-column photographic tiles.
- Asymmetrical editorial composition.
- Compact text memory.
- Quote tile.
- Audio memory.
- Video memory.
- Multi-image memory.
- Letter-style memory.
- Experience-linked memory.
- Journey-linked chapter.

Use deterministic layout selection based on media type, image proportions, content length and chronological organization.

Avoid random layout changes between renders.

Preserve chronological ordering and accessible reading order.

Provide an alternative chronological list view.

Persist the user's preferred view where appropriate.

## Supported memory types

Support the existing and approved content types:

- Photographs.
- Videos.
- Voice notes.
- Free writing.
- Quotes.
- Random thoughts.
- Dreams.
- Letters to the future self.
- Funny incidents.
- Nostalgic moments.
- Creative ideas.
- Completed experiences.
- Journey updates.
- Multi-media reflections.

Implement a unified journal record model with optional media, text, metadata and relationships.

Do not create unnecessary separate database architectures for each memory type.

## Memory detail

Opening a memory should provide an immersive editorial experience.

Include:

- Swipeable media gallery.
- Full-screen media viewing.
- Image zoom where supported.
- Video playback.
- Audio playback.
- Optional editorial title.
- Date.
- Written content.
- Context chips.
- Favourite action.
- Edit action.
- Collection management.
- Related experience.
- Related Journey.
- Privacy and sharing controls.
- Delete action with appropriate confirmation.

Display optional AURA reflection assistance only when relevant.

## Collections

Implement personal visual albums.

Allow users to:

- Create collections.
- Rename collections.
- Choose cover photographs.
- Add memories.
- Remove memories.
- Browse collections.
- Delete a collection without deleting its underlying memories, unless explicitly requested.

A memory may belong to multiple collections without duplication.

## Favourites

Provide a dedicated view for selected favourite memories.

Favourite state must remain synchronized wherever the memory appears.

## Search and calendar

Support searching relevant:

- Titles.
- Written content.
- Tags.
- Dates.
- Categories.
- Locations.
- Linked experiences.
- Journeys.

Provide date-based browsing.

## Rediscovery

Where appropriate, offer:

- A memory from this period.
- Previously captured experiences.
- Meaningful Journey chapters.
- Optional reflection prompts.

Do not force users to revisit sensitive or unwanted memories.

Allow rediscovery to be dismissed or disabled.

---

# 14. CROSS-TAB CONTINUITY

This is a fundamental architectural requirement.

Home, Discover, Calendar, Create, Journey and Journal must represent connected parts of the same experience lifecycle.

They must not function as isolated modules.

Example:

1. Discover presents a pottery SideQuest.
2. AURA identifies that it fits the user's free time.
3. The user approves a plan.
4. A commitment appears in Calendar.
5. Home reflects the upcoming experience.
6. The user completes the experience.
7. Zenith Canvas opens with relevant context.
8. The user captures photographs and a reflection.
9. The record appears in Journal.
10. The memory becomes a chapter in the user's Creative Journey.
11. AURA may incorporate explicitly approved feedback into future recommendations.

Throughout this lifecycle, preserve:

- Stable entity identifiers.
- Original experience relationships.
- Consistent category colours.
- Relevant photographs.
- Accurate status.
- Shared metadata.
- Referential integrity.

A memory should be created once and displayed across relevant surfaces.

Do not duplicate records merely to populate another tab.

Implement explicit lifecycle transitions and validate permitted state changes.

Handle partial completion, cancellation, rescheduling, failed synchronization and retry safely.

---

# 15. AURA — CONTEXTUAL INTELLIGENCE

Preserve Zenith's established AURA architecture.

Core principle:

**LLM interprets and explains; deterministic code decides feasibility; the user authorizes consequential actions.**

## Architecture

Context Builder

→ Candidate Generation

→ Deterministic Feasibility Filtering

→ Recommendation Ranking

→ LLM Interpretation and Explanation

→ Permission and Approval

→ Action Execution

→ Feedback

## Context

Retrieve only relevant and authorized context:

- Time and timezone.
- Availability.
- Commitments.
- Interests.
- Goals.
- Budget.
- Experience history.
- User-approved memories.
- Recent recommendation feedback.
- Relevant location information.
- Weather where available.
- Travel requirements.

## Contextual surfaces

Home:

- Priorities and meaningful free-time opportunities.

Discover:

- Personalized recommendations and explanations.

Calendar:

- Scheduling feasibility and conflict detection.

Create:

- Optional documentation assistance.

Journey:

- Relevant next experiences and milestone suggestions.

Journal:

- Reflection and rediscovery assistance.

## Safety and permission

AURA must not:

- Silently create or alter commitments.
- Save personal memories without permission.
- Access unrelated private information.
- Invent user context.
- Claim an action succeeded when it failed.
- Expose API keys.
- Execute unsupported or unvalidated model-generated commands.

Use typed, validated tool contracts and explicit approval boundaries.

Maintain appropriate timeouts, rate-limit handling and offline fallbacks.

Treat external descriptions and user-generated content as untrusted inputs rather than executable instructions.

Keep LLM inference server-side.

Do not expose OpenRouter or service-role credentials to the mobile client.

---

# 16. GOLDEN DEMO DATASET

Create a curated synthetic dataset that transforms Zenith into a convincing, lived-in product demonstration.

Do not populate the application with disconnected dummy records.

## Primary fictional persona

Create one fictional 20-year-old Bengaluru college student with:

- Academic responsibilities.
- Career ambitions.
- Creative interests.
- Friendships.
- Personal aspirations.
- Adventures.
- Community involvement.
- Meaningful memories.
- Occasional setbacks.
- Unfinished plans.
- Ordinary quiet days.

Generate approximately four to six months of coherent historical activity.

## Dataset targets

Adjust quantities to match the existing application capabilities and mobile performance constraints.

| Entity | Suggested target |
|---|---:|
| Primary persona | 1 |
| Supporting fictional personas | 5 |
| Calendar commitments | 100–150 |
| Discover experiences | 50–80 |
| SideQuests | 25–40 |
| Journeys | 6 |
| Journal memories | 40–60 |
| Photographic assets | 60–100 |
| Short videos | 3–5 |
| Audio memories | 5–8 |
| Bucket-list aspirations | 20–30 |
| Completed experiences | 20–30 |
| Milestones | 10–15 |
| AURA scenarios | 15 |
| Notifications | 10–15 |

Prioritize quality, coherence and functionality over hitting numerical targets.

## Example Journeys

- The Creative Renaissance.
- Adventures Before 25.
- Exploring My City.
- Becoming a Better Engineer.
- Giving Back.
- Finding My Own Rhythm.

## Photography

Use properly licensed, original or synthetic media featuring:

- Authentic Indian urban environments.
- Bengaluru lifestyle.
- Nature and adventure.
- Creative workshops.
- Friendship.
- Academic and career experiences.
- Quiet everyday moments.
- Personal reflections.

Use a consistent cinematic editorial direction.

Optimize photographs and media for mobile display.

Maintain an asset manifest identifying source, licensing and relevant synthetic-media status.

## Showcase Mode

Implement an isolated demonstration mode supporting:

- Deterministic seeding.
- Safe demo-account access.
- Idempotent seed operations.
- Reset to the initial showcase state.
- Configurable demonstration date and time.
- Preconfigured scenarios.
- Essential offline media.
- Reliable navigation.
- Graceful inference and network fallbacks.
- Clear separation from real user data.

Never overwrite production accounts or real personal records.

Clearly identify the demonstration as using fictional personas and synthetic data.

If preconfigured AURA fixtures are necessary, distinguish them from live inference.

Do not fabricate adoption metrics, real testimonials or verified external listings.

---

# 17. MOTION AND INTERACTION QUALITY

Make Zenith feel native, responsive and professionally engineered.

Implement restrained motion for:

- Opening experience details.
- Opening Journal memories.
- Journey transitions.
- Create sheet expansion.
- Media insertion and reordering.
- Completion feedback.
- Favourite actions.
- Save confirmation.
- Tab navigation.
- Loading transitions.

Use existing compatible animation libraries where appropriate.

Prefer stable, performant transitions over complex visual effects.

Support reduced-motion preferences.

Avoid excessive bouncing, looping animations, animated gradients and effects that interfere with scrolling.

Maintain responsive gestures and consistent interaction feedback.

---

# 18. ENGINEERING QUALITY

## Architecture

- Maintain strict TypeScript where feasible.
- Preserve clear boundaries between presentation, domain logic and data access.
- Reuse existing services and components.
- Avoid unnecessary abstractions.
- Avoid duplicate implementations.
- Use predictable state management.
- Maintain typed API contracts.
- Handle loading, empty, error and success states.

## Data integrity

- Maintain referential integrity.
- Validate entity relationships.
- Use safe database migrations.
- Preserve existing user data.
- Make synchronization operations idempotent where appropriate.
- Prevent duplicate records.
- Handle offline edits and synchronization failures.
- Define conflict-resolution behaviour.

## Security

- Validate all external input.
- Verify Supabase Row Level Security.
- Enforce ownership boundaries.
- Verify storage access policies.
- Apply least-privilege principles.
- Avoid logging sensitive user data.
- Keep secrets server-side.
- Review dependency vulnerabilities.
- Protect private Journal content.
- Ensure demo isolation.
- Test unauthorized access attempts.

Do not disable security controls to make the demonstration work.

Review destructive operations, authentication changes and deployment targets before execution.

## Mobile performance

- Virtualize long lists and galleries.
- Lazy-load media.
- Generate appropriately sized thumbnails.
- Cache images.
- Avoid excessive memory consumption.
- Avoid unnecessary re-renders.
- Avoid blocking the JavaScript thread.
- Release audio and video resources when no longer needed.
- Keep application startup lightweight.
- Handle low-memory Android devices.

Test release or preview builds on representative low-end and mid-range Android hardware where accessible.

Record actual performance results.

Do not claim universal device compatibility without supporting tests.

## Accessibility

- Accessible labels.
- Appropriate contrast.
- System font scaling.
- Minimum practical touch-target sizes.
- Screen-reader navigation.
- Accessible gallery reading order.
- Reduced-motion support.
- Visible focus and selected states.
- Alternatives to colour-only communication.

---

# 19. PRODUCTION-READINESS REQUIREMENTS

Distinguish between:

1. Showcase-ready.
2. Internal beta-ready.
3. Public production-ready.

A successful showcase build does not automatically qualify as a production release.

Before claiming public production readiness, verify:

- Authentication and session recovery.
- Authorization and data ownership.
- Account deletion.
- User data export.
- Privacy controls.
- Secure media access.
- Notification permissions.
- Camera and microphone permissions.
- Offline data recovery.
- Database backup and recovery strategy.
- Migration safety.
- Crash and error handling.
- Dependency security.
- Release signing.
- Environment configuration.
- Operational monitoring.
- Store and privacy documentation where applicable.

If any requirement cannot be verified, report it as BLOCKED or FAIL and explain the corrective action.

Do not publish the app publicly without explicit authorization.

---

# 20. IMPLEMENTATION WORK PACKAGES

Execute incrementally using independently testable vertical slices.

| Package | Scope |
|---|---|
| WP01 | Repository, infrastructure and existing APK audit |
| WP02 | Shared design tokens and component system |
| WP03 | Journal gallery and memory detail |
| WP04 | Home and Calendar refinement |
| WP05 | Discover and experience details |
| WP06 | Zenith Canvas |
| WP07 | Journey and chapter architecture |
| WP08 | Cross-tab lifecycle and data integration |
| WP09 | AURA integration and contextual behaviour |
| WP10 | Golden Demo Dataset and Showcase Mode |
| WP11 | Motion, accessibility and performance |
| WP12 | Security and data-integrity verification |
| WP13 | Automated testing and regression testing |
| WP14 | Native build and visual validation |
| WP15 | Documentation and engineering handover |

After each package:

1. Implement the necessary changes.
2. Run relevant tests.
3. Review affected screens.
4. Fix regressions.
5. Record evidence.
6. Update the requirement traceability matrix.
7. Commit the changes with a meaningful message.

Do not produce a large unverified redesign in one commit.

Prioritize a complete end-to-end experience lifecycle before expanding secondary features.

If time or infrastructure is limited, prioritize reliable functionality and the primary product demonstration over implementing every optional feature.

---

# 21. MANDATORY END-TO-END ACCEPTANCE SCENARIOS

Validate at least the following scenarios.

## Scenario A — Discover to memory

- Discover a SideQuest.
- Review details.
- Receive a feasible AURA explanation.
- Approve a plan.
- Verify its appearance in Calendar.
- Complete the experience.
- Capture a memory.
- Verify its appearance in Journal.
- Link it to a Journey.
- Confirm consistent data across screens.

## Scenario B — Rich-media Journal

- Create a multi-image memory.
- Add optional writing.
- Save.
- Reopen.
- Edit.
- Favourite.
- Add to multiple collections.
- Verify no duplicate underlying memory records.

## Scenario C — Quick capture

- Open Create.
- Write a short thought.
- Save without a photograph or title.
- Verify it appears correctly in the editorial gallery.

## Scenario D — Audio and video

- Record or attach supported media.
- Preview.
- Save.
- Reopen.
- Verify playback.
- Verify resources are released after leaving the screen.

## Scenario E — Scheduling conflicts

- Attempt to plan an overlapping experience.
- Verify conflict detection.
- Present feasible alternatives.
- Preserve existing confirmed commitments.

## Scenario F — AURA permission boundaries

- Receive a recommendation.
- Dismiss it.
- Verify dismissal behaviour.
- Confirm that no action occurs without approval.
- Test malformed model output and inference failures.

## Scenario G — Offline operation

- Disable connectivity.
- Open essential cached records.
- Create a draft.
- Restore connectivity.
- Verify safe synchronization and recovery.

## Scenario H — Demo isolation

- Seed showcase records.
- Reset the showcase.
- Verify deterministic restoration.
- Verify real user records remain untouched.

## Scenario I — Themes and accessibility

- Switch between light and dark mode.
- Increase system text size.
- Enable reduced motion.
- Verify navigation and critical controls remain usable.

## Scenario J — Privacy and authorization

- Attempt to access another user's private memory through unauthorized requests.
- Verify database and storage restrictions prevent access.

All critical workflows must be tested against real application behaviour rather than inferred from source-code inspection.

---

# 22. VISUAL ACCEPTANCE REQUIREMENTS

Provide actual screenshots from a running Android build for:

- Home.
- Calendar.
- Discover.
- Experience detail.
- Create action sheet.
- Zenith Canvas.
- Journey overview.
- Journey detail.
- Journal gallery.
- Journal chronological view.
- Memory detail.
- Collections.
- Favourites.
- AURA contextual interactions.

Include both light and dark themes.

Review screenshots against the approved design references.

Evaluate:

- Layout fidelity.
- Visual hierarchy.
- Typography.
- Photography.
- Colour balance.
- Component consistency.
- Screen density.
- Alignment.
- Navigation continuity.
- Accessibility.
- Professional appearance.

Reject and refine screens that still resemble generic AI-generated dashboard templates.

Do not substitute design mockups, generated screenshots or web previews for actual native application evidence.

If emulator or device access is unavailable, explicitly identify native visual validation as BLOCKED.

---

# 23. JUDGE-FACING PRODUCT DEMONSTRATION

Prepare a three-to-five-minute presentation scenario.

The demonstration should follow a coherent fictional user's life.

Suggested narrative:

A college student opens Zenith and sees their academic responsibilities.

AURA identifies a meaningful free-time opportunity.

The student discovers a creative experience, approves a feasible plan, and integrates it into the schedule.

After completing the experience, the student captures photographs and a personal reflection using Zenith Canvas.

The memory appears in Journal and becomes a chapter in a personal Journey.

AURA can incorporate relevant approved feedback into future recommendations.

The presentation should clearly communicate:

- The problem Zenith solves.
- How the product lifecycle works.
- How the intelligence is context-aware.
- How the interfaces are connected.
- Why the experience matters emotionally.
- What engineering mechanisms make it reliable.

Provide a reliable offline-friendly fallback for the demonstration.

Clearly disclose which data and scenarios are synthetic.

---

# 24. REQUIRED DELIVERABLES

Produce:

1. Complete updated mobile application source code.
2. Shared design system and reusable components.
3. Refined primary and secondary screens.
4. Functional cross-tab integration.
5. Updated database migrations where necessary.
6. AURA integration and validation.
7. Golden Demo Dataset.
8. Media assets and licensing manifest.
9. Seed and reset scripts.
10. Showcase Mode.
11. Automated tests.
12. Requirement traceability matrix.
13. Security review.
14. Performance evaluation.
15. Native screenshots.
16. Android preview APK where signing and build access permit.
17. Build installation instructions or verified build link.
18. Judge-facing demonstration script.
19. Updated repository documentation.
20. Known limitations and outstanding work.

Suggested documentation structure:

```text
docs/
├── product/
│   ├── product-specification.md
│   └── experience-lifecycle.md
├── design/
│   ├── design-system.md
│   ├── reference-library.md
│   ├── screen-specifications.md
│   └── visual-review.md
├── architecture/
│   ├── mobile-architecture.md
│   ├── data-model.md
│   └── aura-architecture.md
├── showcase/
│   ├── dataset-specification.md
│   ├── asset-manifest.md
│   └── demonstration-script.md
├── testing/
│   ├── requirement-traceability.md
│   ├── acceptance-tests.md
│   ├── regression-results.md
│   ├── security-review.md
│   └── performance-results.md
└── releases/
    ├── build-information.md
    └── release-readiness.md
```

Adapt these paths to the existing documentation conventions instead of creating redundant documents.

---

# 25. GITHUB AND RELEASE WORKFLOW

Use the existing repository as the single source of engineering truth.

- Create a dedicated implementation branch.
- Preserve the baseline.
- Commit independently testable changes.
- Maintain meaningful commit messages.
- Update CHANGELOG.
- Document database migrations.
- Run available CI checks.
- Create a pull request with implementation evidence.

Do not force-push, overwrite unrelated work or expose credentials.

Do not merge changes into the protected production branch without appropriate authorization.

Use existing Expo and EAS configurations after verification.

If signing credentials, build permissions or external services block execution, complete the remaining work and report the exact blocker.

Do not claim a successful APK build until the build has actually completed and the resulting artifact has been verified.

---

# 26. FINAL ENGINEERING REPORT

At the end of implementation, provide:

| Requirement | Status | Evidence | Remaining issue |
|---|---|---|---|

Use only:

- PASS
- FAIL
- BLOCKED

For implementation progress, separately identify completed, partial and unimplemented features.

Provide:

- Actual build status.
- Actual executed test results.
- Actual screenshots.
- Relevant commit references.
- Known defects.
- Unverified assumptions.
- Security limitations.
- Performance limitations.
- Release-readiness classification.
- Recommended next actions.

Do not invent test results, benchmark scores, successful deployments or working features.

---

# 27. NON-NEGOTIABLE EXECUTION RULES

Do not stop after producing a design proposal.

Do not provide only sample components.

Do not implement disconnected visual mockups.

Do not create buttons without working interactions.

Do not introduce fake backend success responses.

Do not use hardcoded content as a substitute for the actual data architecture.

Do not replace working features merely to simplify implementation.

Do not sacrifice data integrity for visual appearance.

Do not disable security policies.

Do not claim completion without execution evidence.

Do not unnecessarily expand the project scope.

Resolve minor engineering ambiguities using documented, reversible decisions.

Request clarification only when an essential permission, irreversible operation or genuinely conflicting product requirement prevents safe progress.

Otherwise, proceed with implementation.

---

# FINAL PRODUCT ACCEPTANCE STANDARD

Zenith must feel like a single coherent, colourful, sophisticated and emotionally engaging personal lifestyle product.

Home should feel alive.

Discover should create curiosity.

Create should feel effortless.

Journey should feel aspirational.

Journal should feel intimate.

AURA should feel intelligent without becoming intrusive.

Every interface should be visually connected.

Every meaningful action should be functionally connected.

Every critical claim should be supported by actual evidence.

The resulting product must demonstrate the complete experience lifecycle:

**Discover → Commit → Do → Document → Reflect**

The final application must not feel like a collection of AI-generated screens.

It must feel like Zenith.

Begin with the existing application audit, establish the implementation baseline, and proceed through the work packages using verified, incremental engineering.
