begin;

create table public.assessment_question_bank (
  id text primary key,
  entry jsonb not null check ((entry->>'kind' in ('quiz', 'interview')) is true),
  archived boolean not null default false,
  version integer not null default 1
);

create table public.assessment_question_proposals (
  id uuid primary key default gen_random_uuid(),
  mentor_email text not null references public.assessment_mentors(email),
  entry jsonb not null check ((entry->>'kind' in ('quiz', 'interview')) is true),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create index assessment_question_proposals_status on public.assessment_question_proposals(status, created_at desc, id);
create index assessment_question_proposals_mentor on public.assessment_question_proposals(mentor_email, created_at desc, id);

alter table public.assessment_question_bank enable row level security;
alter table public.assessment_question_proposals enable row level security;
revoke all on public.assessment_question_bank, public.assessment_question_proposals from public, anon, authenticated;
grant select, insert, update on public.assessment_question_bank, public.assessment_question_proposals to service_role;

create function public.assessment_propose_question(p_mentor text, p_entry jsonb)
returns void language plpgsql set search_path = '' as $$
begin
  perform 1 from public.assessment_mentors where email = p_mentor and status = 'approved' for update;
  if not found then
    raise exception 'Mentor access is unavailable';
  end if;
  insert into public.assessment_question_proposals(mentor_email, entry) values (p_mentor, p_entry);
end;
$$;

create function public.assessment_decide_question(p_id uuid, p_decision text)
returns boolean language plpgsql set search_path = '' as $$
declare
  question jsonb;
begin
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid question decision';
  end if;
  update public.assessment_question_proposals
     set status = p_decision, decided_at = now()
   where id = p_id and status = 'pending'
   returning entry into question;
  if not found then
    return false;
  end if;
  if p_decision = 'approved' then
    insert into public.assessment_question_bank(id, entry) values (p_id::text, question);
  end if;
  return true;
end;
$$;

revoke execute on function public.assessment_propose_question(text,jsonb),
  public.assessment_decide_question(uuid,text) from public, anon, authenticated;
grant execute on function public.assessment_propose_question(text,jsonb),
  public.assessment_decide_question(uuid,text) to service_role;

commit;
