-- =====================================================================
-- 不動産管理アプリ：物件テーブル（properties）の作成
-- Supabase ダッシュボードの「SQL Editor」に貼り付けて実行してください。
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. テーブル作成
-- ---------------------------------------------------------------------
create table if not exists public.properties (
  -- 物件ID（自動採番）
  id bigint generated always as identity primary key,

  -- 登録したユーザーのID。
  -- INSERT 時に指定しなくても、ログイン中のユーザーIDが自動で入る。
  -- ユーザーが削除されたら、そのユーザーの物件も一緒に削除する。
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,

  -- 物件名（1〜100文字）
  name text not null
    check (char_length(trim(name)) between 1 and 100),

  -- 家賃（円）。0以上の整数
  rent integer not null
    check (rent >= 0),

  -- エリア名（1〜100文字）
  area text not null
    check (char_length(trim(area)) between 1 and 100),

  -- 間取り（例：1LDK）。1〜20文字
  layout text not null
    check (char_length(trim(layout)) between 1 and 20),

  -- 作成日時・更新日時
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.properties is '不動産管理アプリの物件情報';
comment on column public.properties.user_id is '物件を登録したユーザー（auth.users.id）';
comment on column public.properties.name is '物件名';
comment on column public.properties.rent is '家賃（円）';
comment on column public.properties.area is 'エリア名';
comment on column public.properties.layout is '間取り（例：1LDK）';

-- ユーザーごとの物件検索（RLS の判定にも使われる）を速くするためのインデックス
create index if not exists properties_user_id_idx on public.properties (user_id);

-- ---------------------------------------------------------------------
-- 2. 更新日時（updated_at）を自動で更新するトリガー
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
  before update on public.properties
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. 権限設定
-- ログイン済みユーザー（authenticated）だけが操作でき、
-- 未ログイン（anon）は一切アクセスできないようにする。
-- ---------------------------------------------------------------------
revoke all on public.properties from anon;
grant select, insert, update, delete on public.properties to authenticated;

-- ---------------------------------------------------------------------
-- 4. RLS（行レベルセキュリティ）を有効化
-- 有効にすると、下のポリシーで許可された行しか操作できなくなる。
-- ---------------------------------------------------------------------
alter table public.properties enable row level security;

-- ---------------------------------------------------------------------
-- 5. ポリシー：自分が登録した物件のみ表示・登録・編集・削除できる
-- （select auth.uid()）と書くと、1行ごとではなく1回だけ評価されて高速になる。
-- ---------------------------------------------------------------------

-- 再実行できるように、同名のポリシーがあれば先に削除する
drop policy if exists "自分の物件のみ表示できる" on public.properties;
drop policy if exists "自分の物件としてのみ登録できる" on public.properties;
drop policy if exists "自分の物件のみ編集できる" on public.properties;
drop policy if exists "自分の物件のみ削除できる" on public.properties;

-- 表示（SELECT）：自分の物件だけ見える
create policy "自分の物件のみ表示できる"
  on public.properties
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 登録（INSERT）：他人の user_id を指定して登録することはできない
create policy "自分の物件としてのみ登録できる"
  on public.properties
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 編集（UPDATE）：自分の物件だけ編集でき、持ち主を他人に書き換えることもできない
create policy "自分の物件のみ編集できる"
  on public.properties
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 削除（DELETE）：自分の物件だけ削除できる
create policy "自分の物件のみ削除できる"
  on public.properties
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
