import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

// ログイン画面・会員登録画面用：ログイン済みなら物件一覧へ移動させる
function PublicOnlyRoute({ children }) {
  const { session, loading } = useAuth()

  if (loading) {
    return <p className="loading">読み込み中...</p>
  }

  if (session) {
    return <Navigate to="/properties" replace />
  }

  return children
}

export default PublicOnlyRoute
