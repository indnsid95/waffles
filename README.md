# Waffles the Copycat

A talking cat to feed, dress, play and learn with. For Android, and for the web on any phone, tablet or computer. No ads, no purchases, no accounts.

## First-time setup

1. **Add the signing key first.** In the repository, open **Settings**, **Secrets and variables**, **Actions**, **New repository secret**. Name it `SIGNING_KEY`. For the value, paste everything in `signing-key.txt`. Never upload that file here.
2. **Upload the files.** Go to **Code**, choose **uploading an existing file**, and drag in everything from this folder, including `android` and `.github`. Press **Commit changes**.
3. **Get the APK.** Open **Actions** and wait for the green tick. `waffles.apk` is then under **Releases**.
4. **Turn on the web version.** **Settings**, **Pages**, source **Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**. The address appears on that page after a minute or two.

On your computer, `.github` may be hidden. On a Mac press Command, Shift and the full stop key to show it. If it did not upload, create a file on GitHub named `.github/workflows/apk.yml` and paste the text in.

## Install the web version

- **iPhone and iPad:** open the address in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the three dots, then **Install app** or **Add to Home screen**.
- **Computer:** open it in Chrome or Edge and click the install icon in the address bar.

After the first visit it also works without internet.

## Send out an update

Upload the changed files with the same names. GitHub builds a new APK by itself. The app and the web version show "New update" only when something has really changed. Progress is kept. For the app this needs a public repository and the same signing key, so keep `signing-key.txt` safe.

## Privacy

The copycat plays back what it hears once and then forgets it. Recordings are never saved or sent. Progress stays on the device. The Android app goes online only to ask GitHub whether there is a newer version.

## Files

- `index.html`, `style.css`, `app.js`: the screen, the rooms' buttons, care, shop and saving
- `cat.js`, `rooms.js`, `art.js`: the 3D cat, the rooms and the pictures
- `audio.js`: sounds, the copycat and reading aloud
- `games.js`, `learn.js`: the mini games and the lessons
- `update.js`, `sw.js`, `manifest.webmanifest`: installing, offline play and updates
- `android`, `.github`: the Android app and the steps that build it

Uses three.js (MIT licence) and the Grandstander typeface (SIL Open Font License).
