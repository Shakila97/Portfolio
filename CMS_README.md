# Portfolio CMS Documentation

## Overview

This portfolio website includes a built-in Content Management System (CMS) that allows you to manage:
- **Development Projects** - Your coding projects and applications
- **Design Showcase** - Your design work and creative projects
- **Achievements & Certifications** - Your professional certifications and achievements
- **Testimonials** - Client reviews and feedback

## Accessing the Admin Panel

1. Set `ADMIN_PASSWORD` and `SESSION_SECRET` in your `.env.local` (see `.env.example`)
2. Navigate to `/admin` in your browser (e.g., `http://localhost:3000/admin`)
3. Enter the admin password
4. You'll be redirected to the CMS dashboard

## Features

### Projects Management
- **Dual Mode**: Manage both Developer and Designer projects separately
- **Fields**:
  - Title
  - Category
  - Layout (tall, medium, short)
  - Description
  - Technologies (comma-separated)
  - Image URL
  - Live URL
  - GitHub URL
- **Operations**: Create, Read, Update, Delete (CRUD)

### Achievements Management
- **Fields**:
  - Title
  - Issuer
  - Date
  - Description
  - Category
  - Icon (emoji)
  - Certificate URL
  - Credential URL
- **Operations**: CRUD

### Testimonials Management
- **Fields**:
  - Name
  - Role
  - Company
  - Content
  - Rating (1-5 stars)
  - Avatar URL
  - Featured flag
- **Operations**: CRUD

## Data Storage

All content is stored in JSON files located in `/lib/data/`:
- `projects.json` - All project data
- `achievements.json` - All achievement data
- `testimonials.json` - All testimonial data

## API Endpoints

### Projects
- `GET /api/projects?mode=developer|designer` - Fetch projects
- `POST /api/projects` - Create new project
- `PUT /api/projects` - Update existing project
- `DELETE /api/projects?mode=developer|designer&id=<id>` - Delete project

### Achievements
- `GET /api/achievements` - Fetch all achievements
- `POST /api/achievements` - Create new achievement
- `PUT /api/achievements` - Update existing achievement
- `DELETE /api/achievements?id=<id>` - Delete achievement

### Testimonials
- `GET /api/testimonials` - Fetch all testimonials
- `POST /api/testimonials` - Create new testimonial
- `PUT /api/testimonials` - Update existing testimonial
- `DELETE /api/testimonials?id=<id>` - Delete testimonial

### Contact Form
- `POST /api/contact` - Sends a message from the site's contact form via
  [Resend](https://resend.com). Requires `RESEND_API_KEY` and `CONTACT_TO_EMAIL` to be
  set (see `.env.example`); returns 500 if unconfigured.

## Security

Admin login is protected by a password stored in the `ADMIN_PASSWORD` environment
variable, verified server-side against a signed, httpOnly session cookie (JWT, signed
with `SESSION_SECRET`). Session cookies expire after 8 hours. All mutating admin API
requests (`POST`/`PUT`/`DELETE` on `/api/projects`, `/api/achievements`,
`/api/testimonials`, and `/api/upload`) require both a valid session cookie and a
matching CSRF token (double-submit cookie pattern) — public `GET` requests remain
unauthenticated so the site itself can render.

This covers points 1–4 of what a from-scratch CMS needs for reasonable production
security (real auth, env-var secrets, single-admin access control, CSRF protection).
One item is still open by design, since it's a bigger, separate undertaking:

- **Real database** — content is still stored in flat JSON files under `/lib/data/`.
  This is fine for a single-admin personal site, but doesn't hold up under concurrent
  writes or scale. Migrating to a real database (e.g. SQLite via Prisma, or Postgres)
  is a good next step if that becomes a problem.

## Customization

### Changing the Admin Password

Set `ADMIN_PASSWORD` in your `.env.local` file (see `.env.example`) and restart the
dev server / redeploy. No code changes needed.

---

Happy content managing! 🎉
