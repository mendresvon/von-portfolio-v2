# Von Mendres Portfolio

[![Live Demo](https://img.shields.io/badge/Live_Demo-00C7B7?style=for-the-badge&logo=vercel&logoColor=white)](https://von-mendres-portfolio.vercel.app/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

A bilingual portfolio and MDX blog built with Vite, React, and TypeScript. It supports English and Traditional Chinese and uses Framer Motion for page animations.

**Live Demo:** [von-mendres-portfolio.vercel.app](https://von-mendres-portfolio.vercel.app/)

---

## Features

- Languages: English and 繁體中文 using `react-i18next`
- Blog: Bilingual MDX posts compiled at build time with `@mdx-js/rollup`
- Animations: Scroll-triggered animations using Framer Motion
- Responsive layout: Mobile, tablet, and desktop support
- Static deployment: Outputs static HTML with per-route SEO/OpenGraph metadata and `404.html`

---

## Tech stack

| Category | Technologies |
|----------|-------------|
| **Bundler** | Vite 6 |
| **UI** | React 19 + React Router 7 |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS 4 |
| **Animations** | Framer Motion |
| **i18n** | react-i18next |
| **Blog** | MDX (`@mdx-js/rollup`) |
| **Icons** | react-icons |
| **Deployment** | Vercel |

---

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/mendresvon/von-portfolio-v2.git
cd von-portfolio-v2

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the site.

### Build and preview

```bash
npm run build
npm run preview
```

### Environment variables

Create `.env.local` (and configure in Vercel) to enable Formspree contact submissions:

```bash
VITE_FORMSPREE_URL="https://formspree.io/f/your-form-id"
```

---

## Project structure

```text
src/
├── main.tsx                # React mount, styles & BrowserRouter
├── App.tsx                 # Routes (/, /blog, /blog/:slug, 404) & i18n provider
├── pages/
│   ├── HomePage.tsx        # Main portfolio page
│   ├── BlogListPage.tsx    # Blog index (/blog)
│   └── BlogPostPage.tsx    # Blog post reader (/blog/:slug)
├── components/
│   ├── SiteShell.tsx       # Shared top meta bar, language switcher, footer & blog shell
│   ├── PortfolioNav.tsx    # Floating section dock with scrollspy
│   ├── WorkSection.tsx     # AI research & favorite projects
│   └── ContactSection.tsx  # Contact form & social links
├── data/
│   └── portfolio.ts        # Portfolio content, stack data, motion variants & copy
├── content/
│   └── posts/              # Bilingual .mdx blog posts
├── i18n/
│   ├── index.ts            # i18next config & useLanguage hook
│   └── locales/            # en.json and zh-TW.json
├── lib/
│   ├── blog.ts             # MDX post loader, filtering & date formatting
│   └── head.ts             # Document title & noindex meta helper
└── styles/
    ├── global.css          # Tailwind, design tokens, resets & shared shell
    ├── portfolio.css       # Home portfolio styles
    └── blog.css            # Blog index & article styles
```

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

Built by [Von Mendres](https://von-mendres-portfolio.vercel.app/)

</div>
