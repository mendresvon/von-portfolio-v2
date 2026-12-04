# Blog Post Creation Guide

To add a new post to the blog, add a `.mdx` file to this folder using the rules below.

## 1. File Naming Convention
To support multilingual switching, every post must have a **shared slug** followed by the **language identifier**.

- File Syntax: `unique-slug.language.mdx`
- English version: `my-new-post.en.mdx`
- Traditional Chinese version: `my-new-post.zh-TW.mdx`

> [!IMPORTANT]
> Both versions **MUST** share the same base slug (`my-new-post`) so they function correctly as a single piece of content when switching languages.

## 2. Metadata (Frontmatter)
Every post must define its metadata at the very top of the file within triple dashes (`---`). Keep string fields on a single quoted line.

Required fields:
- `title`: Post headline
- `date`: Publish date (`YYYY-MM-DD`)
- `description` or `subtitle`: Short summary for the blog index and article header

Optional fields:
- `tags`: Array of topic tags, e.g. `["reflections", "taiwan"]`
- `image`: Path to the thumbnail / cover image (rendered at the top of the article page)
- `imageAlt`: Accessible alt text for the cover image
- `imageCaption`: Optional caption displayed beneath the cover image
- `imagePosition`: CSS `object-position` value (e.g. `"70% 42%"`) for cropping the thumbnail and cover frame

```markdown
---
title: "Your Post Title"
subtitle: "A short, catchy summary for the blog card and article header."
date: "2026-04-14"
image: "/images/blog/optional-featured.jpg"
imageAlt: "Description of the cover photo"
imageCaption: "Optional caption shown under the cover photo."
imagePosition: "50% 40%"
tags: ["reflections", "taiwan"]
---
```

## 3. Example Structure
```markdown
---
title: "Understanding Next.js 15"
date: "2026-04-14"
description: "Exploring the new features in Next.js 15 and how to migrate."
---

Your markdown/MDX content goes here...
```
