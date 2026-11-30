import { useState } from 'react'

// フォームの初期値（新規登録用）
const EMPTY_VALUES = { name: '', rent: '', area: '', layout: '' }

// 物件の新規登録・編集で共通して使うフォーム
// - initialValues: 編集時の初期値（新規登録時は省略）
// - submitLabel:   送信ボタンの文言
// - onSubmit:      送信時の処理（失敗したら例外を投げる）
// - onCancel:      キャンセル時の処理（省略するとキャンセルボタンを出さない）
// - resetOnSuccess: 送信成功後に入力欄を空にするか
function PropertyForm({ initialValues, submitLabel, onSubmit, onCancel, resetOnSuccess = false }) {
  const [values, setValues] = useState(() => toFormValues(initialValues))
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 入力欄の変更を values に反映する
  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    try {
      // 前後の空白を取り除き、家賃は数値に変換して渡す
      await onSubmit({
        name: values.name.trim(),
        rent: Number(values.rent),
        area: values.area.trim(),
        layout: values.layout.trim(),
      })
      if (resetOnSuccess) {
        setValues(EMPTY_VALUES)
      }
    } catch (error) {
      setErrorMessage(`保存に失敗しました：${error.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="property-form" onSubmit={handleSubmit}>
      <label>
        物件名
        <input name="name" value={values.name} onChange={handleChange} maxLength={100} required />
      </label>

      <label>
        家賃（円）
        <input
          name="rent"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          value={values.rent}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        エリア名
        <input name="area" value={values.area} onChange={handleChange} maxLength={100} required />
      </label>

      <label>
        間取り
        <input
          name="layout"
          value={values.layout}
          onChange={handleChange}
          placeholder="例：1LDK"
          maxLength={20}
          required
        />
      </label>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? '保存中...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary-button" onClick={onCancel} disabled={submitting}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  )
}

// 物件データをフォーム用の値（すべて文字列）に変換する
function toFormValues(property) {
  if (!property) return EMPTY_VALUES
  return {
    name: property.name,
    rent: String(property.rent),
    area: property.area,
    layout: property.layout,
  }
}

export default PropertyForm
