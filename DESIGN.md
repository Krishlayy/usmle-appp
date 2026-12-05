---
name: MicroQBank
description: A crisp, flat clinical interface. White and cool-grey surfaces, one deep navy accent, one sans family, hairline borders, restrained motion.
colors:
  navy-950: "#071a34"
  navy-900: "#0b2447"
  navy-800: "#112e5c"
  navy-700: "#173b74"
  navy-600: "#1f4a8f"
  navy-100: "#e1eaf7"
  navy-50: "#f2f6fc"
  page: "#ffffff"
  surface-subtle: "#f5f7fa"
  border-subtle: "#dde1e8"
  text-primary: "#0b2447"
  text-secondary: "#46515f"
  text-muted: "#5e6e7f"
  success: "#1f6f52"
  warning: "#8a6a00"
  error: "#b3361a"
typography:
  family: "Inter, ui-sans-serif, system-ui, sans-serif"
  display: "600-650 weight, -0.03em tracking, 1.05 line height"
  body: "400 weight, 1rem, 1.625 line height"
  label: "600 weight, sentence case. No wide-tracked uppercase labels."
rounded:
  control: "8px (buttons, inputs)"
  card: "16px (cards, panels)"
  panel: "24px (closing call to action)"
---

# Design System: MicroQBank

## Principles

1. Flat and crisp. No 3D, no gradients on surfaces, no heavy shadows. Depth comes from a hairline border and, on hover, a soft navy shadow.
2. One accent. Deep navy carries every primary action, heading and data mark. The legacy `teal-*` and `ink-*` token names now hold the navy scale, so older pages re-skin from `globals.css`.
3. Show the real product. The landing hero is a flat, animated picture of the signed-in dashboard, labelled as sample figures. Only real counts (questions, banks, mnemonics) are quoted.
4. The exam surface stays calm. The test player receives colour tokens only; no motion or decoration is added to it.
5. Motion is purposeful and optional: entrances rise and fade once, charts draw in, buttons lift and sweep a band of light on hover. Everything honours `prefers-reduced-motion`.

## Components

- **Button / ButtonLink** (`src/components/ui/Button.tsx`): the only button recipe. Variants: primary (navy), secondary (outline), inverse and outline-inverse (on navy), tertiary, ghost. Sizes sm, md, lg, icon. `LinkButton` in marketing is a thin alias.
- **Card, StatBlock, Tag, ProgressBar** (`src/components/ui`): hairline border, 16px radius, sentence-case labels.
- **HeroProduct, AnimatedRing, AnimatedBars** (`src/components/marketing/HeroProduct.tsx`): animated dashboard picture, reused on the auth panel.
- **AuthShell, GoogleButton**: split-screen auth layout and shared Google sign-in.
- **DashboardOverview**: project-wide results shown straight after login (accuracy, answered, study time, pace, 14-day activity, accuracy by bank).

## Flow

Landing (public) -> Sign up or Google -> Onboarding (name and basic details, first sign-in only) -> Dashboard (overall results, then your question banks) -> bank page -> test player -> results. Signing out returns to the landing page.

## Do and don't

- Do keep headings navy, sentence case, one weight scale.
- Do use `ButtonLink`/`Button` for anything button-shaped.
- Don't add coloured card stocks, typewriter fonts, splash screens or 3D scenes.
- Don't invent testimonials, pass rates or user counts.
