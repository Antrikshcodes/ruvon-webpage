-- RUVON STUDIO CRM and content store. Apply through Supabase SQL Editor or CLI.
create extension if not exists pgcrypto;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  company text,
  website text,
  service text,
  budget text,
  timeline text,
  location text,
  details text not null check (char_length(details) between 20 and 5000),
  status text not null default 'new' check (status in ('new','reviewing','qualified','contacted','closed','archived')),
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_created_idx on public.leads (status, created_at desc);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  messages jsonb not null default '[]'::jsonb,
  last_message text not null check (char_length(last_message) <= 1500),
  lead_id uuid references public.leads(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists conversations_visitor_idx on public.conversations (visitor_id, created_at desc);

create table if not exists public.site_content (
  key text primary key check (key ~ '^[a-z0-9_-]{1,80}$'),
  value text not null check (char_length(value) <= 10000),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

alter table public.leads enable row level security;
alter table public.conversations enable row level security;
alter table public.site_content enable row level security;
alter table public.audit_logs enable row level security;

create policy "Admins can read leads" on public.leads for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins can update leads" on public.leads for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins can read conversations" on public.conversations for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins can read content" on public.site_content for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins can write content" on public.site_content for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins can read audit logs" on public.audit_logs for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Anonymous writes only happen through server routes using a server-only service key.
revoke all on public.leads, public.conversations, public.site_content, public.audit_logs from anon;
grant select, update on public.leads to authenticated;
grant select on public.conversations, public.audit_logs to authenticated;
grant select, insert, update, delete on public.site_content to authenticated;
grant all on public.leads, public.conversations, public.site_content, public.audit_logs to service_role;

insert into public.site_content (key, value) values
('services', $ruvon$[
 {"slug":"digital-engineering","number":"01","title":"Digital Engineering","intro":"Reliable digital foundations, engineered for what comes next.","items":["Websites & web applications","Mobile applications","Custom software","Cloud & platform engineering","API & systems integration"]},
 {"slug":"ai-intelligent-automation","number":"02","title":"AI & Intelligent Automation","intro":"Turn repetitive work and complex data into a clearer advantage.","items":["AI strategy & advisory","Custom AI applications","Workflow automation","Conversational experiences","Intelligent data systems"]},
 {"slug":"branding-creative","number":"03","title":"Branding & Creative","intro":"Build a brand people recognise, remember and trust.","items":["Brand strategy","Visual identity systems","Naming & messaging","Art direction","Brand guidelines"]},
 {"slug":"product-experience-design","number":"04","title":"Product & Experience Design","intro":"Make every interaction feel considered, useful and effortless.","items":["Product strategy","UX research","Interface design","Design systems","Prototyping & validation"]},
 {"slug":"digital-marketing-growth","number":"05","title":"Digital Marketing & Growth","intro":"Create sustainable momentum with insight-led growth.","items":["Search engine optimisation","Paid media strategy","Growth experimentation","Analytics & measurement","Conversion optimisation"]},
 {"slug":"content-media-production","number":"06","title":"Content & Media Production","intro":"Tell a sharper story across every channel that matters.","items":["Content strategy","Campaign creative","Photography & video","Motion design","Editorial production"]},
 {"slug":"e-commerce-solutions","number":"07","title":"E-commerce Solutions","intro":"Build a commerce experience that makes buying feel simple.","items":["Commerce strategy","Storefront design & development","Platform integrations","Checkout optimisation","Retention systems"]},
 {"slug":"technology-business-consulting","number":"08","title":"Technology & Business Consulting","intro":"Make confident decisions about the next stage of your business.","items":["Technology roadmaps","Digital transformation","Product discovery","Architecture reviews","Operating model design"]}
]$ruvon$),
('projects', $ruvon$[
 {"title":"Antriksh Portfolio","type":"Personal portfolio","url":"https://antiksh-portfolio.vercel.app/","description":"A personal portfolio exploring digital presence and interaction."},
 {"title":"SWARM Robotics Simulator","type":"Experimental project","url":"https://swarm-robotics-simulator.vercel.app/","description":"An interactive exploration of swarm robotics and multi-agent simulation."},
 {"title":"OrderShield","type":"Experimental project","url":"https://ordershield-tawny.vercel.app/","description":"A concept exploring clearer, safer order workflows."},
 {"title":"Saureet Portfolio","type":"Personal portfolio","url":"https://saureetc.vercel.app/","description":"A personal portfolio showcasing selected digital work."}
]$ruvon$),
('faqs', $ruvon$[
 {"q":"What does RUVON STUDIO do?","a":"We bring strategy, design, engineering and growth together to help businesses move from a strong idea to a thoughtful digital experience."},
 {"q":"Who do you work with?","a":"We work with founders, growing businesses and established teams across industries and around the world. Every engagement is shaped around the people and challenge involved."},
 {"q":"How does a project begin?","a":"Start with a short note about your goals, audience, timing and what success would look like. We’ll review it and respond with a considered next step."},
 {"q":"How much does a project cost?","a":"Every project is scoped individually. We provide custom quotations after understanding the work, priorities and constraints."}
]$ruvon$),
('team', $ruvon$[
 {"name":"Antriksh","role":"Chief Executive Officer","initial":"A"},
 {"name":"Saureet","role":"Chief Technology Officer","initial":"S"}
]$ruvon$),
('assistant_knowledge', $ruvon$RUVON STUDIO is an India-based full-service digital agency serving clients worldwide and businesses of all sizes. It works across digital engineering, AI and intelligent automation, branding and creative, product and experience design, digital marketing and growth, content and media production, e-commerce, and technology and business consulting. Projects are scoped individually and quoted by custom proposal; do not offer public rates. The listed portfolio consists of personal and experimental projects, not paid-client case studies. The only founders currently listed are Antriksh (CEO) and Saureet (CTO).$ruvon$)
on conflict (key) do nothing;
