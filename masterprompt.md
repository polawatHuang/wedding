# WEDDING CELEBRATION SAAS
# MASTER DEVELOPMENT PROMPT V2
## WOW FACTOR + SMART GUEST + LIVE GAME + PHOTO WALL + CUSTOM SUBDOMAIN

You are continuing development of the existing Wedding Celebration SaaS platform.

Your task is to upgrade the original V1 specification into V2.

Do not remove or break existing functionality.

Preserve all previous requirements:
- Next.js + TypeScript
- Vercel frontend
- Node.js + Express REST API
- Atom Hosting + Plesk backend
- MySQL + Prisma ORM
- LINE Login
- Slip2Go QR Payment
- MiniMax AI 3.1 Flash
- Multi-tenant SaaS
- Admin Dashboard
- Customer Dashboard
- Wedding E-Card Builder
- Quiz Game
- Random Name Game
- Bingo Game
- SEO CMS
- Customization system
- Admin Api edit page (MINIMAX api, LINE API, Slip2go API)

All new features must be implemented as real production functionality.

---

# 1. NEW CORE PRODUCT VISION

Transform Wedding Celebration SaaS into an all-in-one wedding experience platform.

The platform must cover the entire wedding experience:

BEFORE WEDDING
- Create digital wedding invitation.
- Customize wedding website.
- Send invitations.
- Track RSVP.
- Manage guests.
- Share QR codes.

DURING WEDDING
- Control all wedding games.
- Run live multiplayer quizzes.
- Draw random names.
- Play Bingo.
- Collect guest photographs.
- Display live photo wall.

AFTER WEDDING
- Review attendance.
- Download guest photographs.
- View game results.
- Export guest information.
- Preserve wedding memories.

The product must deliver a premium experience on both mobile and desktop.

# 2. WOW FEATURE 1: WEDDING PREVIEW SIMULATOR

Build a fully interactive Wedding Preview Simulator.

The customer must be able to preview the wedding website as if it were already published.

## Preview Modes

1. Mobile Preview.
2. Desktop Preview.
3. Tablet Preview.
4. Fullscreen Preview.
5. Guest Experience Preview.
6. Interactive Animation Preview.

## Mobile Simulator

Display a realistic smartphone frame.

Inside the frame, render the actual wedding website.

Support:
- Scrolling.
- Touch interaction.
- Opening envelope.
- Countdown.
- Gallery.
- RSVP.
- Buttons.
- Music controls.
- Navigation.
- Animations.

Provide device presets:
- iPhone-style viewport.
- Android-style viewport.
- Custom responsive viewport.

The preview must use the same rendering components and configuration as the actual published website.

Do not create a separate fake preview implementation.

## Live Preview

When the customer edits:
- Names.
- Wedding date.
- Images.
- Colors.
- Typography.
- Sections.
- Animations.
- Background.
- Game settings.

The preview must update immediately.

Implement a reliable state synchronization mechanism.

Support:
- Autosave.
- Unsaved change indicators.
- Preview refresh.
- Restore previous version.
- Publish confirmation.

## Guest Simulation

Add a button:

"ทดลองเข้าชมในมุมมองของแขก"

When clicked, simulate the real guest experience.

The customer should be able to:
- Open the wedding invitation.
- View the envelope.
- Read wedding details.
- Submit a test RSVP.
- Explore the gallery.
- Open games.

Test RSVP submissions must never contaminate actual guest statistics.

Use an isolated preview/test mode.

---

# 3. WOW FEATURE 2: SMART GUEST MANAGEMENT

Create a complete wedding guest management system.

This feature must integrate directly with the Wedding E-Card RSVP.

## RSVP Form

Allow customers to customize:

- Form title.
- Welcome message.
- Guest name.
- Phone number (optional).
- Email (optional).
- Attendance confirmation.
- Number of attendees.
- Guest category.
- Meal preferences.
- Dietary restrictions.
- Additional notes.
- Custom questions.

Attendance choices:
- Attending.
- Not Attending.
- Maybe / Pending.

Allow customers to add or remove custom fields.

## Smart Guest Dashboard

Create a dashboard with:

- Total invited guests.
- Total confirmed.
- Total declined.
- Pending responses.
- Total accompanying guests.
- Actual expected attendance.
- Response rate.

Provide attractive charts and summary cards.

## Guest Management

Admin and customers with appropriate permissions can:

- View guest list.
- Search guests.
- Filter by attendance.
- Edit guest details.
- Delete guest records.
- Add guests manually.
- Import guest lists.
- Export Excel.
- Export CSV.
- Send invitation links.
- Generate individual guest QR codes.

