# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Existing codebase: Next.js 16 (App Router), React 19, Tailwind CSS 4, framer-motion, three.js, Prisma/Postgres, next-auth. Redesign happens inside this stack.

## Users

Inferred from the code, not yet confirmed by the owner: medical students preparing for USMLE Step 1 (the create-test page also says "Step 2 CK"), studying alone on laptop and phone, in long focused blocks and short review sessions. A second audience is staff (ADMIN, SUPERADMIN) who author questions, upload .docx question banks, manage users and review security events.

## Product Purpose

MicroQBank (MQB) is a question-bank product with word-exact board-style questions, full rationales and video mnemonics. A learner builds a block in Tutor mode (rationale revealed per question) or Timed mode (countdown, explanations after the block), then reviews performance and flashcards. Success is a learner who keeps practising and remembers what they got wrong.

## Positioning

Video mnemonics with text companions attached to individual questions, inside a focused question bank. Other banks offer rationales; this one teaches each hard concept as a short memorable video.

## Operating Context

- 5 QBanks, 250 questions, 42 video mnemonics (from the ingest commits).
- Test player with continuous block timer, per-question timer, pause, highlighter, notes, calculator, lab values, flashcard capture.
- Timed blocks count down from a chosen length (30/60/90/120 min or 90 s per question) and auto-submit at zero; the server enforces the deadline.
- Custom block sizes and filtered pools unlock only after the learner has answered every question in a bank.
- Anti-cheat during blocks: copy, print, screenshot-key, devtools and window-blur events are counted; the 5th violation locks the account (`/blocked`). Staff are exempt. Watermark shows email, IP and timestamp.
- Currently every signed-in user can open every bank (`ALL_BANKS_UNLOCKED`); Stripe checkout is parked and out of scope.

## Capabilities and Constraints

- Routes: home, store, qbank detail, mnemonics library and detail, about, FAQ, contact, privacy, terms, login/signup/verify/reset, onboarding, dashboard (per-bank, create-test, performance, flashcards, notes, search, previous blocks, help), test player, results/review, simulator, admin.
- Terminology to keep: QBank, block, Tutor mode, Timed mode, mnemonic.
- Question content, rationales and mnemonic text are medical content and must not be reworded by design work.
- Undecided: pricing and purchase flow; whether Step 2 CK is in scope.

## Brand Commitments

Name: MicroQBank. Existing logo component in `src/components/brand/Logo.tsx`. Voice so far: plain, clinical, confident. No other binding commitments were stated.

## Evidence on Hand

Real question banks, 42 video mnemonics (video files in `public`), QBank preview clips in `src/lib/qbankPreviews.ts`, FAQ and mnemonic data in `src/lib`. No testimonials, learner counts, pass rates or press: future work must not invent them.

## Product Principles

1. The exam surface is for concentration: nothing decorative competes with the question.
2. Show the real product (questions, mnemonics, the test player) rather than describing it.
3. Medical accuracy and clarity outrank visual expression.
4. Integrity features are visible and fair: learners always know what is counted and how many warnings remain.
5. Works on a phone at night as well as on a desk.

## Accessibility & Inclusion

Long-session reading comfort, visible keyboard focus, reduced-motion support, text contrast on exam screens. No product-specific standard stated.
