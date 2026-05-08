# Post-Implementation Specification & Adaptations (multi-SDK Versioning)

This document outlines the specific adaptations, enhancements, and bug fixes implemented during the final integration of the Multi-SDK Versioning Architecture, highlighting exactly what was done differently from the initial design specification ([implementation.md](file:///Users/imanrahmati/projects/docsite/implementation.md)).

---

## 🛠️ Key Architectural Deviations & Bug Fixes

### 1. Client-Side Version-Extraction Regex Refinement (No Slug Collisions)
*   **Original Plan**: The design assumed a general matching capture for release segments in URLs using wildcard matching `([^/]+)`.
*   **Actual Adaptation**: Discovered a critical routing collision: alphanumeric page slugs (like `/docs/js/get-started/`) were matched as the SDK "version", prepending parent directories onto navigation items and creating broken links (e.g., `/docs/js/get-started/observability/troubleshooting`).
*   **Fix**: Rewrote all matching patterns in [head.astro](file:///Users/imanrahmati/projects/docsite/src/content/custom/head.astro#L12) and [sidebar.astro](file:///Users/imanrahmati/projects/docsite/src/components/sidebar.astro#L130) to target strict semantic version segments (requiring numeric digits, e.g., `(v?\d+[^/]*)`). Page slugs are now fully insulated.

### 2. Sidebar Link Preservation & Duplicate Path Stripping
*   **Original Plan**: Recommended routing redirect fallbacks, but did not detail how client-side sidebar rendering preserves version state.
*   **Actual Adaptation**: When browsing version-locked HTML paths, Starlight renders sidebar links with active version prefixes (e.g., `/docs/js/1.7/...`). The client script in `sidebar.astro` originally stripped only the language code, leaving the version string behind and resulting in nested duplicate routes like `/docs/js/1.7/1.7/...`.
*   **Fix**: Programmed a robust, two-step pattern matcher in [sidebar.astro](file:///Users/imanrahmati/projects/docsite/src/components/sidebar.astro#L144-L150) to detect versioned paths and strip **both** language and version segments cleanly before generating the target URL.

### 3. Starlight Schema Validation Bypass (`stripCustomKeys`)
*   **Original Plan**: Implied inline `versions` properties could be passed straight through Starlight's sidebar config.
*   **Actual Adaptation**: Starlight executes strict Zod schema checks on `sidebar` arrays, triggering a fatal build-time error (`sidebar.11: Unrecognized key(s) in object: 'versions'`) due to our custom keys.
*   **Fix**: Created the `stripCustomKeys` deep-cloning utility inside [astro.config.mjs](file:///Users/imanrahmati/projects/docsite/astro.config.mjs#L12). It strips custom `versions` tags on the fly before handing the configuration to Starlight, fully resolving build validation while keeping metadata intact inside [sidebar.ts](file:///Users/imanrahmati/projects/docsite/src/sidebar.ts) for the versioned pages generator.

### 4. Dynamic Fallback Context for Standard Pages (Latest Branch Views)
*   **Original Plan**: Assumed unversioned paths (e.g. `/docs/js/overview/`) would always render all blocks by returning `render: true` for `context.sdk === 'latest'`.
*   **Actual Adaptation**: Standard language routes (like `/docs/js/overview`) represent the *latest* language branch, so any features marked as `removed` in previous versions should be completely hidden. However, because these pages did not have `locals.buildContext` set, they fell back to `{ sdk: 'latest', version: 'latest' }`, causing all removed blocks to render.
*   **Fix**: Installed a dynamic path-to-context parser fallback inside [Feature.astro](file:///Users/imanrahmati/projects/docsite/src/components/Feature.astro#L10) and [Lang.astro](file:///Users/imanrahmati/projects/docsite/src/components/Lang.astro#L16). Standard language routes now correctly resolve as `{ sdk: 'js', version: 'latest' }`.
*   **SemVer-Aware `latest` Page Gating**: Updated [evaluateVersion](file:///Users/imanrahmati/projects/docsite/src/utils/versioning.ts#L38) to handle `version: 'latest'` logically:
    *   If a block lists `removed`, it returns `render: false` (since the latest release is greater than the removal version).
    *   If a block lists `deprecated`, it displays the warning.
    *   Standard blocks render normally.

### 5. Dynamic Warning Versions
*   **Original Plan**: Banners simply printed the fallback version context string.
*   **Actual Adaptation**: Standard branch views would show: `⚠️ This feature is deprecated in TypeScript vlatest`.
*   **Fix**: Integrated the release manifest [versions.json](file:///Users/imanrahmati/projects/docsite/src/config/versions.json) directly into components. Warning banners now dynamically translate `latest` to the exact integer (e.g., `v1.8` or `v1.4`), delivering a much cleaner UX.

### 6. Removal of Version Badges
*   **Original Plan**: Suggested displaying version badges on standard page views.
*   **Actual Adaptation**: Cleaned out all badge logic and HTML containers from the `<Feature>` component per design refinement and user feedback.

### 7. Gating Left Navigation Groups at Build-Time
*   **Original Plan**: Focused primarily on inline block and Markdown file filtering.
*   **Actual Adaptation**: Added build-time version filtering to Starlight groups. For example, we successfully added the "Advanced patterns" sidebar group, locking it strictly to: Go 1.4+, JS 1.7+, Dart 0.9+, and Python 0.6+.
