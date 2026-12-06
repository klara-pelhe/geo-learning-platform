begin;

alter table public.assessment_invites
  add column candidate_name text check (candidate_name is null or char_length(candidate_name) between 1 and 100);

update public.assessment_invites i set candidate_name = c.name
  from public.assessment_candidates c where i.candidate_id = c.user_id;

alter table public.assessment_invites
  drop constraint assessment_invites_candidate_id_fkey,
  add foreign key (candidate_id) references auth.users(id);

create function public.assessment_create(p_mentor text, p_kind text, p_title text, p_questions jsonb)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform 1 from public.assessment_mentors where email = p_mentor and status = 'approved' for update;
  if not found then return false; end if;
  insert into public.assessments(mentor_email, kind, title, questions)
    values (p_mentor, p_kind, p_title, p_questions);
  return true;
end;
$$;

-- The original signatures remain available during a rolling deployment.
create function public.assessment_create_invite(p_assessment uuid, p_mentor text, p_email text, p_url text, p_name text)
returns uuid language plpgsql set search_path = '' as $$
declare
  invite_id uuid := gen_random_uuid();
begin
  perform 1 from public.assessment_mentors where email = p_mentor and status = 'approved' for update;
  if not found then return null; end if;
  perform 1 from public.assessments where id = p_assessment and mentor_email = p_mentor;
  if not found then return null; end if;
  insert into public.assessment_invites(id, assessment_id, mentor_email, candidate_email, candidate_name)
    values (invite_id, p_assessment, p_mentor, p_email, p_name);
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values ('candidate-invite/' || invite_id, p_mentor, p_email, 'Your assessment invitation',
      'Open your invitation and verify this email address. The invitation expires in 7 days if you have not started.'
      || E'\n\n' || p_url || '/assessments/invite/' || invite_id);
  return invite_id;
end;
$$;

create function public.assessment_accept_invite(p_id uuid, p_user uuid, p_email text)
returns boolean language plpgsql set search_path = '' as $$
begin
  update public.assessment_invites set candidate_id = p_user
    where id = p_id and candidate_email = p_email and revoked_at is null
      and (candidate_id = p_user or (candidate_id is null and expires_at > now()));
  return found;
end;
$$;

create function public.assessment_submit(
  p_id uuid, p_user uuid, p_email text, p_answers jsonb, p_score integer,
  p_admin text, p_url text, p_admin_url text
)
returns text language plpgsql set search_path = '' as $$
declare
  recipient_email text;
  results_url text := p_url || '/assessments/results/' || p_id;
begin
  update public.assessment_invites set submitted_at = now(), answers = p_answers, score = p_score
    where id = p_id and candidate_id = p_user and candidate_email = p_email
      and revoked_at is null and submitted_at is null
    returning mentor_email into recipient_email;
  if not found then return null; end if;
  if not exists (select 1 from public.assessment_mentors where email = recipient_email and status = 'approved') then
    recipient_email := p_admin;
    results_url := p_admin_url || '/admin/results/' || p_id;
  end if;
  insert into public.assessment_mail(id, owner_email, recipient, subject, body)
    values ('assessment-completed/' || p_id, recipient_email, recipient_email, 'A candidate submitted an assessment',
      'Open the dashboard to view the submission.' || E'\n\n' || results_url);
  return recipient_email;
end;
$$;

revoke execute on function public.assessment_create(text,text,text,jsonb),
  public.assessment_create_invite(uuid,text,text,text,text), public.assessment_accept_invite(uuid,uuid,text),
  public.assessment_submit(uuid,uuid,text,jsonb,integer,text,text,text) from public, anon, authenticated;
grant execute on function public.assessment_create(text,text,text,jsonb),
  public.assessment_create_invite(uuid,text,text,text,text), public.assessment_accept_invite(uuid,uuid,text),
  public.assessment_submit(uuid,uuid,text,jsonb,integer,text,text,text) to service_role;

commit;
