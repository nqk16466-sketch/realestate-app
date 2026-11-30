import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

// ログインしているユーザーだけが表示できるページを囲むコンポーネント
function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()

  // セッション確認中は待機表示（ログイン画面へ一瞬飛ぶのを防ぐ）
  if (loading) {
    return <p className="loading">読み込み中...</p>
  }

  // 未ログインの場合はログイン画面へリダイレクトする
  if (!session) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
