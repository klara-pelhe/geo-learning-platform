begin;

alter table public.assessments add column version integer not null default 1;
alter table public.assessment_invites add column assessment_snapshot jsonb;
alter table public.assessment_question_proposals
  add column assessment_id uuid,
  add foreign key (assessment_id, mentor_email) references public.assessments(id, mentor_email);
create index assessment_question_proposals_assessment on public.assessment_question_proposals(assessment_id)
  where assessment_id is not null;

update public.assessment_invites i
  set assessment_snapshot = jsonb_build_object('title', a.title, 'kind', a.kind, 'questions', a.questions)
  from public.assessments a
  where a.id = i.assessment_id and a.mentor_email = i.mentor_email;

alter table public.assessment_invites alter column assessment_snapshot set not null;

create function public.assessment_snapshot_invite()
returns trigger language plpgsql set search_path = '' as $$
begin
  select jsonb_build_object('title', a.title, 'kind', a.kind, 'questions', a.questions)
    into new.assessment_snapshot
    from public.assessments a
    where a.id = new.assessment_id and a.mentor_email = new.mentor_email
    for share;
  return new;
end;
$$;

create trigger assessment_invite_snapshot before insert on public.assessment_invites
  for each row execute function public.assessment_snapshot_invite();

create function public.assessment_save(
  p_id uuid, p_mentor text, p_version integer, p_kind text, p_title text, p_questions jsonb, p_requests jsonb
)
returns text language plpgsql set search_path = '' as $$
declare
  saved_id uuid;
begin
  perform 1 from public.assessment_mentors where email = p_mentor and status = 'approved' for update;
  if not found then return 'denied'; end if;

  if jsonb_typeof(p_questions) is distinct from 'array' then return 'invalid-assessment'; end if;
  if jsonb_array_length(p_questions) not between 1 and 30 then return 'invalid-assessment'; end if;
  if jsonb_typeof(p_requests) is distinct from 'array' then return 'invalid-request'; end if;
  if jsonb_array_length(p_requests) + (select count(*) from public.assessment_question_proposals
      where assessment_id = p_id and mentor_email = p_mentor) > 10 then return 'request-limit'; end if;

  if p_id is null then
    insert into public.assessments(mentor_email, kind, title, questions)
      values (p_mentor, p_kind, p_title, p_questions) returning id into saved_id;
  else
    update public.assessments set title = p_title, questions = p_questions, version = version + 1
      where id = p_id and mentor_email = p_mentor and kind = p_kind and version = p_version
      returning id into saved_id;
    if not found then return 'assessment-stale'; end if;
  end if;

  insert into public.assessment_question_proposals(mentor_email, assessment_id, entry)
    select p_mentor, saved_id, request from jsonb_array_elements(p_requests) as item(request);
  return 'saved';
end;
$$;

-- Full proposals already carry answers and can be published directly. Requests need a completed draft.
create or replace function public.assessment_decide_question(p_id uuid, p_decision text)
returns boolean language plpgsql set search_path = '' as $$
declare
  question jsonb;
begin
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid question decision';
  end if;
  update public.assessment_question_proposals
     set status = p_decision, decided_at = now()
   where id = p_id and status = 'pending' and (p_decision = 'rejected' or assessment_id is null)
   returning entry into question;
  if not found then return false; end if;
  if p_decision = 'approved' then
    insert into public.assessment_question_bank(id, entry) values (p_id::text, question);
  end if;
  return true;
end;
$$;

create function public.assessment_approve_question_request(p_id uuid, p_entry jsonb)
returns boolean language plpgsql set search_path = '' as $$
begin
  update public.assessment_question_proposals set status = 'approved', decided_at = now(), entry = p_entry
    where id = p_id and status = 'pending' and assessment_id is not null and entry->>'kind' = p_entry->>'kind';
  if not found then return false; end if;
  insert into public.assessment_question_bank(id, entry) values (p_id::text, p_entry);
  return true;
end;
$$;

revoke execute on function public.assessment_snapshot_invite(),
  public.assessment_save(uuid,text,integer,text,text,jsonb,jsonb),
  public.assessment_approve_question_request(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.assessment_save(uuid,text,integer,text,text,jsonb,jsonb),
  public.assessment_approve_question_request(uuid,jsonb) to service_role;

commit;