Guest QR codes must support secure check-in.

## RSVP Analytics

Track:
- RSVP submission date.
- Attendance status.
- Guest count.
- Guest category.
- Invitation source.
- Check-in status.

Display attendance reports.

## Wedding Check-in System

Build a mobile-friendly check-in interface.

Workflow:

1. Guest arrives.
2. Staff scans QR code.
3. System validates invitation.
4. Guest information appears.
5. Staff confirms check-in.
6. Dashboard updates instantly.

Prevent duplicate check-ins unless an authorized admin overrides them.

Support manual name search as a fallback.

## Real-time Dashboard

When guests submit RSVP or check in, update the customer dashboard.

Use WebSocket where supported and polling fallback otherwise.

Ensure tenant isolation and protect personal information.

---

# 4. WOW FEATURE 3: LIVE WEDDING GAME CONTROL

Build a unified Game Control Center.

The bride and groom must be able to control all wedding games from one mobile device.

## Control Center

Create a dedicated page:

/dashboard/projects/:projectId/live-control

Display four game control cards:

1. Quiz Game
2. Random Name Game
3. Bingo Game
4. Guest Photo Wall

Each card must show:
- Game status.
- Current session.
- Number of participants.
- Start / Stop.
- Pause / Resume.
- Reset.
- Open public screen.
- Generate QR code.

## Host Mode

The host can:
- Start games.
- Pause games.
- Resume games.
- End games.
- Skip questions.
- Draw numbers.
- Pick winners.
- View live scores.
- Display leaderboards.

All control operations must be authorized on the backend.

## Big Screen Mode

Build a special public display interface for TVs and projectors.

Route:

/live/:sessionCode

Requirements:
- Fullscreen landscape layout.
- Large typography.
- High contrast.
- Beautiful animations.
- Live participant count.
- Current question.
- Countdown timer.
- Leaderboard.
- Winner celebration.

The public screen must not expose host controls.

## Mobile Host Mode

Optimize the control panel for mobile.

Use:
- Large touch targets.
- Bottom navigation.
- Clear action buttons.
- Confirmation before destructive operations.
- Real-time status indicators.

## Synchronization

All game sessions must have:
- Unique session identifiers.
- Host authorization.
- Participant authentication or secure session tokens.
- Event validation.
- Duplicate request protection.
- Session expiration.
- Activity history.

Support concurrent game participants.

---

# 5. WOW FEATURE 4: WEDDING GUEST PHOTO WALL

Build an interactive Wedding Photo Wall.

This feature allows wedding guests to upload photographs directly from their smartphones.

## Guest Experience

Create a public page:

/w/:slug/photos

Display:
- Wedding branding.
- Couple names.
- Wedding date.
- Beautiful gallery.
- Upload button.
- Upload instructions.

Guest workflow:

1. Scan the wedding QR code.
2. Open the Photo Wall.
3. Select photographs or take a photo.
4. Add an optional caption.
5. Submit photographs.
6. See upload confirmation.

Guest uploads must not require account registration.

Use secure upload tokens or project-specific upload permissions.

## Photo Upload

Support:
- JPG.
- JPEG.
- PNG.
- WEBP.
- HEIC where conversion support is available.

Implement:
- File size limits.
- Image validation.
- Image compression.
- Thumbnail generation.
- EXIF metadata removal where appropriate.
- Upload progress.
- Duplicate detection.
- Abuse protection.
- Rate limiting.

Do not permit arbitrary executable files.

## Customer Photo Dashboard

Create a dedicated gallery management interface.

Customers can:
- View all photographs.
- Approve photographs.
- Reject photographs.
- Delete photographs.
- Feature selected photographs.
- Add captions.
- Download individual images.
- Download approved albums.
- Filter by upload date.

Default behavior:

All guest-uploaded photos enter PENDING_REVIEW status.

Only approved photographs appear on the public Photo Wall.

Allow the couple to enable automatic publication as an explicit optional setting.

## Live Photo Wall

Build an animated gallery for displaying on a TV or projector.

Features:
- Live approved-photo updates.
- Masonry layout.
- Slideshow mode.
- Fullscreen.
- Smooth transitions.
- New-photo animation.
- Optional captions.
- QR code for uploading.

Add a configurable refresh interval.

## Storage Management

Every project must have:
- Storage quota.
- Used storage.
- Remaining storage.
- Upload count.
- Retention policy.

Provide download and deletion controls.

Do not assume unlimited file storage.

