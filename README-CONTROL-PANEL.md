# Connecting the Control Panel to Your Real Site

This package adds a live control panel to your **actual** masar-bus.com site —
the bilingual one you customized yourself. Nothing about your design, layout,
or existing images was touched. Here's exactly what changed and how to deploy it.

## What's in this package

```
index.html                    ← your file, with a few small additions (see below)
assets/config.js              ← replaced: now loads content live instead of being static
assets/config.default.json    ← new: a snapshot of your current content, used as a fallback
admin.html                    ← new: the control panel
functions/                    ← new: the API that powers live editing (Cloudflare Pages Functions)
```

**Not included:** your `assets/images/` folder. Keep it exactly as it is — nothing
in this package needs you to re-upload a single image.

## What changed in `index.html` (small, safe additions only)

- Added `id` attributes to a handful of existing elements (phone/email links,
  social icons, the 4 stat numbers) so the control panel can update them.
  No visual change.
- Added one small floating WhatsApp button (hidden until you set a WhatsApp
  number in the panel).
- The very last two lines that used to run immediately (`applyImages();
  applyLang('ar');`) now wait for the content to finish loading first, plus a
  new `applyExtras()` call that fills in contact info, social links, and stat
  numbers from the panel. Everything else in your file — every style, every
  layout, every animation — is untouched.

## Deploy steps

1. **Merge these files into your project**, keeping your existing `assets/images/` folder as-is:
   - Replace your `index.html` with the one in this package
   - Replace your `assets/config.js` with the one in this package
   - Add `assets/config.default.json`
   - Add `admin.html`
   - Add the whole `functions/` folder

2. **Push/upload to Cloudflare Pages** the same way you already do.

3. **Create a KV namespace**: Cloudflare dashboard → Workers & Pages → KV → Create namespace (e.g. `masar-content`).

4. **Bind it to your Pages project**: your project → Settings → Functions → KV namespace bindings → add variable name `CONTENT_KV` → select the namespace you created. Do this for Production (and Preview if you use it).

5. **Set your admin password**: your project → Settings → Environment variables → add `ADMIN_PASSWORD` (mark as Secret) → redeploy once so Functions pick it up.

6. **Fix the domain connection**: right now `masar-bus.com` points to GoDaddy's
   placeholder page, not this Cloudflare Pages project. In Cloudflare DNS for
   masar-bus.com, add/point the domain to your Pages project (Custom domains
   tab inside the Pages project → Add masar-bus.com), and in GoDaddy make sure
   the domain's nameservers or DNS records point to Cloudflare instead of
   GoDaddy's own hosting. This is a separate step from the control panel —
   happy to walk through it if you'd like.

7. Go to `https://masar-bus.com/admin.html`, log in, and start editing.

## What you can edit

- Logos (header + footer)
- Hero image and "Why Choose Us" background image
- Phone, WhatsApp, email, LinkedIn, X/Twitter, Instagram
- The 4 hero stat numbers
- All Arabic text and all English text (44 fields each, grouped by section)
- The 6 services (bilingual title + description)
- The 4 "Why Choose Us" points (bilingual)
- The 5 projects (bilingual title/subtitle + photo)
- The 3 news items (bilingual headline + optional photo)
- The 15 partner logos (add/remove)

Click **Save Changes** to publish — nothing goes live until you do.

## If Functions/KV aren't set up yet

The site keeps working normally — `assets/config.js` automatically falls back
to `assets/config.default.json` (your current content, frozen as a snapshot)
if the API isn't reachable. Only `admin.html` requires the KV + password setup
to actually save changes.
