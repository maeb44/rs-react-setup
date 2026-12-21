# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Choosing a router and loading data

- **Did:** Compared routing options for my first project with client-side routing.
- **Options considered:** React Router or TanStack Router, and fetching data in a route `loader` or in a component with `useEffect`.
- **Decision & justification:** This is my first time using either router. I’d go with React Router because I’ve seen it more often in learning materials and job listings. Since I’m learning routing from scratch, clear documentation and plenty of examples matter most to me. I’d use a `loader` because the data in this app depends on the route.
- **Concepts explained:** A `loader` runs as part of navigation. A component’s `useEffect` runs after React updates the screen.
- **TODO:** I’m still figuring out the difference. Trace when a character request starts in each approach.
- **Skills used:** /log-decision

## 2026-12-21 — Keeping catalog state in the URL

- **Did:** Worked out what a link to a character should preserve.
- **Options considered:** My first thought was to keep the page number and search query in `useState`. The other option was to put them in the URL along with the selected character.
- **Decision & justification:** If I send someone a link, I want them to see the same page of search results with the same character open. Keeping all three in the URL also lets me refresh the page or use the browser’s Back button without losing my place.
- **Concepts explained:** In `/character/1?page=1&search=Rick`, the path identifies the character and the query keeps the page and search term.
- **TODO:** Open a copied link in a new tab, refresh it, then check what happens when I close the profile and press Back.
- **Skills used:** /log-decision

## 2026-12-21 — Choosing the API and handling pagination

- **Did:** Checked what the catalog needs from the API.
- **Options considered:** I didn’t compare other APIs. The Rick and Morty API suggested in the task already supports pagination and individual character requests without an API key.
- **Decision & justification:** My first idea was to send the search term to the server using `name`. That seemed simpler than downloading every page just to run `.filter()` in the browser.
- **Concepts explained:** Each search has its own page count. If I’m on page 5 and a new search returns only two pages, page 5 no longer exists. That’s why I’d start each new search on page 1.
- **TODO:** Check that a search from a later page resets both the URL and the visible page.
- **Skills used:** /log-decision

## 2026-12-21 — When to run a search

- **Did:** Compared the current search form with two ways to search automatically.
- **Options considered:** Submit the form, search on every keystroke, or wait for a pause in typing.
- **Decision & justification:** I’d prefer the results to update after I pause typing. That would save me a click without sending a request for every letter.
- **Concepts explained:** With debounce, each keystroke restarts the delay. The request goes out once the delay has passed.
- **TODO:** Try debounced search. The current form still requires clicking Search or pressing Enter.
- **Skills used:** /log-decision

## 2026-12-21 — Keeping the list visible and splitting up the catalog

- **Did:** Reviewed how the search form, character grid, pagination and details fit together.
- **Options considered:** A separate page, a modal or a side panel. I also considered starting with one large component and splitting it up later.
- **Decision & justification:** I’d use a side panel because I want to keep the list visible while I look at a character. The task also calls for details beside the list through an `Outlet`. I’d split the catalog into components from the start because smaller pieces are easier to maintain and test. Doing it later feels like extra work, and I could lose track of what belongs where.
- **Concepts explained:** The shared layout renders the current page through one `Outlet`. The catalog has its own `Outlet` for the selected character.
- **TODO:** Check how the list and details fit together on a narrow screen.
- **Skills used:** /log-decision

## 2026-12-21 — Empty results, server errors and broken links

- **Did:** Worked out what I’d expect to see when a search has no matches, a request fails or a link is out of date.
- **Options considered:** Leave the list empty or explain what happened. For a failed request, retry automatically or let the user decide when to try again.
- **Decision & justification:** If I see an empty list, I can’t tell whether the search is still running or something broke. I’d show “No characters found” and keep the search term in the URL. If the server is down, I’d want a clear error and a “Try again” button so I can retry without reloading the page.
- **Concepts explained:** A typo or an old link can take someone to a route that doesn’t exist. A dedicated 404 page explains what happened and gives them a link back to the catalog.
- **TODO:** Check that retrying works once the server recovers. If I add automatic retries later, I’d limit them to one or two attempts to avoid sending too many requests.
- **Skills used:** /log-decision

## 2026-12-21 — What to test first

- **Did:** Picked the first scenarios I’d cover. This is my first time using Vitest, React Testing Library and Playwright.
- **Options considered:** Mock the API in component tests and use either live or mocked responses in Playwright.
- **Decision & justification:** I’d start with the main things people do in the catalog. Can I change pages and see the URL update? Can I open and close a character profile? Does a new search take me back to page 1, even when there are no matches? Can I get back to the catalog from a 404 page?
- **Concepts explained:** Mocking responses keeps component tests fast and independent of the network. I’d also use mocks in Playwright for reliable CI runs. Both suites currently do this, so they won’t catch changes to the live API.
- **TODO:** Keeping the page, search and selected character in sync with the URL feels like the hardest part to me. I want to trace when a route `loader` runs compared with `useEffect`. I also want to learn how to organize Playwright specs, starting with the empty-search case that currently only has a component test.
- **Skills used:** /log-decision

## Why add a Netlify rewrite?

Clicking a profile link inside the app lets React Router handle the URL. Refreshing that same profile sends the path to the host first. The rewrite serves `index.html` at that path so the router can restore the profile or render the app’s own 404 page.

## 2026-12-21 — GitHub Pages deployment

- **Did:** Selected the existing GitHub Pages project URL for the catalog.
- **Options considered:** Publish under /routing/ alongside the weather app or replace it at the project root. Both share one 404.html (TASK.md, Technical Requirements §5).
- **Decision & justification:** Replace the weather app (“вместо погоды”). Justification still owed.
- **Concepts explained:** GitHub Pages serves the fallback document with HTTP 404 on direct visits to nested routes.
- **TODO:** Verify the published catalog and direct profile links.