Require customer consent and provide guest-facing privacy information.

---

# 6. WOW FEATURE 5: INTERACTIVE ENVELOPE OPENING

This is the signature visual experience of the platform.

Every wedding invitation template must support an optional interactive opening experience.

## Envelope Library

Create at least 8 envelope designs:

1. Luxury Champagne.
2. Classic Ivory.
3. Romantic Pink.
4. Floral Garden.
5. Modern Minimal.
6. Royal Gold.
7. Chinese Red.
8. Premium Black.

Each design must be fully customizable.

## Customization

Allow customers to edit:
- Envelope color.
- Envelope texture.
- Wax seal.
- Initials.
- Couple names.
- Decorative elements.
- Background.
- Opening animation.
- Sound effect.
- Transition speed.

## Opening Animation

When a guest visits the wedding URL:

1. Display the envelope.
2. Show couple names.
3. Show a subtle invitation message.
4. Display an interactive OPEN button.
5. Animate the envelope flap.
6. Reveal the invitation card.
7. Transition into the wedding website.
8. Start optional background music only after user interaction.

Use Framer Motion and CSS 3D transforms.

Support:
- Touch.
- Mouse.
- Keyboard accessibility.
- Reduced motion settings.

Animations must work on mobile devices without causing performance issues.

Provide an option to skip the animation.

## Editor Preview

Allow customers to test the opening animation before publishing.

Provide:
- Replay.
- Pause.
- Change animation.
- Preview sound.
- Reset.

The envelope experience must use the same components in preview and production.

---

# 7. CUSTOM SUBDOMAIN MANAGEMENT

IMPORTANT: Replace the previous arbitrary Custom Domain implementation with a platform-owned Custom Subdomain architecture.

The customer does not need to buy or configure a domain.

The platform provides a domain namespace.

Example:

Platform domain:
wedding.YOURBRAND.com

Customer websites:

couple-name.wedding.YOURBRAND.com

quiz-name.wedding.YOURBRAND.com

random-name.wedding.YOURBRAND.com

bingo-name.wedding.YOURBRAND.com

Photo wall:

couple-name.wedding.YOURBRAND.com/photos

Live game:

couple-name.wedding.YOURBRAND.com/live/SESSION-CODE

The domain prefix must be customizable by both Admin and Customer.

## Important Domain Infrastructure Constraint

The example:

xxxxx.wedding.vercel.app

must be treated as a desired hostname format, not an automatically available domain.

Do not assume that customers can create arbitrary subdomains under vercel.app.

Vercel does not give customers ownership of the vercel.app namespace.

For production, use a domain owned and controlled by the SaaS business, for example:

xxxxx.wedding.YOURBRAND.com

Configure:
- Wildcard DNS.
- Wildcard domain routing.
- SSL.
- Vercel domain configuration.
- Hostname resolution.
- Backend tenant lookup.

The platform owner must verify domain ownership and infrastructure configuration before enabling the feature.

## Customer Subdomain Editor

Create a page:

/dashboard/projects/:projectId/domain

Customer can:

- Choose a subdomain.
- Check availability.
- Preview the full URL.
- Save the subdomain.
- Change the subdomain.
- Copy the URL.
- Open the published website.
- Generate QR code.
- View activation status.

Example:

Input:
my-wedding

Preview:
my-wedding.wedding.YOURBRAND.com

Validation:
- Lowercase letters.
- Numbers.
- Hyphens.
- 3–40 characters.
- No leading or trailing hyphen.
- No reserved system names.
- No duplicate hostname.
- No inappropriate reserved terms.

Check availability through the backend.

## Admin Domain Management

Admin must be able to:

- View all subdomains.
- Search by customer.
- Search by project.
- Edit a subdomain.
- Reassign a hostname with authorization.
- Suspend a hostname.
- Reactivate a hostname.
- Reserve subdomains.
- View domain history.
- View SSL status.
- View activation status.

Reserved names include:

admin
api
app
www
support
mail
help
dashboard
login
register
billing
system
static
assets

## Routing Architecture

Implement hostname-based routing.

When a request arrives:

1. Extract hostname.
2. Normalize hostname.
3. Resolve hostname to project.
4. Verify project publication status.
5. Verify domain activation status.
6. Resolve the requested route.
7. Render the correct public page.

Use a Next.js middleware or equivalent routing mechanism with a secure backend resolver.

Cache safe hostname mappings with a short TTL and invalidate cache when Admin changes domain settings.

Never trust client-provided tenant IDs.

## Slug Changes

When a customer changes their subdomain:

