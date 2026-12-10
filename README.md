# Shedfactory — shedfactory.co

Website for Shedfactory Limited: a digital creative agency and product studio. Built with **Next.js 15 (App Router)**, React 19 and TypeScript, with MongoDB for contact messages and newsletter subscribers.

## What's on the site

| Route | Page |
| --- | --- |
| `/` | Home — hero, products, services, startup offer, process, work, testimonials, FAQ |
| `/about` | Story, values, products, testimonials |
| `/products` | Shed.ng, Diner.ng, Glee.ng, Found.ng, Haulage.ng, 74 Tribe Studios, CareShed, EduInsight overview |
| `/products/[slug]` | Individual product pages (`shed`, `diner`, `glee`, `found`, `haulage`, `74-tribe`, `careshed`, `eduinsight`) |
| `/services` and `/services/[slug]` | Brand strategy, web & app development, UI/UX, digital marketing, content |
| `/advisory` | Shedfactory Advisory — the IT consulting arm (strategy, social media, procurement, cloud, security, fractional CTO), with a consultation form |
| `/startups` | Venture building for founders and companies, with an idea-submission form |
| `/work` | Portfolio |
| `/contact` | Contact form, offices, WhatsApp, email |
| `/videos` | Product videos (also on the home page and each product's page) |
| `/blog` and `/blog/[slug]` | Blog (posts are markdown files in `content/blog/`), RSS at `/blog/rss.xml` |
| `/quiz` | People Framework quiz: Self quiz and Peer view (360). Collects basic details, saves results and emails them |
| `/admin` | Messages, quiz results and subscribers (basic auth) |

Old Express URLs (`/brand-strategy`, `/web-development`, `/ui-ux`, `/digital-marketing`, `/content`, `/portfolio`, `/case-studies`) permanently redirect to their new homes.

## People Framework quiz

`/quiz` has two tabs. **Self quiz**: 22 forced choices; before the result, people give their name, email and (optionally) organisation, role, sector, country and phone, and tick consent. **Peer view (360)**: colleagues rate someone and get a code (optionally emailed to that person); the person pastes their own code and colleagues' codes into Compare. Results are saved in the `quizresults` collection, listed in `/admin`, and emailed. Questions, scoring and answer codes live in `src/lib/people-framework.ts`; never reorder or remove a question's options, or old codes will decode wrongly. Email templates are in `src/lib/quiz-emails.ts`.

## Editing content

Almost all copy — products, services, Advisory, portfolio, testimonials, FAQs, stats, contact details — lives in **`src/lib/content.ts`**. Edit it there and every page updates. Styles are in `src/app/globals.css`.

## Writing a blog post

1. Copy `content/blog/_TEMPLATE.md` to a new file, e.g. `content/blog/my-new-post.md`. The file name becomes the URL (`/blog/my-new-post`).
2. Fill in the `title`, `description`, `date`, `author` and `tags` at the top, then write the post in Markdown.
3. Commit and push. The post appears on `/blog`, the home page, the sitemap and the RSS feed.

Set `cover:` to a 1200×630 photo (e.g. one you add under `public/assets/images/blog/`); it's used as the post's cover and its share image. Without one, the default blog photo is used. Posts dated in the future stay hidden until that day (checked hourly). Files starting with `_` are never published.

## Adding a video

1. Put the MP4 in `public/videos/` (H.264/AAC; run `ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4` so it starts playing quickly) and a poster JPG beside it.
2. Add an entry to `videos` in `src/lib/content.ts` (title, description, file paths, duration, and the product slug if it's about a product).
3. To show it on a product's page, set `video:` on that product to the video's slug.

Keep files small (a few MB). For long or large videos, host on YouTube or a CDN and point `src` there instead.

## Share previews (Open Graph)

Every page has its own Open Graph and Twitter tags (title, description, URL, image) via `pageMeta()` in `src/lib/seo.ts`. Share images are real photos, 1200×630, in `public/og/`:

- Products use each product's own share artwork (Glee, Haulage, 74 Tribe), frames from its promo video (Diner, EduInsight), a photo (Shed, Found), or the product's logo on a phone photo (CareShed) — sources in `scripts/og-sources/`
- Site and service pages use the site's photos with a small Shedfactory logo

To change one, swap the source photo and run `python3 scripts/make-og.py` (needs Pillow), or simply replace the file in `public/og/` with your own 1200×630 JPG.

## Running locally

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

## Environment variables

| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | Same MongoDB database the Express site used (collections `contacts`, `subscribers`) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Required for `/admin`. If either is missing, admin stays locked. |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | Google reCAPTCHA v3 keys for the contact, startup, Advisory and newsletter forms. If unset, forms work without the check. |
| `RECAPTCHA_MIN_SCORE` | Optional. Lowest score accepted, 0.0–1.0 (default 0.5). Lower it if real visitors get blocked. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Email account used to send quiz results (Hostinger: `smtp.hostinger.com`, port `465`). Without `SMTP_USER`/`SMTP_PASS`, results are still saved and shown, but not emailed. |
| `MAIL_FROM`, `MAIL_REPLY_TO` | Optional sender name/address and reply-to for quiz emails (default reply-to `stanley@shedfactory.co`) |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 Measurement ID (`G-…`). Adds the GA tag to every page and sends quiz and form events (`quiz_start`, `quiz_complete`, `quiz_compare`, `share`, `generate_lead`, `sign_up`, `quiz_result_recover`). Never sends names or emails. Empty = analytics off. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and the sitemap (default `https://shedfactory.co`) |

## Deploying

Works on Vercel out of the box: import the repo, set the environment variables above, deploy. On a VPS: `npm run build && npm start` behind a reverse proxy.
