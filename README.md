# RUVON STUDIO

Production-minded agency website and lead platform for **RUVON STUDIO** (`ruvonstudio.tech`). Built with Next.js 16, TypeScript, Tailwind CSS 4, Three.js and Supabase Auth/Postgres. The site is designed for Vercel.

## Local setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and add the values listed below.
3. Create a Supabase project, then run the SQL files in `supabase/migrations` in timestamp order.
4. Create one Auth user for each founder. In Supabase Auth user app metadata, assign `{"role":"admin"}`. Add both exact account emails to `ADMIN_EMAILS`. The dashboard checks both the trusted app metadata role and the allowlist; never use user-editable metadata for admin authorization.
5. Run `npm install`, then `npm run dev` and open `http://localhost:3000`.

Useful commands: `npm run typecheck`, `npm run test`, `npm run build`, `npm start`.

## Environment values

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase project URL and publishable/anon key. Row-level security is enabled for every public table.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only key used for inquiry and conversation writes. Never expose it to the browser or commit it.
- `ADMIN_EMAILS`: comma-separated CEO and CTO Auth email addresses.
- `RESEND_API_KEY`, `LEADS_TO_EMAIL`, `RESEND_FROM_EMAIL`: optional inquiry email notifications. Verify the sending domain with Resend first.
- `NEXT_PUBLIC_SITE_URL`: canonical site URL.
- `NEXT_PUBLIC_GA_ID`: optional Google Analytics Measurement ID. Analytics loads only after a visitor chooses “Allow analytics”; “Essential only” stores no analytics choice cookie.
- `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SHEETS_SHEET_NAME` or `GOOGLE_SHEETS_TAB_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: optional server-side inquiry mirror. Keep the private key secret and share the spreadsheet with the service-account email as an Editor. The header row is added automatically when the target tab is empty.

The contact API uses input validation, a honeypot and a basic per-instance request limit. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` from Cloudflare Turnstile to activate server-verified bot challenges; the in-memory limiter is best-effort on serverless hosting.

## Admin and content

- Admin sign-in: `/admin/login`; dashboard: `/admin`.
- CRM inquiries are stored in `public.leads`; statuses can be updated in the dashboard.
- Site content is stored in `public.site_content`. The migration seeds editable JSON content keys for `services`, `projects`, `faqs`, and `team`; `assistant_knowledge` stores server-only curated notes. Other keys are available for future page copy. The public site falls back to the reviewed defaults in `src/lib/data.ts` if a list is missing or invalid.
- Admin content changes and lead status changes are access-checked. Audit log storage is provisioned in the schema. Enable and review provider audit/event retention for authentication and infrastructure activity.
- The public chat assistant is disabled. Existing conversation records remain in `public.conversations` for admin review. Admin routes are disabled unless `ENABLE_ADMIN=true` is explicitly set.
- Website inquiries require a phone number and are saved to `public.leads` first, then mirrored to the configured Google Sheet. An empty target tab gets a header row automatically: Submitted at, Lead ID, Name, Email, Phone, Company, Website, Location, Service, Budget, Timeline, Project details, Source. Values are appended as raw text to avoid interpreting client input as formulas. If Sheets is unavailable, the CRM save still succeeds.

## Deployment checklist

- Deploy the private development repository to Vercel and set all environment values in Preview/Production scopes.
- Add `ruvonstudio.tech` and any preferred `www` redirect in Vercel. Configure the DNS records Vercel provides at the domain registrar; domain ownership/registration is taken from the project brief and has not been independently verified.
- Add `https://ruvonstudio.tech` to Google Search Console and verify ownership with the DNS record Google provides. Submit `/sitemap.xml`.
- Create a GA property and set `NEXT_PUBLIC_GA_ID` only after publishing your privacy disclosures.
- Configure Supabase Auth site URL and allowed redirect URLs for local development and the production domain. Set Auth email/password rate limits in Supabase Auth settings.
- Configure a verified sender and Resend API key if email alerts are wanted. The lead remains saved if email notification delivery fails.
- Set Supabase backup/retention options appropriate to your plan. Automated backups, account recovery and restore drills depend on the selected provider plan and are not enabled from this codebase.
- Review legal policy text for your business and applicable jurisdictions before launch; the included pages are operational starter copy, not legal advice.
- Add Search Console verification metadata/DNS, and confirm the live sitemap and canonical domain after DNS propagates.

## Brand/content guardrails

Only Antriksh (CEO) and Saureet (CTO) are listed as founders. The four portfolio links are described as personal or experimental work. No client testimonials, client logos, certifications, paid-client outcomes or public prices are claimed. WhatsApp is click-to-chat only. No client portal is present.

## Motion references

The site uses a restrained mix of licensed libraries and original adaptations of common component patterns: [Motion](https://github.com/motiondivision/motion) for in-view reveals, [React Bits](https://github.com/DavidHDev/react-bits) for staggered headline timing, [Magic UI](https://github.com/magicuidesign/magicui) for the subtle CTA sheen, [Motion Primitives](https://github.com/ibelick/motion-primitives) for the spring accordion, and [GSAP](https://github.com/greensock/GSAP) for the 3D orb’s slow rotation. The site’s own code implements these effects rather than redistributing copied component bundles. Every added effect respects reduced-motion preferences.

## Private and public repositories

Keep credentials and deployment configuration in the private development repository. Create the public showcase from a reviewed source snapshot with `.env*` excluded and all sample values removed. Do not mirror private history or secrets into the public repository.
