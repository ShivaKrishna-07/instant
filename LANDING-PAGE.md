# Instant public website

The public marketing site and product-video route live in `client/` and deploy with the Instant web app.

## Routes and sign-in

- `/` always renders the public landing page, signed in or out.
- `/chat` is the signed-in chat experience; signed-out visitors go to `/login`.
- `/login` takes an existing signed-in user to `/chat`; new users continue through onboarding.
- `/demo` is a public, viewport-fitted product-video page.
- The landing-page and demo-page “Open Instant” links go to `/login` when signed out and `/chat` when signed in.

## Visual direction

- Dark is the public site's default. Keep the landing and login free of theme controls; the theme switch belongs inside the app.
- DM Sans is used for body copy and Bricolage Grotesque for display headings. Keep the electric blue accent purposeful and the narrow vertical-line texture distinct from Prep's paper-like background.
- The page should feel like a messaging product: show one-to-one conversation examples, concrete product UI, and plain, useful copy. Avoid generic feature-card grids and invented social proof.
- The user-facing label is “Product video”; do not call it a “film.” The landing page intentionally has no FAQ.

## Landing page

`client/src/components/landing/LandingPage.jsx` composes:

1. A sticky header with feature navigation, one product-video link, and a session-aware “Open Instant” action.
2. A two-column hero with a one-to-one chat preview and clear routes into the product and feature showcase.
3. A compact strip for real-time messages, photos, voice notes, calls, and read ticks.
4. An interactive feature showcase: six smart conversation tools share one preview instead of repeating a grid of cards.
5. A product-video section, final call to action, and footer.

Present the smart tools as product capabilities, not as “new,” “coming soon,” or roadmap items.

## Video behavior

The shared custom `VideoPlayer` is used on the landing page and `/demo`. It provides play/pause, seeking, elapsed/total time, mute, and fullscreen controls. Do not add browser-default controls or playback speed.

Keep `/demo` public and fit the video to the viewport so the complete player and its actions are visible on common desktop and phone sizes. Respect reduced-motion preferences and avoid layout shifts while media loads.
