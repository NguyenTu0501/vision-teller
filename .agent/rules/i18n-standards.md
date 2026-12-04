---
trigger: always_on
---
# Bilingual Standards (English & Vietnamese)
- Every user-visible label, title, and step explanation must use the `LocalizedText` type (`{ en: string; vi: string }`).
- Inside `Renderer.tsx` and `Controls.tsx`, consume `const { t, locale } = useI18n();` to render localized text dynamically when the user switches between `EN` and `VI`.
- Keep technical terms natural in Vietnamese (e.g., retain standard terms like `Request`, `Response`, `Header`, `Payload`, `Cache Hit`, `Middleware` alongside clear Vietnamese explanations).
