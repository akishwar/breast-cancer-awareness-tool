

# NyayaSahayak -- Major Enhancement Plan

This plan covers four areas: full UI translation system, PDF upload fixes, a legal watermark background, and professional polish.

---

## 1. Full UI Language Synchronization
npm install @swc/core --save-devnpm install @swc/core --save-devnpm install @swc/core --save-dev
**Approach**: Create a centralized translation dictionary (`src/lib/translations.ts`) mapping every UI string across all 8 language codes. A React context (`LanguageContext`) will provide the current language and a `t(key)` helper function to all components.

**What gets translated**:
- Header: title, tagline
- Buttons: "Upload PDF", "Analyze Case", voice button tooltip
- Textarea placeholder
- Section headings in results (Case Summary, Case Type, etc.)
- Risk level labels, Confidence label
- Disclaimer text
- Error/toast messages
- Footer text
- Export button label

**Files to create**:
- `src/lib/translations.ts` -- JSON dictionary with keys for every UI string, values per language code
- `src/contexts/LanguageContext.tsx` -- React context providing `language`, `setLanguage`, and `t(key)` function

**Files to modify**:
- `src/App.tsx` -- Wrap app with `LanguageProvider`
- `src/pages/Index.tsx` -- Replace all hardcoded strings with `t("key")` calls; move language state into context
- `src/components/AnalysisResults.tsx` -- Use `t()` for section titles, labels, disclaimer, export button
- `src/components/PdfUploader.tsx` -- Use `t()` for button text and error messages
- `src/components/VoiceButton.tsx` -- Use `t()` for browser-not-supported alert
- `src/components/LanguageSelector.tsx` -- Consume context instead of props

**Behavior**: Changing the dropdown instantly re-renders all text. No page reload. Default is English.

---

## 2. Fix PDF Upload and Analysis

**Current state**: PDF.js extraction code exists and looks functional. Enhancements needed:

**Changes to `src/components/PdfUploader.tsx`**:
- Add 5MB file size validation before processing
- Improve error messages (file too large, invalid format, extraction failure)
- Use translated strings via `t()`
- Ensure extracted text flows into the textarea and can be analyzed

**Changes to `src/pages/Index.tsx`**:
- After PDF extraction, optionally auto-trigger analysis (or keep current flow: extract then user clicks Analyze)
- Ensure loading states are clear during extraction vs. analysis

The core PDF.js extraction logic is already correct (iterates all pages, merges text). The main fix is adding validation and better error handling.

---

## 3. Replace Background with Legal Watermark

**Approach**: Use a pure CSS/SVG watermark -- an SVG scale-of-justice icon rendered as a fixed background element with very low opacity.

**Implementation**:
- Create an SVG scale-of-justice as an inline background in `src/index.css` using a `::before` pseudo-element on `body` or a dedicated watermark div
- Styling: `opacity: 0.04`, `filter: blur(1px)`, `position: fixed`, `pointer-events: none`, centered, large size (~60-70vmin)
- Gold-tinted to match the theme
- Responsive by using viewport units
- No external images needed

**File to modify**: `src/index.css` -- add watermark styles; `src/pages/Index.tsx` -- add watermark container div if needed (CSS-only approach preferred)

---

## 4. Professional Polish

**Changes to `src/index.css`**:
- Reduce `gold-border-glow` box-shadow intensity (from 15px spread to ~8px)
- Reduce `mic-pulse` animation intensity
- Tighten spacing variables
- Ensure text contrast ratios are strong (already good with current gold-on-navy scheme)

**Changes to `src/pages/Index.tsx`**:
- Reduce vertical spacing (`space-y-10` to `space-y-8`, padding adjustments)
- Tighten header padding
- Make the layout feel like a compact legal dashboard

**Changes to `src/components/AnalysisResults.tsx`**:
- Reduce spacing between result sections
- Tighten card padding for a denser, more professional feel

---

## Technical Summary

| Area | Files Created | Files Modified |
|------|--------------|----------------|
| Translations | `src/lib/translations.ts`, `src/contexts/LanguageContext.tsx` | `src/App.tsx`, `src/pages/Index.tsx`, all components |
| PDF Fix | -- | `src/components/PdfUploader.tsx`, `src/pages/Index.tsx` |
| Watermark | -- | `src/index.css`, possibly `src/pages/Index.tsx` |
| Polish | -- | `src/index.css`, `src/pages/Index.tsx`, `src/components/AnalysisResults.tsx` |

No new dependencies required. No database changes needed.
