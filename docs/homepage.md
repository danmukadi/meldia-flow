# Homepage

The homepage is `src/app/page.tsx` (`/`), outside the `(website)` layout because it has its own navbar and footer. That layout gives the other website pages (`/privacy`, `/terms`, `/reset-password`) the same look. The parts are in `src/components/website/`.

## The page, top to bottom (as of 2026-12-11)

Black with a fine grain by default, with a light mode (`HomeTheme.tsx`, the sun / moon button in the navbar). Two vertical lines run down the page at the margins (20rem each side, 10rem at 1440px and below, 5rem at 1024px and below, 1rem at 768px and below: `--page-margin` in `globals.css`), content sits 3rem inside them, and lines with small squares close off the sections.

1. **Navbar** (`hero/HeroNav.tsx`), plus a copy that hangs on top once you scroll (`StickyNav.tsx`). At 1200px and below the links sit in a hamburger (`NavMenu.tsx`); at 500px and below the dark mode switch does too, and at 425px and below "Open the app".
2. **Hero:** "Map your money. See why it runs out." (`hero/HeroText.tsx`), the buttons, then a whole system built from the app's cards (`hero/HeroBoard.tsx`). Faint dots in light mode. The system of cards is hidden at 650px and below.
3. **What is Meldia Flow:** words and the app screenshot (`public/site_img/hero_img.png`). At 1200px and below they stack: words, picture, buttons.
4. **Benefits:** five on the left, each selectable; the right side shows its detail. It moves to the next one every 7 seconds (the gold bar is the timer; pointing at the list pauses it). Above the detail, one looping recording (`public/site-videos/benefits/`). At 1200px and below: the recording, the detail, then the five in two columns (one column at 650px and below).
5. **How it works:** Add, Connect, Run, in three columns, each with a screen recording from `public/site-videos/how-it-works/` (`sections/LoopVideo.tsx`: silent loop, plays while on screen). At 1200px and below the steps stack in one column.
6. **Features:** Connect, Results and Fixes, each with a picture made from the app's cards. At 768px and below, one column.
7. **Proof:** a before and after on the same $3,800 paycheck (`sections/ExampleSystem.tsx`). Made-up numbers; consider saying so on the page. At 768px and below, one side at a time: a Before / After switch or a swipe (`sections/BeforeAfter.tsx`).
8. **Subscriptions:** monthly and yearly, prices from `src/lib/pricing.ts`. Both buttons say "Start free" until payments are connected.
9. **Last call to action**, with Sterling and cards that take turns (hidden at 768px and below), then the **footer**.

**Motion:** the hero plays as the page opens, and each section draws its lines and brings in its content as it's scrolled to (`ScrollReveal.tsx`, and "homepage motion" in `globals.css`). All off when Reduce Motion is on.

## Before it can go live

- Check it on a real phone.
- Privacy and terms are written for Meldia LLC, operating in Connecticut (`/privacy`, `/terms`), and not reviewed by a lawyer. Still needed: set `NEXT_PUBLIC_CONTACT_EMAIL`, and when payments are built, add auto-renewal, cancelling and refunds to the terms.
- Check speed: many animated cards, and the grain is one blended layer over the whole page.
- Look at it in light mode.

## Left over from earlier designs

`/test-home2` (a second hero with tiles joined by lines) and files only it or nothing uses: `hero/Hero.tsx`, `hero/HeroFlow.tsx`, `hero/HeroBackdrop.tsx`, `visual/`, `sections/IncomeExpensePair.tsx`, and the drag-to-place tool (`components/dev/DragLayout.tsx`, `app/api/dev-layout`). Delete them once the page is settled.

An idea still open: word the app's "earn more" fix as an income problem rather than an order.

## Related change in the app

The app now has a dark mode, on by default, with its switch under the Command Center's buttons (`components/app/appTheme.tsx`), and it only runs on laptops and desktops, 1280px wide and up with a mouse or trackpad (`components/app/DesktopOnly.tsx`). Most of its dark colours were added by script and haven't all been checked by eye.
