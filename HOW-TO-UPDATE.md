# Priyanshu Jharia — Portfolio: how to update

## See the site
Double-click `index.html` — it opens in your browser.

## Add / change videos (easy way)
1. Open the site and click **✎ Edit** (bottom-left).
2. Pick the section (Long Form / Short Forms / Ads & Marketing), type a title, and paste a link:
   - YouTube or YouTube Shorts link
   - Google Drive link (set sharing to **Anyone with the link**). Drive does not give a thumbnail automatically, so also put a screenshot of the video in `images/` and type it in the Thumbnail box, e.g. `images/my-video.jpg`
   - Instagram reel link
   - Vimeo link
   - or click **pick a video file** to use an .mp4 from your computer
3. Click **+ Add video**. Use ✎ to edit, ↑ to reorder, ✕ to remove the placeholder cards.
4. Click **Download content.js** and replace the old `content.js` in this folder with it.
5. If you picked .mp4 files, copy them into the `videos` folder.

## Change text (email, about, toolkit, stats)
Open `content.js` in Notepad and edit the text between the quotes. Save, refresh the browser.

- **Your photo:** put it in `images/` (e.g. `images/me.jpg`) and set `"aboutPhoto": "images/me.jpg"`.
- **Thumbnail for a video:** put the picture in `images/` and set `"thumb": "images/your-thumb.jpg"` (YouTube videos get one automatically).

## Put it online free (GitHub Pages — same as the reference site)
1. Make a GitHub account, create a repository named `yourusername.github.io`.
2. Upload every file and folder from this folder (Add file → Upload files).
3. Settings → Pages → Branch: `main` → Save. Your site will be live at `https://yourusername.github.io`.
4. To update later, upload the new `content.js` (and any new videos) the same way.

Tip: GitHub has a 100 MB per-file limit — for big videos, use YouTube or Google Drive links instead of .mp4 files.
