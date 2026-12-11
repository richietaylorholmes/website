# Richie Taylor Holmes — website (GitHub Pages version)

Plain HTML, CSS and JavaScript. No build step: GitHub Pages serves these files as they are.

## Put it online (first time)

1. Sign in at https://github.com and click **New repository** (the **+** at the top right).
2. Name it, for example `richie-taylor-holmes`, set it to **Public**, and click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Drag **everything inside this folder** onto the page: the files *and* the `css`, `img`, `js`
   and `media` folders. (Drop what's inside, not the folder itself.)
5. Click **Commit changes**.
6. Go to **Settings → Pages**. Under *Build and deployment*, set **Source** to
   *Deploy from a branch*, choose branch **main** and folder **/ (root)**, then **Save**.
7. After a minute or two the address appears at the top of that page, e.g.
   `https://YOUR-USERNAME.github.io/richie-taylor-holmes/`.

To change the site later, open a file on GitHub, click the pencil icon, edit and commit.
Or upload a replacement file the same way as step 3. The site updates within a minute or two.

## What's where

| File | What it is |
|---|---|
| `index.html` | All the page content: release, tracks, video, bio, links, shows, contact |
| `css/styles.css` | Look and feel. Colours and font are at the top under `:root` |
| `js/main.js` | Mobile menu, audio player and contact form |
| `img/` | Cover art, video poster, `share.jpg` (the picture shown when the link is shared) |
| `media/` | Audio tracks and the Night Shift video |
| `.nojekyll` | Tells GitHub to serve the files as they are. Keep it |

## Contact form

GitHub Pages can't receive form messages by itself. Out of the box, **Send** opens the
visitor's email app with their message ready to go to the address in `data-email`.

To receive messages directly instead (free for about 50 a month):
1. Sign up at https://formspree.io and create a form. It gives you an address like
   `https://formspree.io/f/abcdwxyz`.
2. In `index.html`, find `data-formspree=""` and paste that address between the quotes.

Also change `hello@richietaylorholmes.example` (it appears 3 times) to your real email.

## Common edits

- **Add a track:** put the mp3 in `media/`, then copy one `<li>` in the Music section of
  `index.html` and change `data-src`, `data-title`, `data-release`, the number, name and length.
- **Add or remove a show:** copy or delete an `<li class="show">` in the Shows section.
- **Change the cover:** replace `img/cover-1.jpg` (square, about 1000 px, under 300 KB is ideal).
- Use relative paths like `img/...`, never paths starting with `/`, or they break on GitHub Pages.
