// 家賃を「￥128,000」の形式に整える
const yenFormatter = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' })

// 物件1件分を表示するカード
// - onEdit:   編集ボタンを押したときの処理
// - onDelete: 削除ボタンを押したときの処理
// - deleting: 削除処理中かどうか
function PropertyCard({ property, onEdit, onDelete, deleting }) {
  return (
    <article className="property-card">
      <div className="property-card-header">
        <h2 className="property-name">{property.name}</h2>
        <span className="property-layout">{property.layout}</span>
      </div>
      <p className="property-rent">
        {yenFormatter.format(property.rent)}
        <span className="property-rent-unit"> / 月</span>
      </p>
      <p className="property-area">{property.area}</p>

      <div className="card-actions">
        <button type="button" className="secondary-button" onClick={onEdit} disabled={deleting}>
          編集
        </button>
        <button type="button" className="danger-button" onClick={onDelete} disabled={deleting}>
          {deleting ? '削除中...' : '削除'}
        </button>
      </div>
    </article>
  )
}

export default PropertyCard