- Validate the new name.
- Check uniqueness.
- Update the hostname mapping transactionally.
- Preserve the old slug in redirect history where appropriate.
- Prevent unauthorized domain takeover.
- Update canonical URLs and sitemap.
- Update QR codes.
- Update social sharing metadata.

## Multiple Product URLs

Default recommended architecture:

One primary subdomain per wedding project.

Example:

couple-name.wedding.YOURBRAND.com

Then separate paths:

/quiz
/random
/bingo
/photos
/live/SESSION-CODE

Allow Admin to optionally assign separate subdomains to each game in the future.

Do not create unnecessary DNS records for every game by default.

---

# 8. ADMIN AND CUSTOMER CUSTOMIZATION PERMISSIONS

Every new WOW feature must be configurable by Admin and Customer according to permissions.

## Admin Permissions

Admin can:
- Edit default templates.
- Create envelope designs.
- Configure preview behavior.
- Configure guest fields.
- Configure photo wall settings.
- Configure game control permissions.
- Manage subdomains.
- Configure upload limits.
- Configure storage quotas.
- Set feature availability.
- Configure default privacy settings.
- View system-wide usage.

## Customer Permissions

Customer can:
- Customize their own wedding website.
- Customize envelope design.
- Customize RSVP form.
- Manage guests.
- Manage check-in.
- Control their own games.
- Manage their photo wall.
- Approve uploaded photos.
- Customize subdomain.
- Generate QR codes.

Customers must never modify global templates or another customer's settings.

---

# 9. DATABASE SCHEMA EXTENSIONS

Extend the existing Prisma schema.

Add the following models or equivalent normalized entities:

## Guest Management

- Guest
- GuestGroup
- GuestCustomField
- GuestRSVP
- GuestCheckIn
- GuestInvitation
- GuestQRCode

Fields must include:
- tenantId
- weddingProjectId
- guestId
- attendanceStatus
- attendeeCount
- checkInStatus
- submittedAt
- createdAt
- updatedAt

## Photo Wall

- PhotoAlbum
- GuestPhoto
- PhotoModeration
- PhotoUploadToken
- StorageUsage

Photo status:
- PENDING_REVIEW
- APPROVED
- REJECTED
- DELETED

## Live Game Control

- GameSession
- GameHost
- GameEvent
- GameControlLog
- LiveDisplaySession

## Envelope

- EnvelopeTemplate
- EnvelopeConfiguration
- EnvelopeAsset

## Preview

- PreviewSession
- PreviewToken
- PreviewVersion

## Subdomain

- PlatformDomain
- ProjectSubdomain
- SubdomainHistory
- ReservedSubdomain

All tenant-owned records must enforce tenant isolation.

Add appropriate indexes, unique constraints, foreign keys and audit fields.

Do not duplicate existing models if equivalent models already exist.

---

# 10. REST API EXTENSIONS

Use /api/v1.

## Preview

POST /projects/:id/preview
GET /preview/:token
DELETE /preview/:token

## Guests

GET /projects/:id/guests
POST /projects/:id/guests
PATCH /projects/:id/guests/:guestId
DELETE /projects/:id/guests/:guestId

POST /public/:slug/rsvp
GET /projects/:id/guest-analytics
POST /projects/:id/guests/import
GET /projects/:id/guests/export

## Check-in

POST /public/checkin/validate
POST /projects/:id/checkin
GET /projects/:id/checkin/stats

## Photo Wall

GET /public/:slug/photos
POST /public/:slug/photos/upload
GET /projects/:id/photos
PATCH /projects/:id/photos/:photoId/moderate
DELETE /projects/:id/photos/:photoId
POST /projects/:id/photos/bulk-download

## Live Control

GET /projects/:id/live-control
POST /projects/:id/live-control/start
POST /projects/:id/live-control/pause
POST /projects/:id/live-control/resume
POST /projects/:id/live-control/stop

GET /live/:sessionCode
POST /live/:sessionCode/events

## Envelope

GET /envelopes/templates
GET /projects/:id/envelope
PATCH /projects/:id/envelope
POST /projects/:id/envelope/preview

## Subdomains

GET /subdomains/check?slug=...
POST /projects/:id/subdomain
PATCH /projects/:id/subdomain
GET /projects/:id/subdomain/status
GET /admin/subdomains
PATCH /admin/subdomains/:id
POST /admin/subdomains/:id/suspend
POST /admin/subdomains/:id/activate

Every endpoint must include authentication or public-access validation, authorization, request validation, and rate limiting as appropriate.

