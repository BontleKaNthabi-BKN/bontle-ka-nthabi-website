# BKN Beauty Academy — Website Update (2027 content refresh)

**Date:** 2026-12-02
**Status:** Awaiting approval
**Source of truth:** `WEBSITE UPDATE BONTLE KA NTHABI.pdf` + supplied image folders/portraits

## Intent & why

Bontle Ka Nthabi Beauty Academy supplied a PDF of 2027 updates plus photo
folders and three portraits. The site must be refreshed so visitors (prospective
students in Rustenburg and beyond) land on the CEO's face and story, can browse
real courses with real 2027 prices, see categorised galleries of actual student
work, and apply with their course pre-selected. The current site has placeholder
copy, duplicated Services/Courses pages, generic stock-style gallery tiles, and
no staff/CEO presence.

## Goals

- Menu **Services → Courses**; Courses becomes the canonical programmes page.
- A real course model: **short courses** (standalone) and **full courses**
  (bundles where the applicant chooses short courses as modules).
- Course list → course detail → **Apply** with the course pre-selected; full
  courses open a module picker on the application page.
- **Gallery** reorganised into the six supplied categories, each a slideshow.
- **Home** leads with the CEO photo + story, shows the team, the three supplied
  portraits, and graduate names; hero kept.
- All PDF content items applied (prices, phone, staff quals/contacts, nail art,
  workshops, 2025 graduates, remove "aesthetics/esthetics" wording).

## Non-goals

- No backend/email-schema changes, no new payment/enrolment system, no CMS.
  Course data lives in a committed TS file, edited by a developer.
- No auth, no database. Application still emails via the existing pipeline.
- Not redesigning the visual theme (keep green/gold brand, Tailwind, dark mode).

## Anti-goals (would make this a failure)

- Inventing fake prices, fake staff, or fake accreditation claims.
- Breaking the existing application/enquiry/contact email flow.
- Full courses with *fixed* hidden module lists (the applicant must choose).

## Constraints

- Nuxt 4 + Vue 3 `<script setup>` + Tailwind, static-friendly, dependency-light.
- Backend `courseSelection` is a free-form string validated only as non-empty,
  so bundle + chosen modules are encoded into that string — no API change.
- Server age check requires applicant **18–100**; the client form currently says
  16. Align both to 18 (note: this is a pre-existing mismatch we fix in passing).

## Approaches considered

**A. Central data module + custom components (chosen).** One
`app/data/courses.ts` as the single source for prices/courses; pages render from
it. A small custom `<CourseSlideshow>` for galleries and a URL-param
pre-selection for Apply. No new dependencies. Trade-off: we hand-build the
carousel (auto-advance, arrows, dots) instead of getting gestures for free.

**B. Add Swiper (or similar) for galleries.** Nicer touch gestures out of the
box. Rejected: a new runtime dependency on an otherwise lean static site, for a
simple auto-advancing slideshow we can write in ~80 lines.

**C. Hardcode courses in each page (status quo style).** Fastest to type.
Rejected: prices/courses are repeated across home, courses, detail, and the
application picker — exactly the duplication the current site suffers from.

Chosen: **A**. Slideshow is custom; `/services` is removed (redirect to
`/courses`); both are my calls, unobjected.

## The design

### 1. Course data — `app/data/courses.ts`
- `shortCourses`: id, name, slug, price (R), registrationFee (R500), icon,
  blurb, category image for detail hero. Six: Makeup R4,000; Nail Technology
  R5,000; Eyelashes R2,500; Waxing R2,500; Facial R2,500; Massage R2,500.
  (Nail Technology detail copy mentions **nail art designs**.)
- `fullCourses`: id, name, slug, price, durationMonths, moduleCount, blurb,
  `includes` (starter kit, uniform, free registration), and `moduleMode`:
  `choose` (3-month→3, 6-month→4) or `all` (11-month Full→all six).
  Three: R12,000 / 3 months / 3 modules; R15,000 / 6 months / 4 modules;
  R24,000 / 11 months / Full.
- Helper getters by slug for detail pages and the application picker.

### 2. Courses page — `app/pages/courses.vue` (rewritten)
- Two sections: **Full Courses** (the three bundles, with price/duration/modules
  and "Full Course includes…") and **Short Courses** (the six, with price +
  "R500 registration + uniform"). Each card → `View details`.
- Keep an accreditation + CTA band. Remove "esthetics/aesthetics" wording.

