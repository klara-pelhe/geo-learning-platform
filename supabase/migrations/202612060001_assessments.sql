begin;

create table public.assessment_mentors (
  email text primary key check (email = lower(email)),
  status text not null check (status in ('pending', 'approved', 'rejected', 'revoked')),
  application text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  mentor_email text not null references public.assessment_mentors(email),
  title text not null,
  kind text not null check (kind in ('quiz', 'interview')),
  questions jsonb not null,
  created_at timestamptz not null default now(),
  unique (id, mentor_email)
);

create table public.assessment_candidates (
  user_id uuid primary key references auth.users(id),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.assessment_invites (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null,
  mentor_email text not null,
  candidate_email text not null check (candidate_email = lower(candidate_email)),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  revoked_at timestamptz,
  candidate_id uuid references public.assessment_candidates(user_id),
  submitted_at timestamptz,
  answers jsonb,
  score integer,
  foreign key (assessment_id, mentor_email) references public.assessments(id, mentor_email)
);

create index assessment_invites_mentor on public.assessment_invites(mentor_email, created_at desc);
create index assessment_invites_candidate on public.assessment_invites(candidate_id) where candidate_id is not null;

create table public.assessment_mail (
  id text primary key,
  owner_email text not null,
  recipient text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz
);

alter table public.assessment_mentors enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_candidates enable row level security;
alter table public.assessment_invites enable row level security;
alter table public.assessment_mail enable row level security;

revoke all on public.assessment_mentors, public.assessments, public.assessment_candidates,
  public.assessment_invites, public.assessment_mail from anon, authenticated;
grant all on public.assessment_mentors, public.assessments, public.assessment_candidates,
  public.assessment_invites, public.assessment_mail to service_role;

create function public.assessment_apply(p_email text, p_application text, p_admin text, p_url text)
returns text language plpgsql set search_path = ''
as $$
declare
  mail_id text := 'mentor-apply/' || gen_random_uuid();
begin
  insert into public.assessment_mentors(email, status, application)
    values (p_email, 'pending', p_application) on conflict (email) do nothing;
  if not found then return null; end if;
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values (mail_id, p_admin, p_admin, 'New mentor application',
      'A mentor application is ready for your review.' || E'\n\n' || p_url);
  return mail_id;
end;
$$;

create function public.assessment_decide_mentor(p_email text, p_decision text, p_admin text, p_url text)
returns text language plpgsql set search_path = ''
as $$
declare
  mail_id text := 'mentor-decision/' || gen_random_uuid();
begin
  if p_decision = 'invite' then
    insert into public.assessment_mentors(email, status, decided_at)
      values (p_email, 'approved', now())
      on conflict (email) do update set status = 'approved', decided_at = now()
      where assessment_mentors.status <> 'approved';
  elsif p_decision in ('approved', 'rejected') then
    update public.assessment_mentors set status = p_decision, decided_at = now()
      where email = p_email and status = 'pending';
  elsif p_decision = 'revoked' then
    update public.assessment_mentors set status = 'revoked', decided_at = now()
      where email = p_email and status = 'approved';
    if not found then return null; end if;
    update public.assessment_invites set revoked_at = now()
      where mentor_email = p_email and candidate_id is null and revoked_at is null;
    return null;
  else
    return null;
  end if;
  if not found then return null; end if;
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values (mail_id, p_admin, p_email,
      case p_decision when 'invite' then 'You are invited to become a mentor'
        when 'approved' then 'Your mentor application was approved'
        else 'Update on your mentor application' end,
      case p_decision when 'invite' then 'Sign in with this email to open your mentor dashboard.'
        when 'approved' then 'You can now create assessments and invite candidates.'
        else 'Your mentor application was declined.' end || E'\n\n' || p_url);
  return mail_id;
end;
$$;

create function public.assessment_create_invite(p_assessment uuid, p_mentor text, p_email text, p_url text)
returns uuid language plpgsql set search_path = ''
as $$
declare
  invite_id uuid := gen_random_uuid();
begin
  perform 1 from public.assessment_mentors where email = p_mentor and status = 'approved' for update;
  if not found then return null; end if;
  perform 1 from public.assessments where id = p_assessment and mentor_email = p_mentor;
  if not found then return null; end if;
  insert into public.assessment_invites(id, assessment_id, mentor_email, candidate_email)
    values (invite_id, p_assessment, p_mentor, p_email);
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values ('candidate-invite/' || invite_id, p_mentor, p_email, 'Your assessment invitation',
      'Open your invitation and sign in with this email address to take the assessment. This link expires in 7 days.'
      || E'\n\n' || p_url || '/assessments/invite/' || invite_id);
  return invite_id;
end;
$$;

create function public.assessment_accept_invite(p_id uuid, p_user uuid, p_email text, p_name text)
returns boolean language plpgsql set search_path = ''
as $$
declare
  invitation public.assessment_invites%rowtype;
begin
  select * into invitation from public.assessment_invites where id = p_id and candidate_email = p_email for update;
  if not found or invitation.revoked_at is not null then return false; end if;
  if invitation.candidate_id is not null then return invitation.candidate_id = p_user; end if;
  if invitation.expires_at <= now() then return false; end if;
  insert into public.assessment_candidates(user_id, name) values (p_user, p_name)
    on conflict (user_id) do nothing;
  update public.assessment_invites set candidate_id = p_user where id = p_id;
  return true;
end;
$$;

create function public.assessment_submit(p_id uuid, p_user uuid, p_answers jsonb, p_score integer, p_admin text, p_url text)
returns text language plpgsql set search_path = ''
as $$
declare
  recipient_email text;
begin
  update public.assessment_invites set submitted_at = now(), answers = p_answers, score = p_score
    where id = p_id and candidate_id = p_user and revoked_at is null and submitted_at is null
    returning mentor_email into recipient_email;
  if not found then return null; end if;
  if not exists (select 1 from public.assessment_mentors where email = recipient_email and status = 'approved') then
    recipient_email := p_admin;
  end if;
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values ('assessment-completed/' || p_id, recipient_email, recipient_email, 'A candidate submitted an assessment',
      'Sign in to view the submission.' || E'\n\n' || p_url || '/assessments/results/' || p_id);
  return recipient_email;
end;
$$;

create function public.assessment_claim_mail(p_id text, p_owner text)
returns table (id text, recipient text, subject text, body text, claimed_at timestamptz)
language sql set search_path = ''
as $$
  update public.assessment_mail m set claimed_at = now()
    where m.id = p_id and m.owner_email = p_owner and m.sent_at is null
      and (m.claimed_at is null or m.claimed_at < now() - interval '2 minutes')
    returning m.id, m.recipient, m.subject, m.body, m.claimed_at;
$$;

revoke execute on function public.assessment_apply(text,text,text,text),
  public.assessment_decide_mentor(text,text,text,text), public.assessment_create_invite(uuid,text,text,text),
  public.assessment_accept_invite(uuid,uuid,text,text), public.assessment_submit(uuid,uuid,jsonb,integer,text,text),
  public.assessment_claim_mail(text,text) from public, anon, authenticated;
grant execute on function public.assessment_apply(text,text,text,text),
  public.assessment_decide_mentor(text,text,text,text), public.assessment_create_invite(uuid,text,text,text),
  public.assessment_accept_invite(uuid,uuid,text,text), public.assessment_submit(uuid,uuid,jsonb,integer,text,text),
  public.assessment_claim_mail(text,text) to service_role;

commit;
