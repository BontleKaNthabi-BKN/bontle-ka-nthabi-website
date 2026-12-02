# BKN Beauty Academy Website Update Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the 2027 content refresh — Courses model (short + full/bundle), categorised gallery slideshows, CEO/team home page, and PDF content items — to the Nuxt site.

**Architecture:** One committed `app/data/` module is the single source for courses and gallery categories; pages render from it. A pure helper module composes the application's `courseSelection` string and validates module picks (unit-tested with Vitest). Gallery uses a custom `<CourseSlideshow>` component. Apply pre-selection is carried in URL query params. No backend/email-schema changes.

**Tech Stack:** Nuxt 4, Vue 3 `<script setup>`, Tailwind, @nuxtjs/color-mode. Vitest added (dev) for the data/logic module only.

**Spec:** `docs/superpowers/specs/2026-12-02-bkn-website-update-design.md`

## Global Constraints

- Nuxt 4 + Vue 3 `<script setup>` + Tailwind; keep green/gold brand + dark mode; no new runtime dependencies.
- Backend untouched: the composed `courseSelection` is a human-readable string sent through the existing pipeline.
- Applicant age requirement is **18–100** (align client form to the server's existing 18).
- No invented prices/accreditation/personal credentials. Prices verbatim from PDF: short — Makeup R4,000; Nail Technology R5,000; Eyelashes R2,500; Waxing R2,500; Facial R2,500; Massage R2,500 (R500 registration + uniform). Full — R12,000 / 3 months / 3 modules; R15,000 / 6 months / 4 modules; R24,000 / 11 months / Full (starter kit, uniform, free registration).
- Remove all "aesthetics/esthetics/esthetician" wording from copy.
- Add phone **064 058 6323** (`tel:+27640586323`) alongside existing 063 842 9997.

## Review Focus

- **Full-course picker with wrong module count** → submit stays blocked until exactly `moduleCount` chosen. Pinned by `isValidModuleSelection` tests (Task 2) + Task 6 submit guard.
- **Unknown `/courses/<slug>`** → real 404, not a blank page. Pinned in Task 5 (`createError` 404).
- **`/application` opened with no query** → manual short-course selection still works. Pinned in Task 6 (default path).
- **Old `/services` bookmarks** → redirect to `/courses`, not 404. Pinned in Task 3 (routeRule).
- **Gallery image path drift** → manifest entries must match copied/renamed files; every `<img>` has alt + `loading="lazy"`. Pinned in Task 1 (deterministic rename) + Task 7.

---

### Task 1: Import images and write the gallery manifest

**Files:**
- Create (copy): `public/images/gallery/<category-slug>/<category-slug>-NN.jpg` for the six categories
- Create (copy): `public/images/team/{nthabiseng-seerane-ceo.jpg, koketso-berries-makeup.jpg, shudufhadzo-rothodi-nail.png}`
- Create: `app/data/galleryCategories.ts`
- Test: none (asset task; verified by file listing)

**Interfaces:**
- Produces: `galleryCategories: GalleryCategory[]` where `GalleryCategory = { slug: string; title: string; description: string; images: string[] }` (image paths are absolute public URLs like `/images/gallery/makeup-artistry/makeup-artistry-01.jpg`).

Source base: `C:/Users/MECCADO PC/Downloads/BontlekaNthabibeautyAcademy`. Folder → slug / count:
`ACADEMY AWARDS`→`academy-awards`/2; `MAKEUP ARTISTRY`→`makeup-artistry`/12; `NAIL TECHNOLOGY`→`nail-technology`/9; `STUDENT ACHIEVEMENTS`→`student-achievements`/1; `STUDENT WORK SHOWCASE`→`student-work-showcase`/12; `WORKSHOP SESSIONS`→`workshop-sessions`/9.

- [ ] **Step 1: Copy + rename** each source folder's images into its target folder, renamed sequentially `<slug>-01.jpg`, `<slug>-02.jpg`, … (preserve `.png` only for the Shudufhadzo portrait). Copy the three root portraits into `public/images/team/`.
- [ ] **Step 2: Verify** every target folder exists with the expected count: `find public/images/gallery public/images/team -type f | sort`. Expected: 45 gallery files + 3 team files.
- [ ] **Step 3: Write `app/data/galleryCategories.ts`** exporting `GalleryCategory` + `galleryCategories` with the six entries. Titles are the human category names (e.g. "Makeup Artistry"); `images` arrays are generated from slug+count. Descriptions one line each (e.g. Nail Technology → "Nail art designs and nail technology work by our students").
- [ ] **Step 4: Commit** `git add public/images app/data/galleryCategories.ts && git commit -m "feat: import category gallery images and team portraits with manifest"`

---

### Task 2: Course data + logic module (TDD)

**Files:**
- Create: `app/data/courses.ts`
- Create: `app/data/courses.test.ts`
- Modify: `package.json` (add `vitest` dev dep + `"test": "vitest run"` script), `vitest.config.ts` (create)
- Test: `app/data/courses.test.ts`

**Interfaces:**
- Produces:
  - `interface ShortCourse { id: string; slug: string; name: string; price: number; registrationFee: number; icon: string; blurb: string; image: string }`
  - `interface FullCourse { id: string; slug: string; name: string; price: number; durationMonths: number; moduleCount: number; moduleMode: 'choose' | 'all'; blurb: string; includes: string[]; image: string }`
  - `shortCourses: ShortCourse[]` (6, slugs: `makeup, nail-technology, eyelashes, waxing, facial, massage`)
  - `fullCourses: FullCourse[]` (3, slugs: `3-month, 6-month, full-course`; moduleCount 3/4/6; moduleMode choose/choose/all)
  - `getShortCourseBySlug(slug: string): ShortCourse | undefined`
  - `getFullCourseBySlug(slug: string): FullCourse | undefined`
  - `isValidModuleSelection(course: FullCourse, moduleSlugs: string[]): boolean`
  - `composeCourseSelection(input: { kind: 'short'; course: ShortCourse } | { kind: 'full'; course: FullCourse; modules: ShortCourse[] }): string`

- [ ] **Step 1: Add Vitest.** Add `vitest` to devDependencies and `"test": "vitest run"` to scripts; create `vitest.config.ts` (environment `node`). Run `pnpm install`.
- [ ] **Step 2: Write failing tests** in `app/data/courses.test.ts`:
  - `shortCourses has 6 entries and makeup price is 4000`
  - `fullCourses full-course has moduleMode 'all' and moduleCount 6`
  - `getShortCourseBySlug('nail-technology') returns the nail course; getShortCourseBySlug('nope') is undefined`
  - `isValidModuleSelection(sixMonth, 4 slugs) === true; (sixMonth, 3 slugs) === false` (choose mode = exact count)
  - `isValidModuleSelection(fullCourse, all 6 slugs) === true; (fullCourse, 5 slugs) === false` (all mode)
  - `composeCourseSelection({kind:'short', course: makeup}) === 'Short Course: Makeup'`
  - `composeCourseSelection({kind:'full', course: sixMonth, modules:[makeup, nail, facial, waxing]}) === '6-Month Course (6 months, 4 modules): Makeup, Nail Technology, Facial, Waxing'`
- [ ] **Step 3: Run tests, verify they fail** — `pnpm test`. Expected: FAIL (module/exports missing).
- [ ] **Step 4: Implement `app/data/courses.ts`.** Data arrays with the verbatim prices/durations above; `getXBySlug` via `Array.find`; `isValidModuleSelection` = `course.moduleMode === 'all' ? slugs.length === shortCourses.length : slugs.length === course.moduleCount`; `composeCourseSelection` per the strings asserted (full format: `` `${course.name} (${course.durationMonths} months, ${course.moduleCount} modules): ${modules.map(m=>m.name).join(', ')}` ``).
- [ ] **Step 5: Run tests, verify pass** — `pnpm test`. Expected: PASS.
- [ ] **Step 6: Commit** `git add app/data/courses.ts app/data/courses.test.ts package.json pnpm-lock.yaml vitest.config.ts && git commit -m "feat: add course data model and selection helpers with tests"`

---

### Task 3: Navigation relabel + /services redirect

**Files:**
- Modify: `app/components/ui/Navigation.vue` (desktop + mobile "Services"→"Courses", `to="/courses"`)
- Modify: `nuxt.config.ts` (add `routeRules: { '/services': { redirect: '/courses' } }`)
- Delete: `app/pages/services.vue`

- [ ] **Step 1:** Relabel both nav instances to "Courses" pointing at `/courses`.
- [ ] **Step 2:** Add the `/services`→`/courses` routeRule; delete `app/pages/services.vue`.
- [ ] **Step 3: Verify** `pnpm build` succeeds; grep shows no remaining `/services` link and no `services.vue`.
- [ ] **Step 4: Commit** `git commit -am "feat: rename Services nav to Courses and redirect /services"`

---

### Task 4: Courses page rewrite

**Files:**
- Modify: `app/pages/courses.vue` (render from `app/data/courses.ts`)

**Interfaces:**
- Consumes: `shortCourses`, `fullCourses` (Task 2).

- [ ] **Step 1:** Rewrite with two sections — **Full Courses** (3 bundle cards: price, duration, "X modules", `includes` list, link `View details` → `/courses/<slug>`) and **Short Courses** (6 cards: price, "R500 registration + uniform", link → `/courses/<slug>`). Keep an accreditation band + CTA band. No "esthetics" wording. Update `setCustomSeoMeta`.
- [ ] **Step 2: Verify** `pnpm build` succeeds; manual: both sections list all 9 courses with correct prices.
- [ ] **Step 3: Commit** `git commit -am "feat: rewrite Courses page from course data"`

---

### Task 5: Course detail dynamic page

**Files:**
- Create: `app/pages/courses/[slug].vue`
- Test: manual

**Interfaces:**
- Consumes: `getShortCourseBySlug`, `getFullCourseBySlug` (Task 2).

- [ ] **Step 1: Implement** `[slug].vue`: resolve `route.params.slug` against short then full courses. If neither → `throw createError({ statusCode: 404, statusMessage: 'Course not found' })`. Render hero image + name + price + duration/modules + blurb. Short course → **Apply / Enrol** button → `/application?course=<slug>`. Full course → explain "a module is one short course", list the six short courses (all-six "included" for `full-course`, otherwise "choose any N") → **Apply / Enrol** → `/application?bundle=<slug>`. Set per-course SEO meta.
- [ ] **Step 2: Verify** `pnpm build`; manual: `/courses/makeup` shows short detail; `/courses/6-month` shows bundle detail; `/courses/zzz` renders the 404.
- [ ] **Step 3: Commit** `git commit -am "feat: add course detail page with apply/enrol routing"`

---

### Task 6: Application pre-selection + module picker

**Files:**
- Modify: `app/components/forms/StudentApplicationForm.vue`
- Modify: `app/pages/application.vue` (remove "esthetics" from About-Our-Courses blurb)

**Interfaces:**
- Consumes: `shortCourses`, `fullCourses`, `getShortCourseBySlug`, `getFullCourseBySlug`, `isValidModuleSelection`, `composeCourseSelection` (Task 2).

- [ ] **Step 1:** Replace the stale `<select>` options with the six short courses (value = slug). Read `useRoute().query` on setup: `course` → preselect+lock that short course (show a "Change" toggle to unlock); `bundle` → set bundle mode.
- [ ] **Step 2:** In bundle mode, render a module picker: a checkbox per short course, a live "`{selected}` of `{moduleCount}` selected" counter; for `full-course` (all mode) pre-check all six and disable. Add `selectedModules: string[]` to form state.
- [ ] **Step 3:** Gate submission: in short mode require a chosen course; in bundle mode require `isValidModuleSelection(course, selectedModules)`. On submit, set the payload `courseSelection` via `composeCourseSelection(...)` instead of the raw dropdown value; rest of the submit flow unchanged.
- [ ] **Step 4:** Align min age to **18** (update the `validateDateOfBirth` threshold and message and `isFormValid`). Remove "esthetics" sentence from `application.vue`.
- [ ] **Step 5: Verify** `pnpm build`; manual: `/application?course=makeup` locks Makeup; `/application?bundle=6-month` requires exactly 4; `/application?bundle=full-course` shows all six pre-checked/disabled; `/application` with no query still lets you pick a short course and submit.
- [ ] **Step 6: Commit** `git commit -am "feat: course pre-selection and bundle module picker on application"`

---

### Task 7: Gallery rewrite + CourseSlideshow component

**Files:**
- Create: `app/components/ui/CourseSlideshow.vue`
- Modify: `app/pages/gallery.vue`

**Interfaces:**
- Consumes: `galleryCategories` (Task 1).
- Produces: `<CourseSlideshow :images="string[]" :title="string" />`.

- [ ] **Step 1: Implement `CourseSlideshow.vue`:** props `images: string[]`, `title?: string`, `interval?: number` (default 5000). Auto-advance via `setInterval` (cleared on unmount), prev/next buttons, dot indicators, pause on hover, left/right arrow keys when focused. Each slide `<img>` has `alt` (title + index) and `loading="lazy"`. Guard empty arrays.
- [ ] **Step 2: Rewrite `gallery.vue`:** header kept; render one titled `<CourseSlideshow>` per `galleryCategories` entry with its description. Below, a **Student Achievements** strip naming **Kelebogile Tsholo — Employed** and **Blessing Tapala — Employed** (2025 graduates). Keep CTA band. Update SEO meta.
- [ ] **Step 3: Verify** `pnpm build`; manual: six slideshows cycle, arrows/dots work, graduate names present.
- [ ] **Step 4: Commit** `git commit -am "feat: categorised gallery slideshows and 2025 graduate names"`

---

### Task 8: Home page rewrite

**Files:**
- Modify: `app/pages/index.vue`

**Interfaces:**
- Consumes: `shortCourses`, `fullCourses` (Task 2); team portraits (Task 1).

- [ ] **Step 1: Rewrite** keeping the existing hero. Add, in order: **CEO section** (Nthabiseng Seerane portrait + condensed story + motto "One More Time, Let's Work!"); **Programmes** preview (six short-course cards from data + a "Full Courses from R12,000" callout → `/courses`); **Our Team** (Koketso Berries — Makeup Artistry; Shudufhadzo Rothodi — Nail Technology; Obakeng Thekisho — Hair Care & Styling — photo where supplied, initials placeholder for Obakeng; role + field + academy contact, no invented personal credentials); **Gallery preview** → `/gallery`; **Graduate highlight** (2025 names); CTA band. Update SEO meta (drop esthetics; CEO/course focused).
- [ ] **Step 2: Verify** `pnpm build`; manual: CEO photo + story visible near top; team shows 3 people; programmes link to Courses.
- [ ] **Step 3: Commit** `git commit -am "feat: rebuild home page with CEO, team, and programmes"`

---

### Task 9: Cross-site content (contact details, About, redirects sweep)

**Files:**
- Modify: `app/components/ui/Footer.vue`, `app/pages/contact.vue`, `app/pages/location.vue` (add phone 064 058 6323)
- Modify: `app/pages/about.vue` (CEO story + staff/faculty with roles; remove esthetics wording)

- [ ] **Step 1:** Add `tel:+27640586323` ("064 058 6323") next to the existing number in Footer, Contact, and Location.
- [ ] **Step 2:** On About, add the CEO story section and a Staff & Faculty list (CEO + three staff with roles/fields); remove "esthetics/aesthetics" wording; keep mission/values. Update SEO meta.
- [ ] **Step 3: Verify** repo-wide grep finds no `esthetic`/`aesthetic` in `app/`; both phone numbers present.
- [ ] **Step 4: Commit** `git commit -am "feat: add second phone number and CEO/staff content; remove esthetics wording"`

---

### Task 10: Final verification

- [ ] **Step 1:** `pnpm test` → PASS.
- [ ] **Step 2:** `pnpm build` → succeeds, no TS errors.
- [ ] **Step 3:** Run `pnpm dev` and walk the Review Focus list (redirect, unknown slug 404, no-query apply, bundle count enforcement, slideshows). Fix any failures in their owning task's files and commit.
