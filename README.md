# 🚀 Hollali Portfolio

Personal portfolio of Hollali Kelvin ([hollali.dev](https://hollali.dev)): projects, blog, and resume built with Next.js, TypeScript, Tailwind CSS, Sanity CMS, and Framer Motion.

![Next.js](https://img.shields.io/badge/Next.js-13+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-4.5+-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.0+-06B6D4?style=flat-square&logo=tailwindcss)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-Latest-FF0055?style=flat-square&logo=framer)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

### 🎨 **Design & UI**

- **Fully Responsive** - Seamlessly adapts to all screen sizes
- **Interactive 3D Globe** - Customer locations on every continent around a HQ marker, with click-to-fly, clustering when zoomed out, day/night textures, and keyboard controls
- **Interactive 3D Computer** - Selected-work preview on a 3D monitor: click the screen or keyboard to change screenshots, double-click to open the project, idle auto-rotate, opt-in zoom, and arrow-key / typing easter eggs
- **Interactive 3D Laptop** - Projects page renders web projects as a standalone gaming laptop in 3D: aspect-preserved screenshots on screen, animated RGB keyboard/underglow with mode cycling, spinning fans, an in-screen details terminal, and orbit controls
- **Dark/Light Mode** - Toggle between themes with smooth transitions
- **Modern Design** - Clean, minimalist interface with attention to detail
- **Accessibility First** - WCAG compliant with keyboard navigation support
- **Responsive Blog Reader** - Wide desktop layout with sticky table of contents, capped prose measure, code blocks with copy buttons, and full-width related posts; collapses to a single column on small screens

### ⚡ **Performance & Tech**

- **Next.js 13+** - Latest features with App Router
- **TypeScript** - Type-safe development experience
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth, performant animations
- **Sanity CMS** - Projects and blogs managed in Sanity, with 60-second ISR and webhook-triggered revalidation
- **SEO Optimized** - Meta tags, structured data, and sitemap generation

### 🔧 **Developer Experience**

- **Component-Based** - Modular and reusable architecture
- **Easy Customization** - Well-documented configuration options
- **Hot Reload** - Instant development feedback
- **Type Safety** - Full TypeScript integration

---

## 🚀 Quick Start

### Prerequisites

Ensure you have the following installed:

- **Node.js** (v20 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/hollali/HollaliKelvin.git
   cd HollaliKelvin
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development server**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open in browser**

   Navigate to [http://localhost:3000](http://localhost:3000) to see your portfolio in action! 🎉

---

## 📁 Project Structure

```
hollalikelvin/
├── src/
│   ├── app/             # App Router pages, layouts, and API routes
│   │   ├── api/         # Contact, newsletter, Sanity data, revalidation
│   │   └── components/  # Shared UI components
│   ├── contents/        # Client-side data helpers (call the API routes)
│   ├── lib/             # Image URL and small helpers
│   ├── sanity/          # Sanity client, GROQ queries, and schemas
│   └── types/           # TypeScript type definitions
├── public/              # Static assets
├── sanity.config.ts     # Studio configuration (/studio basePath)
└── netlify.toml         # Netlify build command and cache headers
```

---

## 🎭 Animations

Hollali leverages **Framer Motion** for smooth, engaging animations:

### Available Animation Types

- **Page Transitions** - Smooth navigation between pages
- **Scroll Animations** - Elements animate as they enter viewport
- **Hover Effects** - Interactive micro-animations
- **Loading States** - Skeleton loaders and spinners
- **Gesture Recognition** - Swipe and drag interactions

### Example Animation Usage

```tsx
import { motion } from 'framer-motion'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

<motion.div variants={fadeInUp}>
  Your content here
</motion.div>
```

---

## 🧩 Key Components

### Core Components

- **`Header`** - Navigation with theme toggle
- **`Hero`** - Landing section with animated introduction
- **`About`** - Personal information and skills showcase
- **`Projects`** - Portfolio projects with filtering; web projects render as a standalone 3D gaming laptop and mobile projects as an interactive iPhone mockup
- **`Blog`** - Responsive article listing and post pages with a 3-column desktop reading layout (sticky TOC, centered prose, share/meta rail), related posts, a sticky progress bar, and tag filtering (click a tag or open `/blogs?tag=...`)
- **`Contact`** - Contact form with validation
- **`Footer`** - Social links and additional navigation
- **`GlobeScene`** - Interactive `react-globe.gl` customer globe (drag to rotate, scroll to zoom, click a city to fly to it, arrow keys / `+` `-` / `R` / `D` shortcuts)
- **`SelectedWorkScene`** - 3D computer preview for selected work: click the monitor or keyboard to change screenshots, double-click to open the project link, HUD with prev/next counter, power, zoom, and camera reset, idle auto-rotate, crossfading screens, and arrow-key navigation (type `open` for the easter egg)

### UI Components

- **`Button`** - Customizable button variations
- **`Card`** - Flexible content containers
- **`Modal`** - Overlay dialogs and popups
- **`Form`** - Input fields with validation
- **`ThemeToggle`** - Dark/light mode switcher
- **`TableOfContents`** - Blog TOC with active-section tracking, progress counter, and nested headings
- **`ProjectPhone`** - Interactive iPhone mockup for mobile projects: Apple-style lock screen (tap or swipe up to unlock), home screen with app grid, a working power button (screen off / wake), app screens that open over the home screen, a full-screen screenshot viewer for project images, and an interactive terminal (`help`, `ls`, `cat`, `stack`, `github`, `demo`, `clear`, `exit`). Glass/bezel frame and pointer tilt, disabled with `prefers-reduced-motion`
- **`ProjectLaptop`** - Standalone 3D gaming laptop for web projects with labeled keycaps (QWERTY rows, WASD highlighted), animated RGB keyboard modes, spinning fans, an in-screen details terminal, and click-to-open project links
- **`ImageCarousel`** - Auto-advancing project images with full manual control: swipe/drag (touch, pen, mouse), prev/next arrows, dot indicators, pause/resume, and arrow-key navigation
- **`BlogMetaBar`** - Sticky post bar with reading progress, copy link, and back-to-top
- **`CopyButton`** - Copies code blocks to the clipboard

---

## 🔧 Configuration

### Customizing Content

Projects and blog posts are Sanity documents, not local files. Add or edit them in Sanity Studio and publish; the document schemas live in `src/sanity/schemas/`. Published content appears within 60 seconds (or instantly when the webhook below is configured).

Projects are fetched via `fetchProjects()` in `src/sanity/data.ts` and exposed to client components through `/api/sanity/projects`. Blogs use `/api/sanity/blogs`.

### Sanity Webhook (instant updates)

Create a webhook in Sanity (**API → Webhooks**) that fires on create, update, and delete of `project` and `blog` documents:

- **URL**: `https://<your-domain>/api/revalidate`
- **HTTP headers**: `x-webhook-secret: <SANITY_REVALIDATE_SECRET>`

The endpoint calls `revalidatePath('/', 'layout')`, so the next request serves fresh content. Requests without a matching secret are rejected with `401`.

A second webhook drives the newsletter (see below):

- **URL**: `https://<your-domain>/api/newsletter/send`
- **Trigger**: create and update
- **Filter**: `_type == "blog"`
- **Projection**: `{ _type, "slug": slug.current }`
- **Include drafts**: off
- **HTTP headers**: `x-webhook-secret: <SANITY_REVALIDATE_SECRET>`

### Email (Resend)

The contact form (`/api/contact`) and newsletter (`/api/newsletter`) send email through [Resend](https://resend.com).

- **Locally**: set `RESEND_API_KEY` and `CONTACT_EMAIL` in `.env.local`, then restart the dev server (env changes are not hot-reloaded). `.env.local` is gitignored, so keys never reach the repo.
- **Production**: add the same variables in Netlify (**Site configuration → Environment variables**). Without a key the routes run in demo mode and report success without sending anything.
- **Sending domain**: `hollali.dev` is verified in Resend, so `NEWSLETTER_FROM` and the contact route send from that domain (`hello@` and `contact@`). Without a verified domain, mail can only be delivered to the Resend account owner's address.
- **Deliverability**: `_dmarc.hollali.dev` currently publishes `v=DMARC1; p=none;`. After watching reports for a while, tighten it to `p=quarantine`. Adding a `rua=` address to that record gives you aggregate reports.

### Newsletter

Subscribing is a **double opt-in** flow:

1. `POST /api/newsletter` validates the address and emails a confirmation link (signed HMAC token, valid 24 hours). No contact is created yet.
2. `GET /api/newsletter/confirm?token=...` verifies the token, adds the email to a Resend audience named **Portfolio Subscribers** (created on first use), and sends the welcome email. Already-subscribed addresses are left alone; unsubscribed ones are re-subscribed.

Both endpoints are rate limited. The response is intentionally identical whether or not an address is already subscribed, so the endpoint cannot be used to enumerate the list.

`/api/newsletter/send` is the webhook endpoint for new blog posts. It looks the post up in Sanity, renders the email, and sends a Resend broadcast to the audience. Each broadcast is named `Blog: <slug>`, which acts as an idempotency key so re-publishing a post never emails subscribers twice (it walks every page of broadcasts, not just the first 100).

`/api/webhooks/resend` receives Resend events (Svix-signed). Hard bounces and complaints mark the contact as unsubscribed.

- **Preview without sending**: `POST /api/newsletter/send?dryRun=1` with the webhook header and a body like `{ "slug": "<post-slug>" }` returns the rendered subject, HTML, and text instead of sending.
- **Resend webhook setup**: in Resend, add a webhook for `email.bounced` and `email.complained` pointing at `https://<your-domain>/api/webhooks/resend`, then put its signing secret (`whsec_...`) in `RESEND_WEBHOOK_SECRET`.
- **Env vars**: `RESEND_API_KEY`, `NEWSLETTER_FROM`, `NEWSLETTER_CONFIRM_SECRET`, `RESEND_WEBHOOK_SECRET`, `SANITY_REVALIDATE_SECRET`, and optionally `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (shared rate limiting) and `SENTRY_DSN` (error reporting).
- Email templates live in `src/emails/terminal-email.tsx` (React Email).

### Styling

- **Colors** - Tailwind v4 theme variables live in `src/app/globals.css`
- **Fonts** - Update font imports in `src/app/globals.css`
- **Components** - Customize in `src/app/components/`

### SEO & Meta

Page metadata is defined with Next.js `metadata` exports in `src/app/layout.tsx` and each page. Set `NEXT_PUBLIC_SITE_URL` for canonical URLs, the sitemap, the RSS feed, and newsletter confirmation links.

Open Graph / Twitter card images are rendered on demand by `/api/og` (`?title=` customizes the text), which is referenced from the root metadata and blog post metadata.

Google Search Console site verification is served from `public/google2e9719c9585ab664.html` (HTML file method); keep that file in place after verifying, and submit `https://<your-domain>/sitemap.xml` in Search Console.

---

## 🔌 API Routes

| Route                    | Purpose                                      |
| ------------------------ | -------------------------------------------- |
| `/api/sanity/projects`   | Published Sanity projects (`?featured=true` supported) |
| `/api/sanity/blogs`      | Published Sanity blogs (`?slug` / `?tag` supported) |
| `/api/og`                | Generated Open Graph image (`?title=` optional, edge runtime) |
| `/api/revalidate`        | Webhook endpoint for on-demand revalidation  |
| `/api/contact`           | Contact form delivery via Resend             |
| `/api/newsletter`        | Newsletter signup                            |
| `/api/newsletter/send`   | Webhook endpoint that emails new blog posts   |

Sanity API routes send `Cache-Control: no-store`, so client-side refreshes always see published changes.

---

## 📦 Available Scripts

| Command              | Description               |
| -------------------- | ------------------------- |
| `npm run dev`        | Start development server  |
| `npm run build`      | Build for production      |
| `npm start`          | Start production server   |
| `npm run lint`       | Run ESLint                |
| `npm run type-check` | Run TypeScript checks     |
| `npm test`           | Run unit tests + Playwright tests |
| `npm run test:unit`  | Run Vitest unit tests     |
| `npm run test:e2e`   | Run Playwright tests (smoke + carousel) |

---

## 🌐 Deployment

### Netlify (this project)

Pushes and pull requests to `main` run `.github/workflows/ci.yml` (type check, lint, production build, Playwright smoke tests). When CI succeeds on `main`, `.github/workflows/deploy.yml` triggers a Netlify production build through the Netlify API. Netlify runs `npm run build` from `netlify.toml` with its Next.js runtime, which is required for API routes, ISR, and webhook revalidation. Do **not** upload `.next/` as a static publish directory — that breaks those features.

One-time setup:

1. Connect the GitHub repository to the Netlify site so triggered builds have a Git source.
2. In **GitHub → Settings → Secrets and variables → Actions**, add either:
   - `NETLIFY_BUILD_HOOK_URL` — a Netlify build hook URL (simplest), **or**
   - both `NETLIFY_AUTH_TOKEN` (personal access token) and `NETLIFY_SITE_ID` (project ID).
   
   Until one of these is set, the deploy workflow skips the trigger with a warning instead of failing (Netlify's own Git integration may still deploy on push).
3. Set these environment variables in Netlify (**Site configuration → Environment variables**):
   - `NEXT_PUBLIC_SANITY_PROJECT_ID`
   - `NEXT_PUBLIC_SANITY_DATASET`
   - `NEXT_PUBLIC_SITE_URL`
   - `SANITY_REVALIDATE_SECRET` (must match the Sanity webhook header)
   - `RESEND_API_KEY`, `CONTACT_EMAIL`, `NEWSLETTER_FROM`, `NEWSLETTER_CONFIRM_SECRET`, and `RESEND_WEBHOOK_SECRET` (for the contact form and newsletter)
   - optional: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SENTRY_DSN`

### Vercel

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Configure the same environment variables
4. Add the Sanity webhooks pointing to `https://<your-domain>/api/revalidate` and `https://<your-domain>/api/newsletter/send`

---

## 🎨 Customization Guide

### Adding New Sections

1. Create component in `src/app/components/`
2. Add it to the relevant page under `src/app/`
3. Configure routing if needed
4. Add animations and styling

### Theme Customization

```css
/* src/app/globals.css */
:root {
  --terminal-accent: #00ff41;
}
```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and conventions
- Add TypeScript types for new features
- Test your changes thoroughly
- Update documentation as needed

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙋‍♂️ Support & Contact

- **GitHub Issues** - [Report bugs or request features](https://github.com/hollali/hollali.dev/issues)
- **Email** - [dheztinykartel@gmail.com](mailto:dheztinykartel@gmail.com)
- **Website** - [https://hollali.dev](https://hollali.dev)
- **Twitter** - [@hollali](https://twitter.com/h_ollali)

---

## 🌟 Acknowledgments

- **Next.js Team** - For the amazing React framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Framer Motion** - For smooth animations
- **Vercel** - For seamless deployment platform

---

<div align="center">

**⭐ Star this repo if you found it helpful!**

Made with ❤️ by [Hollali](https://github.com/hollali)

</div>
