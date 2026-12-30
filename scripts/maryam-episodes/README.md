# Maryam’s House episode review

All commands run from the repository root with Node 24. The game reads only the generated selection. Keep inventories and decisions outside the repository and the web root. The twelve proposed links are already in the public design. They carry no editorial approval.

## Compare uploads

Use the server’s existing YouTube Data API configuration. Only metadata is requested. The audit reads the channel’s complete uploads playlist and independently requests the newest page. It prints aggregate counts and fails on missing proposals, duplicate IDs, a count mismatch or disagreement between reads.

```sh
node scripts/maryam-episodes/sync.mjs --audit
```

For a private inventory, use a new file for every run. The commands below assume a private directory called `$HOME/maryam-review`.

```sh
node scripts/maryam-episodes/sync.mjs --full "$HOME/maryam-review/first.json"
node scripts/maryam-episodes/sync.mjs --recent "$HOME/maryam-review/second.json" "$HOME/maryam-review/first.json"
node scripts/maryam-episodes/sync.mjs --full "$HOME/maryam-review/third.json" "$HOME/maryam-review/second.json"
```

An incomplete response stops the scan. A refresh retains older IDs outside the newest page. A full scan marks absent IDs missing. Only explicit deletion is recorded as removed. Hidden, unlisted, unavailable and duplicate entries have no public link. Inventories carry no decisions, so a new upload cannot change a reviewer’s work.

## Review a card

For a private worksheet, start with the latest full inventory and choose a new file outside the repository.

```sh
node scripts/maryam-episodes/desk.mjs "$HOME/maryam-review/third.json" "$HOME/maryam-review/Maryam-Review.html"
```

Open the file locally. It lists the twelve proposals, the title and duration comparison, the source link and the playable activities for each room. The reviewer opens each video separately. Use **Save draft** before closing and **Resume draft** to continue. **Export decisions** creates a private JSON file. Keep the draft as well because pending notes are excluded from the decisions. Use the exported file in place of `decisions.json` below. The worksheet does not publish anything. A metadata match alone never approves a video.

**للمراجعة الخاصة** · افتحي الملف محليًا وشاهدي كل حلقة كاملة قبل اتخاذ القرار. تحققي من الترجمة والنص باللغتين وجرّبي النشاط داخل البيت. احفظي المسودة قبل الإغلاق، واحتفظي بملف القرارات خارج مجلد المشروع.

Run `node scripts/check_maryam_desk.mjs` with Playwright and Chromium to test draft recovery and export with a fictional episode.

Start with a private copy of `candidates.json`. Keep each source ID, title, duration and room number accurate. Further uploads use the same schema. A bilingual reviewer watches the entire episode before deciding. Keep private information and unsuitable topics out of the selection.

- Use `unreviewed` or `pending` for outstanding work.
- For a withheld episode set `reviewState` to `withheld`. Record `checks.viewed` after the full viewing, `decision.reviewer`, `decision.date` in YYYY-MM-DD format and a private `decision.reason`. Use `pending` if viewing is incomplete.
- The worksheet reports whether the upload metadata lists captions. A positive, negative or unknown flag never fills in the two language checks. Inspect the actual player and leave incomplete checks open.
- For an approved episode set `reviewState` to `approved` and `availability` to `available` after checking the source. Record the reviewer, date and `decision.activityId`. Use an existing `house-` ID from the same room in `house-cards.mjs`.
- Supply both labels and both `copy.en` and `copy.ar`. Each needs a short `focus`, exactly three `takeaways`, a matching optional `question` or null, and `captions` set to `checked`.
- In `checks`, record each completed check as true. These fields are `viewed`, `audience`, `source`, `bilingual`, `activity`, `takeaways` and `question`. Check that the real object can be used without watching.

### Read transcripts privately

Type time marks such as `01:31` or `٠١:٣١` into the private notes. Each distinct in-range time links to that point on YouTube. The marks stay with the draft even after the transcript is closed. They are excluded from decision exports.

In the worksheet choose **Open transcripts**. Select one or more UTF-8 text, SRT or WebVTT files, named for the checklist or video ID, for example `V03.txt`. Keep files under 2 MB each. A timestamp opens that moment on the original YouTube page. Unrecognized or duplicate files for the same episode in one batch are skipped. Arabic and Western digits work. Text stays in the tab and is omitted from both exports. A transcript can help with translation and locating a passage. It cannot confirm on-screen content or a complete viewing.

### Try the drafts in the Lantern Theatre

Use **Save draft** to create a private file. To reopen it in a standalone worksheet or try its cards in seat A03, run the following commands after installing the project dependencies. The theatre builder uses esbuild from the Vite installation. Choose fresh HTML filenames on each run.

