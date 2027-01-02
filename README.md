# Reel Caption Formatter

Write a caption once and get it ready to paste: tidy line breaks, your saved hashtag sets at the end or in the first comment, and a check against each platform's character and hashtag limits. Counts Malayalam, Arabic and emoji the way people see them.

**Live demo:** https://itsmefaijas.github.io/reel-caption-formatter/

## Features

- Cleans extra spaces and blank lines; optional invisible character to keep empty lines
- Moves hashtags from the text to the end, removes duplicates, or puts them in the first comment
- Saved hashtag sets (stored in your browser)
- Limits for Instagram (2,200 characters, 30 hashtags), TikTok, YouTube Shorts title, Facebook, X and LinkedIn
- Preview of what shows before "… more"
- Bold, bold sans and italic letters for a heading word (with an accessibility note), and a button to turn them back into plain letters
- Opening-line check with a score and tips (length, a number, a question, speaking to "you", no hashtags)
- Every platform at once: Instagram, TikTok, Facebook and LinkedIn in full, a short YouTube Shorts title and a trimmed X post, each with its own copy button
- Warns about very generic hashtags (#fyp, #love) that rarely help a small account
- Templates for tips lists, stories, offers and questions; an emoji bar; numbers to 1️⃣ 2️⃣ 3️⃣
- Saved drafts on your device

## Use the library

```js
const Caption = require('./caption.js');
const { caption, comment } = Caption.build({ body: 'Tips #cars', tags: ['oman'], extractTags: true });
Caption.check(caption, comment, 'instagram');
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
