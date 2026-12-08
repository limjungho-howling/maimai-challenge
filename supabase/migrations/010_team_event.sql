-- E팀 팀내 이벤트: 2인 1팀, 팀별 과제곡 5곡, 관리자 수동 달성 체크.
create table if not exists public.event_teams (
  id uuid primary key default gen_random_uuid(),
  team_number smallint not null unique,
  created_at timestamptz not null default now()
);

-- Deliberately not linked to profiles: participants do not need a site account.
create table if not exists public.event_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.event_teams(id) on delete cascade,
  position smallint not null check (position in (1, 2)),
  name text not null,
  nickname text,
  created_at timestamptz not null default now(),
  unique (team_id, position)
);

create table if not exists public.event_team_songs (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.event_teams(id) on delete cascade,
  slot smallint not null check (slot between 1 and 5),
  chart_id uuid not null references public.song_charts(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (team_id, slot),
  unique (team_id, chart_id)
);

-- A row means the goal is achieved. achieved_at is entered by the admin (the
-- time of the play, not of the check) because it decides ties.
create table if not exists public.event_achievements (
  id uuid primary key default gen_random_uuid(),
  team_song_id uuid not null references public.event_team_songs(id) on delete cascade,
  member_id uuid not null references public.event_members(id) on delete cascade,
  goal text not null check (goal in ('sss_plus', 'fc_plus', 'fsdx')),
  achieved_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (team_song_id, member_id, goal)
);

create index if not exists event_achievements_team_song_idx
  on public.event_achievements (team_song_id);

alter table public.event_teams enable row level security;
alter table public.event_members enable row level security;
alter table public.event_team_songs enable row level security;
alter table public.event_achievements enable row level security;

-- Readable by anyone. No insert/update/delete policy, so only the service role
-- (admin server actions) can write.
create policy "Public event teams are readable"
  on public.event_teams for select using (true);

create policy "Public event members are readable"
  on public.event_members for select using (true);

create policy "Public event team songs are readable"
  on public.event_team_songs for select using (true);

create policy "Public event achievements are readable"
  on public.event_achievements for select using (true);

insert into public.event_teams (team_number)
select generate_series(1, 11)
on conflict (team_number) do nothing;

insert into public.event_members (team_id, position, name, nickname)
select t.id, roster.position, roster.name, roster.nickname
from (
  values
    (1, 1, '솔도라', 'Ｅ．ＧＣＡ'),
    (1, 2, '함초김', 'Ｅ．ｈａｍｃｈｏ'),
    (2, 1, '휴먼', 'Ｅ．ＨＵＭ∀Ｎ'),
    (2, 2, '아키브', 'Ｅ．ＡＫＩＢＥ'),
    (3, 1, '섭', 'Ｅ．ＳＡＪＡ'),
    (3, 2, 'Mnet', 'Ｅ．ｇｇ'),
    (4, 1, '실험쥐', 'ｌａｂ＿ｒａｔ'),
    (4, 2, '제로', 'Ｅ．Ｚёγｏ†'),
    (5, 1, 'nickgive', 'Ｅ．ＮＧ☆'),
    (5, 2, '유키', 'Ｅ．ＹＵＫＩ'),
    (6, 1, '씨구', 'Ｅ．Ｃ９０９'),
    (6, 2, '승엽', 'Ｅ．ＳＹ'),
    (7, 1, '오토캐드', 'Ｅ．Ａ－ＫＡＤ'),
    (7, 2, '스카이블루', 'Ｅ．ＢＬＵＥ'),
    (8, 1, '멀티플', 'Ｅ．ＭＵＬＴＰＬ'),
    (8, 2, '힐카', 'Ｅ．Ｈ３４ＬＫ４'),
    (9, 1, 'john0716', 'Ｅ．ＪＯＨＮ'),
    (9, 2, '컴틀', 'Ｅ．ＣＭＴＬ'),
    (10, 1, '써니', 'Ｅ．ＳＵＮ．Ｅ'),
    (10, 2, '한철', 'Ｅ．ＨＣ＿'),
    (11, 1, '아메쨩', 'Ｅ．ＡＭＥＣＨＡ'),
    (11, 2, '이로운', 'Ｅ．ｉｒｏｕｎ♪')
) as roster (team_number, position, name, nickname)
join public.event_teams t on t.team_number = roster.team_number
on conflict (team_id, position) do nothing;
