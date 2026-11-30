import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import {
  createProperty,
  deleteProperty,
  fetchProperties,
  updateProperty,
} from '../lib/properties.js'
import { useAuth } from '../contexts/AuthContext.jsx'
import PropertyCard from '../components/PropertyCard.jsx'
import PropertyForm from '../components/PropertyForm.jsx'

// 物件一覧画面（ログイン後に表示）
function PropertyListPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  // 編集中の物件ID（編集していないときは null）
  const [editingId, setEditingId] = useState(null)
  // 削除処理中の物件ID
  const [deletingId, setDeletingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  // 画面を開いたときに物件一覧を取得する（SELECT）
  useEffect(() => {
    // 画面を離れた後に結果が返ってきても state を更新しないためのフラグ
    let ignore = false

    fetchProperties()
      .then((data) => {
        if (!ignore) setProperties(data)
      })
      .catch((error) => {
        if (!ignore) setErrorMessage(`物件一覧の取得に失敗しました：${error.message}`)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  // 新規登録（INSERT）：登録した物件を一覧の先頭に追加する
  async function addProperty(values) {
    const created = await createProperty(values)
    setProperties((prev) => [created, ...prev])
  }

  // 編集（UPDATE）：更新後の内容で一覧を置き換え、編集モードを終了する
  async function saveProperty(id, values) {
    const updated = await updateProperty(id, values)
    setProperties((prev) => prev.map((property) => (property.id === id ? updated : property)))
    setEditingId(null)
  }

  // 削除（DELETE）：確認ダイアログで OK のときだけ削除する
  async function removeProperty(property) {
    if (!window.confirm(`「${property.name}」を削除しますか？`)) return

    setErrorMessage('')
    setDeletingId(property.id)
    try {
      await deleteProperty(property.id)
      setProperties((prev) => prev.filter((item) => item.id !== property.id))
    } catch (error) {
      setErrorMessage(`削除に失敗しました：${error.message}`)
    } finally {
      setDeletingId(null)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    // Supabase からログアウトし、ログイン画面へ戻る
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="property-page">
      <header className="app-header">
        <h1>物件一覧</h1>
        <div className="header-user">
          <span className="user-email">{user?.email}</span>
          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'ログアウト中...' : 'ログアウト'}
          </button>
        </div>
      </header>

      <main className="property-main">
        {/* 新規登録フォーム */}
        <section className="new-property">
          <h2>物件を登録する</h2>
          <PropertyForm submitLabel="登録" onSubmit={addProperty} resetOnSuccess />
        </section>

        {errorMessage && <p className="error-message page-error">{errorMessage}</p>}

        {/* 物件一覧 */}
        {loading ? (
          <p className="loading">読み込み中...</p>
        ) : properties.length === 0 ? (
          <p className="empty-message">登録された物件はまだありません。</p>
        ) : (
          <div className="property-grid">
            {properties.map((property) =>
              property.id === editingId ? (
                // 編集中の物件はカードの代わりに編集フォームを表示する
                <div key={property.id} className="property-card editing">
                  <PropertyForm
                    initialValues={property}
                    submitLabel="保存"
                    onSubmit={(values) => saveProperty(property.id, values)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onEdit={() => setEditingId(property.id)}
                  onDelete={() => removeProperty(property)}
                  deleting={deletingId === property.id}
                />
              ),
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default PropertyListPage
