-- =============================================================================
-- Promover Fundamental II · BNCC · 1 Repo-Base + N Instâncias Isoladas (White-Label)
-- Schema oficial PostgreSQL para Supabase Free (NOVO projeto separado de ciclo2)
-- Versão: v0.1.0-blueprint
-- =============================================================================
-- Boas práticas aplicadas:
-- - Schema `private` não exposto para funções SECURITY DEFINER (search_path = '')
-- - Todas as policies RLS usam TO authenticated e (select ...) para performance
-- - UPDATE policies possuem USING e WITH CHECK explícitos
-- - Índices em todas as foreign keys e colunas filtradas por RLS
-- - Trigger anti-escalação de privilégio em public.perfis
-- - RPC com lock otimista FOR UPDATE para progresso dos alunos
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- 1. Schema privado (não exposto pela Data API)
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 2. Tabelas principais
create table if not exists public.escolas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,40}$'),
  nome text not null check (char_length(nome) between 2 and 120),
  logo_url text not null default '',
  cor_primaria text not null default '#1D2A44' check (cor_primaria ~ '^#[0-9A-Fa-f]{6}$'),
  cor_destaque text not null default '#FFD23F' check (cor_destaque ~ '^#[0-9A-Fa-f]{6}$'),
  cor_fundo text not null default '#FBF7EF' check (cor_fundo ~ '^#[0-9A-Fa-f]{6}$'),
  exibir_promover boolean not null default true,
  whatsapp_contato text not null default '',
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.turmas (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escolas(id) on delete cascade,
  serie smallint not null check (serie between 6 and 9),
  nome text not null check (char_length(nome) between 1 and 40),
  ano_letivo smallint not null default extract(year from now())::smallint check (ano_letivo between 2025 and 2100),
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  unique (escola_id, ano_letivo, serie, nome)
);

create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  escola_id uuid not null references public.escolas(id) on delete restrict,
  turma_id uuid references public.turmas(id) on delete set null,
  role text not null check (role in ('super_admin', 'coordenador', 'professor', 'aluno')),
  nome text not null check (char_length(nome) between 2 and 120),
  -- Para alunos: login sem e-mail pessoal (ex.: 'ana.souza7a' ou matrícula '2027042')
  usuario_login text check (usuario_login is null or usuario_login ~ '^[a-z0-9._-]{2,40}$'),
  -- Apenas para staff (super_admin, coordenador, professor). Nunca preencher para menores.
  email_contato text not null default '',
  status_acesso text not null default 'ativo' check (status_acesso in ('ativo', 'pausado', 'arquivado')),
  precisa_trocar_senha boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (escola_id, usuario_login)
);

create table if not exists public.turma_professores (
  turma_id uuid not null references public.turmas(id) on delete cascade,
  professor_id uuid not null references public.perfis(user_id) on delete cascade,
  escola_id uuid not null references public.escolas(id) on delete cascade,
  area text not null check (area in ('por', 'mat', 'cie', 'his', 'geo', 'ing', 'todas')),
  created_at timestamptz not null default now(),
  primary key (turma_id, professor_id, area)
);

