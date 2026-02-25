# Internationalization (i18n) Guidelines

## Single translation system

- **All UI strings** must use the central dictionary and **never** be hardcoded in components or pages.
- **Dictionary:** `lib/i18n/bilingual.ts` — use dot-path keys with `getT("section.key")` or `t("section.key")` from `useLanguage()`.
- **Form labels/validations:** Prefer keys in `bilingual.ts` (e.g. `common.*`, `validation.*`, `pages.*`). The file `lib/i18n/forms.ts` exists for form-specific entries; for new copy use `bilingual.ts` and `getT()` / `t()` so the app has one source of truth.

## Rules

1. **Do not hardcode UI text** in JSX or in config arrays. Use translation keys and `t(key)` (or `BilingualText` with `getT(key)` where you need both languages).
2. **Sidebar and nav:** Always use `titleKey` (e.g. `sidebar.manageStudents`) and render with `t(titleKey)`.
3. **Language and direction:** Stored in `localStorage` under `app-lang`. When locale is `ar`, `html` has `dir="rtl"` and `lang="ar"`; when `en`, `dir="ltr"` and `lang="en"`. Set via `LanguageContext` (`setLocale`) and applied on load via the script in the root layout.
4. **Do not translate user-entered data** (names, notes, titles from the database). Only translate labels, messages, placeholders, and button/link text.

## Usage

- In client components: `const { t, locale, setLocale, direction, lang } = useLanguage();` then `t("common.save")`, etc.
- For static/both languages: `getT("common.save")` returns `{ en, ar }`; use with `<BilingualText {...getT("common.save")} />` if needed.
- Key style: `nav.dashboard`, `common.save`, `dashboard.viewAll`, `empty.noData`, `validation.required`, `sidebar.students`, etc.

## RTL

- Use logical CSS where possible: `text-start`, `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`.
- Global RTL overrides live in `app/globals.css` under `[dir="rtl"]` for layout/sidebar/topbar.
