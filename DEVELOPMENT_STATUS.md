# Development Status

## Foundation

- Next.js frontend workspace added.
- JavaScript Express API workspace added.
- Prisma MySQL tenant and project schema foundation added.
- Public health and unauthenticated tenant guard API tests added.
- GitHub Actions aligned with the Wedding V2 stack.

## Shared Wedding Preview

- Added shared wedding rendering component for preview and public pages.
- Added draft save, preview token, publish, and public published-content API behavior.
- Added 30-day preview token lifecycle in preview storage.
- Added Prisma models for wedding project content and preview versions.
- Added dashboard editor, preview route, and published wedding route.

## Interactive Envelope

- Added eight configurable envelope designs.
- Added tenant-scoped envelope save and get API behavior.
- Added shared envelope opening component for preview and public pages.
- Added replay, reduced-motion, keyboard-accessible open control, and configurable envelope color/initials.

## Smart Guest RSVP

- Added validated preview and production RSVP submission API.
- Added preview RSVP isolation from production analytics.
- Added Guest and GuestRSVP database models.
- Added tenant-authorized RSVP analytics endpoint.
- Added post-envelope RSVP form for guests and preview simulation.

## Smart Guest Management

- Added tenant-authorized guest CRUD, search, filtering, import, and CSV/Excel export APIs.
- Added mobile guest roster controls to the tenant dashboard.