-- Delta de edição no escopo da escola (base oficial fica na Cloudflare Pages Free)
create table if not exists public.conteudo_deltas (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escolas(id) on delete cascade,
  assunto_id text not null check (assunto_id ~ '^ef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-[0-9]{2}$'),
  versao integer not null default 1 check (versao >= 1),
  delta_json jsonb not null default '{}'::jsonb,
  atualizado_por uuid references public.perfis(user_id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (escola_id, assunto_id)
);

-- Controle leve de tarefas e visibilidade por turma (sem duplicar conteúdo)
create table if not exists public.tarefas_turma (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escolas(id) on delete cascade,
  turma_id uuid not null references public.turmas(id) on delete cascade,
  assunto_id text not null check (assunto_id ~ '^ef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-[0-9]{2}$'),
  bimestre smallint not null check (bimestre between 1 and 4),
  titulo_extra text not null default '',
  prazo date,
  visivel boolean not null default true,
  criado_por uuid references public.perfis(user_id) on delete set null,
  created_at timestamptz not null default now(),
  unique (turma_id, assunto_id)
);

-- Estado compacto local-first do aluno (sincronizado com lock otimista)
create table if not exists public.progresso_alunos (
  user_id uuid primary key references public.perfis(user_id) on delete cascade,
  escola_id uuid not null references public.escolas(id) on delete cascade,
  versao integer not null default 0 check (versao >= 0),
  conteudo_hash text not null default '',
  estado_json jsonb,
  updated_at timestamptz not null default now()
);

-- Resumo compacto do Relatório Diagnóstico (alimenta Mapa de Calor BNCC sem baixar estado_json)
create table if not exists public.diagnosticos_assuntos (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escolas(id) on delete cascade,
  turma_id uuid references public.turmas(id) on delete set null,
  user_id uuid not null references public.perfis(user_id) on delete cascade,
  assunto_id text not null check (assunto_id ~ '^ef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-[0-9]{2}$'),
  tentativa smallint not null default 1 check (tentativa >= 1),
  acertos smallint not null check (acertos >= 0),
  total smallint not null check (total >= 1),
  faixa smallint not null check (faixa between 1 and 4),
  por_nivel jsonb not null default '{}'::jsonb,
  por_habilidade jsonb not null default '{}'::jsonb,
  motivos_erro jsonb not null default '{}'::jsonb,
  concluido_em timestamptz not null default now()
);

-- 3. Índices obrigatórios (foreign keys + filtros de RLS e relatórios)
create index if not exists idx_turmas_escola on public.turmas (escola_id, ano_letivo, serie);
create index if not exists idx_perfis_escola_role on public.perfis (escola_id, role);
create index if not exists idx_perfis_turma on public.perfis (turma_id);
create index if not exists idx_turma_prof_professor on public.turma_professores (professor_id);
create index if not exists idx_turma_prof_escola on public.turma_professores (escola_id);
create index if not exists idx_deltas_atualizado_por on public.conteudo_deltas (atualizado_por);
create index if not exists idx_tarefas_turma on public.tarefas_turma (turma_id, bimestre);
create index if not exists idx_tarefas_escola on public.tarefas_turma (escola_id);
create index if not exists idx_tarefas_criado_por on public.tarefas_turma (criado_por);
create index if not exists idx_progresso_escola on public.progresso_alunos (escola_id);
create index if not exists idx_diag_escola_assunto on public.diagnosticos_assuntos (escola_id, assunto_id);
create index if not exists idx_diag_turma_assunto on public.diagnosticos_assuntos (turma_id, assunto_id);
create index if not exists idx_diag_user_assunto on public.diagnosticos_assuntos (user_id, assunto_id, concluido_em desc);

-- 4. Funções auxiliares SECURITY DEFINER no schema private (fora da Data API)
create or replace function private.minha_escola_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.escola_id
  from public.perfis p
  where p.user_id = (select auth.uid())
    and p.status_acesso = 'ativo';
$$;

create or replace function private.meu_papel()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.perfis p
  where p.user_id = (select auth.uid())
    and p.status_acesso = 'ativo';
$$;

create or replace function private.eh_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis p
    where p.user_id = (select auth.uid())
      and p.role = 'super_admin'
      and p.status_acesso = 'ativo'
  );
$$;

create or replace function private.eh_coord_escola(p_escola uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis p
    where p.user_id = (select auth.uid())
      and p.status_acesso = 'ativo'
      and (p.role = 'super_admin' or (p.role = 'coordenador' and p.escola_id = p_escola))
  );
$$;

create or replace function private.eh_staff_escola(p_escola uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis p
    where p.user_id = (select auth.uid())
      and p.status_acesso = 'ativo'
      and (p.role = 'super_admin' or (p.role in ('coordenador', 'professor') and p.escola_id = p_escola))
  );
$$;

create or replace function private.professor_da_turma(p_turma uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.turma_professores tp
    join public.perfis p on p.user_id = tp.professor_id
    where tp.turma_id = p_turma
      and tp.professor_id = (select auth.uid())
      and p.status_acesso = 'ativo'
  );
$$;

revoke execute on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- 5. Trigger de updated_at e proteção anti-escalação de privilégio
create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.proteger_colunas_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Apenas service_role / SQL editor (auth.uid() null) ou super_admin podem mudar colunas críticas
  if (select auth.uid()) is not null and not (select private.eh_super_admin()) then
    if new.escola_id is distinct from old.escola_id
       or new.role is distinct from old.role
       or new.status_acesso is distinct from old.status_acesso
       or new.turma_id is distinct from old.turma_id
       or new.usuario_login is distinct from old.usuario_login then
      raise exception 'Alteração de colunas administrativas não permitida.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_escolas_updated on public.escolas;
create trigger trg_escolas_updated before update on public.escolas
  for each row execute function public.tocar_updated_at();

