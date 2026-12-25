# Manual Testing Checklist — social-app

Automated tests (in the backend repo) cover the API layer. The frontend has **no automated
tests**, so everything below needs a human clicking through the real UI at least once. See
[the backend's `TESTING.md`](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/TESTING.md) for what's already covered by the automated suite —
no need to re-check those by hand, just confirm the UI wraps them correctly.

## Setup

Start the backend and this frontend by following [`RUNNING-local.md`](./RUNNING-local.md).

Open **two browser windows** (or one normal + one incognito) so you can be logged in as `alice`
and `bob` at the same time — needed for anything "real-time" (messages, notifications, follow).

---

## 1. Auth

- [ ] Register a brand-new account (username/email/password) → lands on Feed
- [ ] Log out, log back in with that account
- [ ] Wrong password → shows an error, doesn't log in
- [ ] "Continue with Google" — only if `GOOGLE_CLIENT_ID`/`SECRET` are set; otherwise skip

## 2. Header / navigation

- [ ] All 4 nav icons (Feed, Messages, Notifications, Profile) are on one line, nothing overlaps
      the "Sapa" wordmark — this was broken once already, re-check after any header change
- [ ] Active route is highlighted (icon turns brand-blue)
- [ ] Hovering a nav icon shows a tooltip with its label

## 3. Search

- [ ] Type a partial username in the search box → matching users appear in a dropdown
- [ ] Clicking a result navigates to that user's profile and clears the search box
- [ ] Searching for something that matches nobody shows no dropdown (no crash)

## 4. Profile

- [ ] Own profile shows **Edit Profile** / **Share Profile** buttons; someone else's shows
      **Follow/Unfollow** / **Message**
- [ ] Edit bio, save → new bio persists after a page reload
- [ ] Upload an avatar (pencil icon) → new avatar shows immediately and after reload
- [ ] Click **Share Profile** → button briefly says "Link copied!" and the URL is on the clipboard
- [ ] Click the **Followers** count → modal opens listing followers; click one → goes to their profile
- [ ] Click the **Following** count → same, for following
- [ ] Follow a user from their profile → their follower count increments; unfollow → decrements
- [ ] Posts list below the profile header matches the Feed card style (not a grid)

## 5. Feed & posts

- [ ] Create a text-only post → appears at the top of the feed
- [ ] Create a post with an image → image uploads and renders in the card
- [ ] Like a post → like count increments
- [ ] On your **own** post, the ⋮ menu shows **Delete post**; on other people's posts it's hidden
- [ ] Delete a post → it disappears from the feed immediately
- [ ] Post timestamp shows relative time ("2m ago") and updates to a date after a week

## 6. Messaging (needs both browser windows)

- [ ] Alice opens a conversation with Bob (via "Message" on Bob's profile)
- [ ] Alice sends a message → appears instantly in Bob's open conversation (socket, no refresh)
- [ ] Alice types → Bob sees a "typing…" indicator that clears after a couple seconds
- [ ] Conversation list preview text updates to the latest message

## 7. Notifications (needs both browser windows)

- [ ] Bob follows Alice → Alice gets a live notification (nav bell badge increments) without refresh
- [ ] Like/comment on someone's post → they get a notification
- [ ] Notifications page groups items into **Today** / **This Week** correctly
- [ ] Unread notifications are visually distinct (tinted background + dot)
- [ ] Clicking a notification marks it read and navigates to the right place (profile, or
      conversation for message notifications)
- [ ] **Mark all read** clears every unread indicator

## 8. Responsive sanity check

- [ ] Resize the browser to ~400px wide — header, feed, and modals stay usable (no horizontal
      scroll, nothing clipped)

---

## Known gaps (not bugs — just not built yet)

- No edit-post UI (can delete, can't edit)
- No post-detail page (like/comment notifications link to the actor's profile, not the post)
- Bookmark / share-post, and "mentioned you" notifications aren't implemented