### 3. Course detail — `app/pages/courses/[slug].vue` (new, dynamic)
- Hero image + name + price + duration/modules + description.
- Short course: **Apply / Enrol** → `/application?course=<slug>`.
- Full course: lists what a module is + the six choosable short courses (or
  "all six included" for the Full course) → **Apply / Enrol** →
  `/application?bundle=<slug>`.
- Unknown slug → 404 via `createError`.

### 4. Application — `app/pages/application.vue` + `StudentApplicationForm.vue`
- Form reads `route.query`:
  - `?course=<shortSlug>` → course dropdown pre-selected and locked to that
    short course (with a "change" affordance).
  - `?bundle=<fullSlug>` → shows a **module picker**: checkboxes of the six short
    courses, must select exactly `moduleCount` (or pre-checked all + disabled for
    the Full course). A live "X of N selected" counter; submit blocked until the
    count matches.
- On submit, `courseSelection` is composed into one human-readable string, e.g.
  `"6-Month Course (4 modules): Makeup, Nail Technology, Facial, Waxing"` or
  `"Short Course: Nail Technology"`. Everything else in the pipeline unchanged.
- Replace the dropdown's stale options (cosmetology/esthetician/…) with the six
  short courses. Align min age to 18. Remove "esthetics" from the About-Our-
  Courses blurb (PDF: "Remove aesthetics from the About Our Course section").

### 5. Gallery — `app/pages/gallery.vue` (rewritten) + `<CourseSlideshow>` (new)
- Six categories from the folders: **Academy Awards, Makeup Artistry, Nail
  Technology, Student Achievements, Student Work Showcase, Workshop Sessions.**
- Each category = a titled `<CourseSlideshow>` (auto-advance, prev/next, dots,
  pauses on hover, keyboard arrows, `loading="lazy"`). Images listed per category
  in a small `app/data/galleryCategories.ts` manifest.
- Keep a **Student Achievements** strip naming 2025 graduates **Kelebogile
  Tsholo — Employed** and **Blessing Tapala — Employed**.

### 6. Home — `app/pages/index.vue` (rewritten, hero kept)
- Hero unchanged.
- New **CEO section** directly under hero: Nthabiseng Seerane portrait +
  condensed story + motto "One More Time, Let's Work!" (full story may also live
  on About).
- **Programmes** preview: cards for the six short courses + a "Full Courses from
  R12,000" callout, linking to `/courses`.
- **Our Team**: Koketso Berries (Makeup Artistry), Shudufhadzo Rothodi (Nail
  Technology), Obakeng Thekisho (Hair Care & Styling) — photo where supplied,
  role, short qualification line, and contact. (Only CEO + Koketso + Shudufhadzo
  have photos; Obakeng gets an initials placeholder.)
- **Gallery preview** → `/gallery`. **Graduate highlight** (2025 names). CTA band.

### 7. Cross-site content
- **Footer + Contact + Location:** add phone **064 058 6323** alongside the
  existing 063 842 9997; keep email/address.
- **About:** add the CEO story + staff/faculty with qualifications; remove
  "esthetics/aesthetics" wording; keep mission/values.
- **Nav (`Navigation.vue`):** "Services" label+link → "Courses" (`/courses`),
  desktop + mobile.
- **`/services` redirect:** `app/pages/services.vue` → `definePageMeta`/redirect
  (or a route rule) to `/courses` so old links don't 404.
- **Images:** copy folder photos + three portraits into
  `public/images/gallery/<category>/…` and `public/images/team/…`; reference via
  the manifests. Keep filenames simple/kebab-cased.

### 8. SEO
- Update each rewritten page's `setCustomSeoMeta` (titles/descriptions/og) to the
  new course/CEO content; drop "esthetics".

## Left to the builder

- Exact slideshow timing (default 5s), transition style (fade vs slide), and dot
  styling — builder's call within the brand.
- Which specific gallery image represents each short-course detail hero.
- Obakeng's placeholder treatment and the exact qualification one-liners (kept
  factual/minimal; PDF gives roles, not detailed quals — state role + field).
- Copy tone for condensed CEO story on home vs full story on About.

## Verification

- `pnpm build` (or dev) succeeds; no TS errors.
- Manual: nav shows Courses; `/services` redirects; each course detail → Apply
  pre-selects correctly (short = locked course; full = module picker enforcing
  count); gallery shows six category slideshows cycling; home shows CEO + team;
  phone + graduate names present; no "esthetics/aesthetics" remains.