drop trigger if exists trg_perfis_updated on public.perfis;
create trigger trg_perfis_updated before update on public.perfis
  for each row execute function public.tocar_updated_at();

drop trigger if exists trg_perfis_proteger on public.perfis;
create trigger trg_perfis_proteger before update on public.perfis
  for each row execute function public.proteger_colunas_perfil();

drop trigger if exists trg_deltas_updated on public.conteudo_deltas;
create trigger trg_deltas_updated before update on public.conteudo_deltas
  for each row execute function public.tocar_updated_at();

revoke execute on function public.proteger_colunas_perfil() from public, anon, authenticated;

-- 6. Habilitar RLS em TODAS as tabelas expostas
alter table public.escolas enable row level security;
alter table public.turmas enable row level security;
alter table public.perfis enable row level security;
alter table public.turma_professores enable row level security;
alter table public.conteudo_deltas enable row level security;
alter table public.tarefas_turma enable row level security;
alter table public.progresso_alunos enable row level security;
alter table public.diagnosticos_assuntos enable row level security;

-- escolas: leitura pública controlada apenas via RPC/Edge ou usuário da própria escola
create policy escolas_select_membro on public.escolas
  for select to authenticated
  using (id = (select private.minha_escola_id()) or (select private.eh_super_admin()));

create policy escolas_update_coord on public.escolas
  for update to authenticated
  using ((select private.eh_coord_escola(id)))
  with check ((select private.eh_coord_escola(id)));

-- turmas
create policy turmas_select_membro on public.turmas
  for select to authenticated
  using (escola_id = (select private.minha_escola_id()) or (select private.eh_super_admin()));

create policy turmas_insert_coord on public.turmas
  for insert to authenticated
  with check ((select private.eh_coord_escola(escola_id)));

create policy turmas_update_coord on public.turmas
  for update to authenticated
  using ((select private.eh_coord_escola(escola_id)))
  with check ((select private.eh_coord_escola(escola_id)));

create policy turmas_delete_coord on public.turmas
  for delete to authenticated
  using ((select private.eh_coord_escola(escola_id)));

-- perfis
create policy perfis_select_escopo on public.perfis
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.eh_coord_escola(escola_id))
    or (role = 'aluno' and turma_id is not null and (select private.professor_da_turma(turma_id)))
  );

create policy perfis_update_proprio on public.perfis
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- turma_professores
create policy tp_select_escopo on public.turma_professores
  for select to authenticated
  using (
    professor_id = (select auth.uid())
    or (select private.eh_coord_escola(escola_id))
  );

create policy tp_insert_coord on public.turma_professores
  for insert to authenticated
  with check ((select private.eh_coord_escola(escola_id)));

create policy tp_update_coord on public.turma_professores
  for update to authenticated
  using ((select private.eh_coord_escola(escola_id)))
  with check ((select private.eh_coord_escola(escola_id)));

create policy tp_delete_coord on public.turma_professores
  for delete to authenticated
  using ((select private.eh_coord_escola(escola_id)));

-- conteudo_deltas (leitura por membros da escola; escrita apenas staff da escola — preferencialmente via Edge salvar-delta)
create policy deltas_select_escola on public.conteudo_deltas
  for select to authenticated
  using (escola_id = (select private.minha_escola_id()) or (select private.eh_super_admin()));

create policy deltas_insert_staff on public.conteudo_deltas
  for insert to authenticated
  with check ((select private.eh_staff_escola(escola_id)));

create policy deltas_update_staff on public.conteudo_deltas
  for update to authenticated
  using ((select private.eh_staff_escola(escola_id)))
  with check ((select private.eh_staff_escola(escola_id)));

create policy deltas_delete_staff on public.conteudo_deltas
  for delete to authenticated
  using ((select private.eh_staff_escola(escola_id)));

-- tarefas_turma
create policy tarefas_select_escola on public.tarefas_turma
  for select to authenticated
  using (escola_id = (select private.minha_escola_id()) or (select private.eh_super_admin()));

create policy tarefas_insert_staff on public.tarefas_turma
  for insert to authenticated
  with check ((select private.eh_coord_escola(escola_id)) or (select private.professor_da_turma(turma_id)));

create policy tarefas_update_staff on public.tarefas_turma
  for update to authenticated
  using ((select private.eh_coord_escola(escola_id)) or (select private.professor_da_turma(turma_id)))
  with check ((select private.eh_coord_escola(escola_id)) or (select private.professor_da_turma(turma_id)));

