import { useState, useRef } from 'react'
import './App.css'

function App() {
  const [photo, setPhoto] = useState<string | null>(null)
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => setPhoto(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    alert(`등록 완료!\n키: ${height}cm / 몸무게: ${weight}kg`)
  }

  return (
    <div className="page">
      <header className="header">
        <span className="logo">✦ STYLIST</span>
        <p className="subtitle">나만의 AI 스타일 추천 서비스</p>
      </header>

      <main className="card">
        <h1 className="card-title">프로필 입력</h1>
        <p className="card-desc">사진과 신체 정보를 입력하면 맞춤 스타일을 추천해드려요.</p>

        <form onSubmit={handleSubmit} className="form">
          <div className="photo-section">
            <div
              className={`photo-area${photo ? ' has-photo' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {photo ? (
                <img src={photo} alt="업로드된 사진" className="photo-preview" />
              ) : (
                <div className="photo-placeholder">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span>사진 업로드</span>
                  <span className="photo-hint">클릭하여 사진 선택</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden-input"
            />
            {photo && (
              <button
                type="button"
                className="change-photo-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                사진 변경
              </button>
            )}
          </div>

          <div className="input-group">
            <label className="label" htmlFor="height">키</label>
            <div className="input-wrapper">
              <input
                id="height"
                type="number"
                min="100"
                max="250"
                value={height}
                onChange={e => setHeight(e.target.value)}
                placeholder="예: 165"
                className="input"
                required
              />
              <span className="unit">cm</span>
            </div>
          </div>

          <div className="input-group">
            <label className="label" htmlFor="weight">몸무게</label>
            <div className="input-wrapper">
              <input
                id="weight"
                type="number"
                min="30"
                max="200"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                placeholder="예: 55"
                className="input"
                required
              />
              <span className="unit">kg</span>
            </div>
          </div>

          <button type="submit" className="submit-btn">
            스타일 추천 받기
          </button>
        </form>
      </main>
    </div>
  )
}

export default App
