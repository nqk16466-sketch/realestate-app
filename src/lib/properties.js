import { supabase } from './supabase.js'

// 物件テーブルから取得する列
const COLUMNS = 'id, name, rent, area, layout, created_at'

// 一覧取得（SELECT）
// RLS により、ログイン中のユーザーが登録した物件だけが返る
export async function fetchProperties() {
  const { data, error } = await supabase
    .from('properties')
    .select(COLUMNS)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// 新規登録（INSERT）
// user_id はテーブルの初期値（auth.uid()）で自動的にログイン中のユーザーになる
export async function createProperty(values) {
  const { data, error } = await supabase
    .from('properties')
    .insert(values)
    .select(COLUMNS)
    .single()

  if (error) throw error
  return data
}

// 編集（UPDATE）
export async function updateProperty(id, values) {
  const { data, error } = await supabase
    .from('properties')
    .update(values)
    .eq('id', id)
    .select(COLUMNS)
    .single()

  if (error) throw error
  return data
}

// 削除（DELETE）
export async function deleteProperty(id) {
  const { error } = await supabase.from('properties').delete().eq('id', id)

  if (error) throw error
}