create policy tarefas_delete_staff on public.tarefas_turma
  for delete to authenticated
  using ((select private.eh_coord_escola(escola_id)) or (select private.professor_da_turma(turma_id)));

-- progresso_alunos
create policy progresso_select_proprio_ou_coord on public.progresso_alunos
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.eh_coord_escola(escola_id))
  );

create policy progresso_insert_proprio on public.progresso_alunos
  for insert to authenticated
  with check (user_id = (select auth.uid()) and escola_id = (select private.minha_escola_id()));

create policy progresso_update_proprio on public.progresso_alunos
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and escola_id = (select private.minha_escola_id()));

-- diagnosticos_assuntos
create policy diag_select_escopo on public.diagnosticos_assuntos
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.eh_coord_escola(escola_id))
    or (turma_id is not null and (select private.professor_da_turma(turma_id)))
  );

create policy diag_insert_proprio on public.diagnosticos_assuntos
  for insert to authenticated
  with check (user_id = (select auth.uid()) and escola_id = (select private.minha_escola_id()));

-- 7. RPC de sincronização otimista do progresso do aluno
create or replace function public.salvar_progresso_aluno(
  p_estado jsonb,
  p_hash text,
  p_versao_esperada integer
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_escola uuid;
  v_atual record;
  v_nova integer;
begin
  if v_uid is null then
    raise exception 'Não autenticado.' using errcode = '42501';
  end if;

  select p.escola_id into v_escola
  from public.perfis p
  where p.user_id = v_uid and p.status_acesso = 'ativo';

  if v_escola is null then
    raise exception 'Acesso pausado ou inválido.' using errcode = '42501';
  end if;

  select versao, conteudo_hash into v_atual
  from public.progresso_alunos
  where user_id = v_uid
  for update;

  if not found then
    insert into public.progresso_alunos (user_id, escola_id, versao, conteudo_hash, estado_json)
    values (v_uid, v_escola, 1, coalesce(p_hash, ''), p_estado);
    return jsonb_build_object('ok', true, 'versao', 1);
  end if;

  if v_atual.versao <> p_versao_esperada then
    return jsonb_build_object(
      'ok', false,
      'conflict', true,
      'versao_remota', v_atual.versao,
      'hash_remoto', v_atual.conteudo_hash
    );
  end if;

  v_nova := v_atual.versao + 1;
  update public.progresso_alunos
  set versao = v_nova,
      conteudo_hash = coalesce(p_hash, ''),
      estado_json = p_estado,
      updated_at = now()
  where user_id = v_uid;

  return jsonb_build_object('ok', true, 'versao', v_nova);
end;
$$;

revoke execute on function public.salvar_progresso_aluno(jsonb, text, integer) from public, anon;
grant execute on function public.salvar_progresso_aluno(jsonb, text, integer) to authenticated;

-- 8. Seed idempotente: Escola #1 (a própria Promover)
insert into public.escolas (slug, nome, cor_primaria, cor_destaque, cor_fundo, exibir_promover, ativa)
values ('promover', 'Promover', '#1D2A44', '#FFD23F', '#FBF7EF', true, true)
on conflict (slug) do nothing;

-- 9. Storage bucket escola-assets (Etapa 4)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'escola-assets',
  'escola-assets',
  true,
  204800,
  array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists escola_assets_select_membro on storage.objects;
create policy escola_assets_select_membro on storage.objects
  for select to authenticated
  using (
    bucket_id = 'escola-assets'
    and (
      (storage.foldername(name))[1] = (select private.minha_escola_id())::text
      or (select private.eh_super_admin())
    )
  );

drop policy if exists escola_assets_insert_staff on storage.objects;
create policy escola_assets_insert_staff on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'escola-assets'
    and case
      when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then (select private.eh_staff_escola(((storage.foldername(name))[1])::uuid))
      else false
    end
  );

drop policy if exists escola_assets_update_staff on storage.objects;
create policy escola_assets_update_staff on storage.objects
  for update to authenticated
  using (
    bucket_id = 'escola-assets'
    and case
      when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then (select private.eh_staff_escola(((storage.foldername(name))[1])::uuid))
      else false
    end
  )
  with check (
    bucket_id = 'escola-assets'
    and case
      when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then (select private.eh_staff_escola(((storage.foldername(name))[1])::uuid))
      else false
    end
  );

drop policy if exists escola_assets_delete_staff on storage.objects;
create policy escola_assets_delete_staff on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'escola-assets'
    and case
      when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then (select private.eh_staff_escola(((storage.foldername(name))[1])::uuid))
      else false
    end
  );
