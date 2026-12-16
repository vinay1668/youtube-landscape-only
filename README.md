# Brainrot Off

![Extension icon](icons/icon-128.png)

You opened YouTube to follow a coding tutorial, look up an explanation, or learn a new skill. Brainrot Off keeps Shorts and vertical videos out of the way so you can get back to what you came for.

Brainrot Off runs locally in desktop Chrome and Brave and works with or without a YouTube sign-in.

## What it does

- Hides recognized Shorts shelves, cards, filters, and navigation entries across YouTube. This includes Home, search, subscriptions, recommendations, and channel tabs.
- Sends direct Shorts links to YouTube Home. A channel's Shorts tab redirects to that channel's landing page.
- Hides the video until its frame dimensions are available. Vertical and square videos stay hidden and pause even on regular watch pages. Vertical or square ads stay hidden while their timers run so you can reach the main video.

## Install on desktop

Use Chrome 126 or later, or an up-to-date Brave browser. Installing the extension from GitHub using the steps below is free.

1. Download `brainrot-off-1.0.2.zip` from the [latest GitHub release](https://github.com/vinay1668/youtube-landscape-only/releases/latest) and extract it. For the source, choose **Code → Download ZIP** on GitHub or clone the repository with Git.

   ```sh
   git clone https://github.com/vinay1668/youtube-landscape-only.git
   ```

2. Open `chrome://extensions` in Chrome or `brave://extensions` in Brave.
3. Turn on **Developer mode** and choose **Load unpacked**.
4. Select the folder that contains `manifest.json`, then refresh any open YouTube tabs.

Filtering starts automatically. After an update, click **Reload** on the extension card and refresh YouTube. Use the card's switch to disable it, or choose **Remove** to uninstall it. [Chrome's unpacked installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)

## What to expect

- Filtering uses YouTube's Shorts markers and the outer video frame. Landscape videos can still appear regardless of subject, including widescreen uploads with portrait footage inside the frame.
- YouTube changes its layouts over time. A new Shorts card or menu may need a filter update, and controls identified by their English label can differ in other languages.
- The native YouTube mobile app uses its own setting under **You → Settings → Time management → Shorts Feed limit**. The app offers a dismissible zero-minute limit. [YouTube Help](https://support.google.com/youtube/answer/16671528)

## How it works

| File | Purpose |
| --- | --- |
| [`manifest.json`](manifest.json) | Declares the Manifest V3 extension, its icons, site access, and the static ruleset. |
| [`shorts-routes.json`](shorts-routes.json) | Redirects supported Shorts URLs at the browser request layer. |
| [`youtube.css`](youtube.css) | Hides known Shorts elements and keeps video frames covered until their dimensions are checked. |
| [`youtube.js`](youtube.js) | Filters elements as YouTube adds or changes them, handles in-page navigation, and checks video dimensions. |
| [`icons/`](icons/) | Contains the original icon and the PNG sizes used by the browser. |

There is no install or build step for development. Load the checkout unpacked, edit the source, reload the extension, and refresh the YouTube tab.

### Manual testing

1. Search YouTube for a topic with Shorts results and check that regular videos remain visible.
2. Open a known `/shorts/VIDEO_ID` URL and a channel's `/shorts` tab. Confirm that the browser redirects to Home or the channel landing page, respectively.
3. Play a landscape video, then open a portrait or square video through a regular watch page. Check that the first plays and the second is hidden and paused. Navigate to another landscape video and check that normal playback resumes.

Report layout issues on [GitHub Issues](https://github.com/vinay1668/youtube-landscape-only/issues). Include the browser and version, extension version, YouTube page type, and steps to reproduce. A public example URL helps when one is available.

## Privacy policy

The extension processes YouTube page elements, link destinations, and video dimensions locally to decide what to hide or redirect. It does not collect, store, or transmit browsing activity, viewing history, account details, or other personal data. It contains no analytics, tracking, extension backend, or remotely loaded extension code. Normal visits and redirects still load YouTube, which handles those visits under its own privacy policy.

| Permission | Why it is needed |
| --- | --- |
| Access to `youtube.com`, `www.youtube.com`, and `m.youtube.com` | Lets the extension read the page and video dimensions on those sites and hide Shorts and non-landscape playback. |
| `declarativeNetRequestWithHostAccess` | Lets the browser redirect Shorts routes on the allowed YouTube hosts using the bundled rules. |

This is an independent extension for YouTube™. YouTube is a trademark of Google LLC.

## Publish to Chrome and Brave

Create the upload ZIP from a committed checkout. This includes only the extension runtime files, with `manifest.json` at the ZIP root.

```sh
mkdir -p dist
git archive --format=zip --output=dist/brainrot-off-1.0.2.zip HEAD -- \
  manifest.json shorts-routes.json youtube.css youtube.js \
  icons/icon-16.png icons/icon-32.png icons/icon-48.png icons/icon-128.png
unzip -l dist/brainrot-off-1.0.2.zip
```

1. Open the Chrome Web Store Developer Dashboard, turn on two-step verification on the publishing Google account, and complete the one-time US$5 developer registration if you are a new publisher. [Developer Dashboard](https://chrome.google.com/webstore/devconsole) · [Registration guide](https://developer.chrome.com/docs/webstore/register) · [Google's fee notice](https://storage.googleapis.com/support-kms-prod/pOoBimb6uEK6GBt3SJxVBoJf0tPzgI89q3yR#page=4)
2. Choose **Add new item** and upload the ZIP. Fill in the listing with a description, the 128 × 128 icon, at least one 1280 × 800 screenshot of the extension in use, and a 440 × 280 promotional tile. [Listing fields](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) · [Asset sizes](https://developer.chrome.com/docs/webstore/images)
3. Fill out **Privacy practices** using the permission purposes and data handling above. Use the public URL of this README's [privacy policy](#privacy-policy), set distribution to **Public**, and submit the item for review. [Privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [Submission guide](https://developer.chrome.com/docs/webstore/publish)
4. Once the listing is live, share the same Chrome Web Store URL with Chrome and Brave desktop users. Brave installs extensions directly from that store at no additional publisher cost. [Brave installation guide](https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave)

For updates, increase `version` in `manifest.json`, commit the changes, rebuild the ZIP, and upload it to the existing store item. Review commonly takes a few days and can take a few weeks. [Preparing an update](https://developer.chrome.com/docs/webstore/prepare) · [Review times](https://developer.chrome.com/docs/webstore/review-process#review-times)
