# Project Atlas — RPG-inspired portfolio

## Run locally
Open `index.html` in a modern browser, or use VS Code Live Server. For GitHub Pages, upload the contents of this folder to the repository root.

## Files
- `index.html`, `style.css`, `script.js`
- `assets/videos/`: supplied opening, menu, and section background videos
- `assets/images/loading-screen.jpg`: supplied loading image

## Editing content
- Profile details are in the `#about` section in `index.html`.
- Abilities are editable placeholder cards in the `#abilities` section.
- Add assignment cards inside `#assignmentList` and project cards inside `#projectList`. Use an element with class `card` for each item. Assignment search filters the assignment cards by their text.
- No assignment or project entries were included in the source ZIP, so the original empty containers have been retained rather than inventing portfolio content.

## Video behavior
- The opening video is muted, plays once, and stays on its final frame.
- The main-menu video and each section background are muted and loop.
- Browsers may delay autoplay until media is ready; all videos are muted and inline to improve autoplay compatibility.

## Notes
The supplied video assets are included as-is. Keep the `assets` folder and its filenames/paths together with the HTML, CSS, and JavaScript files.
