I watch a lot of films, series and anime, and I kept losing track of them in notes and random lists. So I built my own watchlist: a quick, simple web app that knows what I am watching, what I dropped and what I thought of it.

## Why I built it

The existing apps felt heavy or full of ads. I wanted something that was:

- Clean, and good on a phone
- Organised by status
- Able to hold my own notes and reviews
- Connected to a film database, so I never type details by hand
- Able to suggest what to watch next

## What I built it with

- **Next.js** for the pages and the server
- **Tailwind CSS and DaisyUI** for the design
- **MongoDB** for each person's list
- **Zod** to check everything that is sent to the server
- **TMDB** for posters and film details
- **WebSockets** for live status updates
- **OpenRouter with Mistral** for the recommendations

## How it works

### Lists by status

Every title is marked as watching, completed, on hold or dropped. That small step made the list useful, especially for series that are still running.

### Ten suggestions a day

Each day the app suggests ten titles based on watch history, genres and mood. They are saved for the day and cannot be generated again until the next one, which stops endless browsing.

### Numbers and reviews

The dashboard shows total watch time, average ratings and favourite genres. Each title can have a short review, public or private.

### Adding many titles at once

A CSV import adds a whole history in one go. Progress appears live while the details are filled in from TMDB.

If you like this kind of project, look at [One More Episode](/projects/one-more-episode), a viewing journal that plays like a film as you scroll.