```sh
node scripts/maryam-episodes/desk.mjs "$HOME/maryam-review/third.json" "$HOME/maryam-review/Prefilled.html" "$HOME/maryam-review/maryam-draft.json"
node scripts/maryam-episodes/preview.mjs "$HOME/maryam-review/maryam-draft.json" "$HOME/maryam-review/third.json" "$HOME/maryam-review/Theatre.html"
```

Keep both files private. The worksheet contains the draft notes. The theatre bundles a temporary guest and displays only the game fields. It skips withheld and unreviewed entries. Every pending or approved entry needs both languages and a matching room activity. Changed or unavailable sources have no watch link. Opening a video requires a separate choice. Neither file writes to the game selection or records an approval.

The worksheet retains twelve original records so existing drafts still match. Only the nine regular episodes belong in the theatre. The private builder skips V10–V12 entirely. The program also excludes future uploads marked as Shorts from every topic and from the player.

Choose the specific playable activity when reviewing an episode. The game uses its public ID to display the same bilingual instructions on the card, in the guide and at the destination. Check the activity without starting playback. A changed source keeps the activity available in rehearsal and loses its watch link.

Use Playwright with Chromium to check the worksheet and nine episode cards. This test intercepts every external tab locally. It cannot verify playback or the contents of a video.

```sh
node scripts/check_maryam_preview.mjs "$HOME/maryam-review/Theatre.html" "$HOME/maryam-review/maryam-draft.json" "$HOME/maryam-review/Prefilled.html"
```

### Play inside A03

Build the rehearsal with a fresh full inventory. Start the loopback server and open [the local cinema](http://127.0.0.1:4186/) on the same computer.

```sh
node scripts/maryam-episodes/serve.mjs "$HOME/maryam-review/Theatre.html"
```

The server reads only the generated HTML. It does not serve a directory. The offline copy can still open the activity cards. Use the HTTP address for video because YouTube needs to identify the embedding origin.

Choose **All episodes** or a topic, then a card and **Watch in theatre**. The video takes the place of the castle on the stage. The curtains and brass frame adjust when the phone rotates. The × below the picture restores the card at A03. The ↗ opens the original YouTube page.

The theatre connects to YouTube’s privacy-enhanced player only when you choose to watch. The title stays on the card and the player requests hidden controls by default. Check **Show YouTube controls** before opening to get the normal caption, sound and seeking options. The [YouTube player](https://developers.google.com/youtube/player_parameters#controls) can still display its own titles, captions and channel information.

For a private screening without any YouTube interface, choose **Use original video file** and select a local video you own. The browser uses it for that card only, even if the card normally has only an external link. Open **Watch in theatre** and use the controls below the picture. **Detach local video** or reload to clear the choice. The file stays in the tab and is never included in drafts, guest saves or the website.

A positive embedding flag does not guarantee playback in every region or browser. No watch action grants rewards or unlocks the activity. The reviewer must check actual playback, captions and content separately.

When playback fails in testing, set **Playback** to **YouTube link only**. This keeps the episode card and its separate link while suppressing the player. Switching back to **In theatre where allowed** cannot override a negative or missing permission in the inventory or add a Short to the program.

### Follow new uploads

Use a fixed full inventory as the baseline. The local monitor checks the official uploads playlist on startup and once an hour while running. It needs the same server-side YouTube key as the inventory command. Add `--once` for a single check.

```sh
node scripts/maryam-episodes/watch.mjs "$HOME/maryam-review/third.json" "$HOME/maryam-review/maryam-draft.json"
```

Open `Channel-review/Review.html` beside the draft. The monitor replaces this generated file and `Channel-review/Inventory.json` on a successful refresh. Save edits with **Save draft** before reopening. Keep the download outside that generated folder. Resume matches records by video ID, original title and duration so a newer upload cannot inherit an earlier decision.

New public uploads outside the baseline appear under **NEW**. Select the format, topic and playable activity for any addition you approve. Short duration alone does not identify a YouTube Short. A withheld video needs a reason and full viewing but can remain without an activity. Exported decisions still go through the selection check below. The monitor never edits the published list.

## Check the selection

Run a fresh full inventory before exporting. Inspect the counts for changed and unavailable records. Revisit changed source metadata with the reviewer. Export replaces only the generated local module. Review the diff before committing it. Publishing is a separate release decision.

```sh
node scripts/maryam-episodes/select.mjs --check "$HOME/maryam-review/decisions.json" "$HOME/maryam-review/third.json"
node scripts/maryam-episodes/select.mjs --export "$HOME/maryam-review/decisions.json" "$HOME/maryam-review/third.json"
node scripts/verify_maryam_review.mjs
node scripts/verify_maryam_uploads.mjs
node scripts/verify_maryam_reading.mjs
```

With the local site running on port 4173, run the Chromium checks with `--reading`, `--play` and `--links`. The last one uses temporary test cards and intercepts the new tab locally. Verify actual approved episodes separately. The house never needs the review queue or an API key.