---

# 11. UI/UX NEW PAGES

Create these additional pages.

## Customer Dashboard

- Wedding Preview Simulator.
- Guest Management.
- RSVP Analytics.
- Guest Check-in.
- Live Game Control.
- Wedding Photo Wall.
- Envelope Designer.
- Subdomain Settings.

## Admin Dashboard

- Global Guest Analytics.
- Photo Wall Moderation.
- Live Game Monitoring.
- Envelope Template Management.
- Subdomain Management.
- Storage Usage.
- Feature Configuration.

## Public Wedding Website

- Envelope Opening.
- Wedding Invitation.
- RSVP.
- Guest Information.
- Games.
- Photo Wall.
- QR Entry.

All pages must support mobile-first responsive design.

---

# 12. SECURITY, PRIVACY AND RELIABILITY

Additional requirements:

- Guest data must be private.
- Preview tokens must be random, scoped and time-limited.
- RSVP submissions must have spam protection.
- Guest QR codes must use non-guessable identifiers.
- Check-in must prevent replay and unauthorized updates.
- Photo uploads must use secure temporary upload permissions.
- Photo moderation must be enforced server-side.
- Live game controls must require host authorization.
- Public live screens must be read-only.
- Subdomain ownership must be enforced.
- Prevent hostname injection and tenant enumeration.
- Enforce file quotas.
- Implement retention and deletion workflows.
- Provide PDPA-compliant privacy notices and consent controls.

---

# 13. TESTING REQUIREMENTS

Add automated tests for:

1. Preview matches published rendering.
2. Preview changes update correctly.
3. Test RSVP does not affect production statistics.
4. Real RSVP updates analytics.
5. Guest import.
6. Guest check-in.
7. Duplicate check-in protection.
8. Live game remote control.
9. Unauthorized host access.
10. Public photo uploads.
11. Photo moderation.
12. Photo Wall live refresh.
13. Envelope opening on mobile.
14. Envelope accessibility.
15. Subdomain availability.
16. Duplicate subdomain rejection.
17. Admin subdomain override.
18. Tenant hostname resolution.
19. Suspended domain behavior.
20. Canonical URL updates after slug changes.

---

# 14. IMPLEMENTATION PRIORITY

Implement the V2 features in this order:

PHASE 1:
- Preview Simulator.
- Envelope Opening.
- Shared preview/published rendering engine.

PHASE 2:
- Smart Guest Management.
- RSVP.
- Guest Analytics.
- QR Check-in.

PHASE 3:
- Unified Live Wedding Game Control.
- Host Mode.
- Big Screen Mode.

PHASE 4:
- Wedding Guest Photo Wall.
- Upload system.
- Moderation.
- Storage management.

PHASE 5:
- Custom Subdomain Management.
- Wildcard DNS.
- SSL.
- Hostname routing.

PHASE 6:
- Admin management.
- Customer permissions.
- Analytics.
- Automated tests.
- Production deployment.

---

# 15. FINAL ACCEPTANCE CRITERIA

The V2 platform is not complete until all of the following work:

1. Customer can build a wedding website.
2. Customer can preview it in a realistic mobile simulator.
3. Preview matches the actual published website.
4. Guest can open an animated envelope.
5. Guest can submit RSVP.
6. Customer can see guest statistics.
7. Staff can scan guest QR codes for check-in.
8. Bride and groom can control all games using one mobile dashboard.
9. Games can be displayed on a large screen.
10. Guests can upload wedding photographs.
11. Customer can moderate and download photographs.
12. Photo Wall can display approved photographs live.
13. Customer can customize their subdomain.
14. Admin can manage and reserve subdomains.
15. All subdomains resolve to the correct tenant.
16. SSL works for the configured platform domain.
17. Existing payment and account functionality continues working.
18. Tenant isolation is tested.
19. All critical features work on mobile.
20. Production deployment and monitoring are documented.

IMPORTANT:

Do not implement these features as static visual demonstrations.

Every feature must have:
- Real database integration.
- Working backend APIs.
- Authentication and permissions.
- Responsive frontend.
- Loading states.
- Error states.
- Success states.
- Automated tests.
- Documentation.

Update DEVELOPMENT_STATUS.md after every milestone.

Never report completion without successful implementation and testing.

FINAL PRODUCT VISION:

A couple should be able to create an entire digital wedding experience from their smartphone, pay once, customize everything, publish their own wedding URL, manage their guests, run their wedding games, and collect memories from everyone attending the event.

The result must feel like a premium, world-class wedding technology SaaS platform.