import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { approveMenu, getAdminMenu } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import Button from '../../components/Button'
import TextField from '../../components/TextField'
import plate from '../../assets/main/plate.png'
import imageIcon from '../../assets/admin/image.svg'
import { fitFood } from '../../utils/fitFood'
import styles from './Admin.module.css'

const NUTRIENTS = [
  { key: 'calories', label: '칼로리 (kcal)' },
  { key: 'carbs', label: '탄수화물 (g)' },
  { key: 'protein', label: '단백질 (g)' },
  { key: 'fat', label: '지방 (g)' },
]

const emptySubstitute = () => ({ id: crypto.randomUUID(), originalName: '', substituteName: '', amount: '' })

// 일러스트 고르기 칸: 고르기 전엔 점선 안내, 고르면 미리보기 + 파일 이름 + [다시 선택하기]
function IllustrationUpload({ title, description, guide, file, onChange, renderPreview }) {
  const [preview, setPreview] = useState('')

  // 미리보기 주소는 다른 파일을 고르거나 화면을 나가면 정리해요
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  function choose(next) {
    if (!next) return
    onChange(next)
    setPreview(URL.createObjectURL(next))
  }

  return (
    <div className={styles.section} style={{ gap: 8 }}>
      <div className={styles.uploadLabel}>
        <p>
          <strong>{title}</strong>
        </p>
        <p>
          <span>{description}</span>
        </p>
      </div>
      <label className={file ? styles.uploadDone : styles.upload}>
        <input
          type="file"
          accept="image/png"
          className={styles.fileInput}
          onChange={(e) => choose(e.target.files[0])}
          aria-label={title}
        />
        {file ? renderPreview(preview) : <img src={imageIcon} alt="" width="50" height="50" />}
        <span>{file ? `${file.name} · 선택 완료` : guide}</span>
        <span className={styles.fileButton}>{file ? '다시 선택하기' : '파일 선택하기'}</span>
      </label>
    </div>
  )
}

// 28-1·28-2 승인 정보 입력 (/admin/menus/:menuId/approve)
// 일러스트 2장은 필수, 영양 정보는 자동 계산값을 고칠 수 있고, 대체 재료는 선택
export default function AdminMenuApprove() {
  const { menuId } = useParams()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(null)
  const [shelfImage, setShelfImage] = useState(null)
  const [detailImage, setDetailImage] = useState(null)
  const [nutrition, setNutrition] = useState({ calories: '', carbs: '', protein: '', fat: '' })
  const [substitutes, setSubstitutes] = useState([emptySubstitute()])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getAdminMenu(menuId, { signal })
      .then((data) => {
        if (signal.aborted) return
        setMenu(data)
        const value = (v) => (v == null ? '' : String(v))
        setNutrition({
          calories: value(data.calories),
          carbs: value(data.nutrients?.carbs),
          protein: value(data.nutrients?.protein),
          fat: value(data.nutrients?.fat),
        })
        if (data.substitutes.length > 0) {
          setSubstitutes(data.substitutes.map((s) => ({ ...s, amount: s.amount ?? '', id: crypto.randomUUID() })))
        }
      })
      .catch((err) => !signal.aborted && setError(err.message))
    return () => controller.abort()
  }, [menuId])

  function updateSubstitute(id, field, value) {
    setSubstitutes((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
  }

  async function submit() {
    setError('')
    setSubmitting(true)
    // 빈 칸은 보내지 않아요 (보내지 않은 영양값은 서버에 있던 값 그대로)
    const number = (v) => (v.trim() === '' ? undefined : Number(v))
    const filled = substitutes.filter((s) => s.originalName.trim() && s.substituteName.trim())
    try {
      await approveMenu(
        menuId,
        {
          calories: number(nutrition.calories),
          carbs: number(nutrition.carbs),
          protein: number(nutrition.protein),
          fat: number(nutrition.fat),
          substitutes: filled.map((s) => ({
            originalName: s.originalName.trim(),
            substituteName: s.substituteName.trim(),
            amount: s.amount.trim() || null,
          })),
        },
        shelfImage,
        detailImage,
      )
      // 승인하면 검수 목록으로 (상세·승인 화면 두 단계를 되돌아가요)
      navigate(-2)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  const invalidNumber = Object.values(nutrition).some((v) => v.trim() !== '' && Number.isNaN(Number(v)))

  return (
    <div className={styles.screen}>
      <BackHeader title="공유식단" />
      {!menu && error && <p className={styles.empty}>{error}</p>}

      {menu && (
        <>
          <div className={styles.body} style={{ gap: 24, paddingTop: 8, paddingBottom: 24 }}>
            <div>
              <h1 className={styles.pageTitle} style={{ fontSize: 23 }}>
                {menu.name}
              </h1>
              <p className={styles.sub} style={{ marginTop: 4 }}>
                작성자 {menu.authorName} · 승인 전에 아래 정보를 채워 주세요
              </p>
            </div>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                식단 일러스트 <small>필수</small>
              </h2>
              <IllustrationUpload
                title="선반용 일러스트"
                description="식단 목록 냉장고 선반의 접시 위에 올라가요"
                guide="PNG 투명 배경 · 420 × 351px · 기본 메뉴와 같은 구도"
                file={shelfImage}
                onChange={setShelfImage}
                renderPreview={(url) => (
                  <span className={styles.shelfPreview}>
                    <img src={plate} alt="" />
                    <img src={url} alt="선반용 일러스트 미리보기" onLoad={fitFood(75, 63)} />
                  </span>
                )}
              />
              <IllustrationUpload
                title="상세용 일러스트"
                description="메뉴 상세 대표 이미지와 인기 메뉴에 쓰여요"
                guide="PNG 투명 배경 · 1:1 · 권장 320 × 320px"
                file={detailImage}
                onChange={setDetailImage}
                renderPreview={(url) => <img src={url} alt="상세용 일러스트 미리보기" className={styles.detailPreview} />}
              />
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                영양 정보 <span className={styles.autoBadge}>자동 계산됨 · 1인분</span>
              </h2>
              <div className={styles.pair}>
                {NUTRIENTS.slice(0, 2).map((n) => (
                  <TextField
                    key={n.key}
                    label={n.label}
                    inputMode="decimal"
                    value={nutrition[n.key]}
                    onChange={(e) => setNutrition((prev) => ({ ...prev, [n.key]: e.target.value }))}
                  />
                ))}
              </div>
              <div className={styles.pair}>
                {NUTRIENTS.slice(2).map((n) => (
                  <TextField
                    key={n.key}
                    label={n.label}
                    inputMode="decimal"
                    value={nutrition[n.key]}
                    onChange={(e) => setNutrition((prev) => ({ ...prev, [n.key]: e.target.value }))}
                  />
                ))}
              </div>
              <div className={styles.note}>
                {menu.unmatchedIngredients.length > 0 && (
                  <p>계산에서 빠진 재료: {menu.unmatchedIngredients.join(', ')}</p>
                )}
                <p>사용자가 입력한 재료로 계산했어요. 값이 이상하면 고쳐 주세요. 고친 값으로 저장돼요.</p>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                대체 재료 <small>선택</small>
              </h2>
              {substitutes.map((s) => (
                <div key={s.id} className={styles.pair} style={{ gap: 8 }}>
                  <TextField
                    label="원재료"
                    value={s.originalName}
                    maxLength={50}
                    onChange={(e) => updateSubstitute(s.id, 'originalName', e.target.value)}
                  />
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                  <TextField
                    label="대체 재료"
                    value={s.substituteName}
                    maxLength={50}
                    onChange={(e) => updateSubstitute(s.id, 'substituteName', e.target.value)}
                  />
                </div>
              ))}
              <button
                type="button"
                className={styles.addButton}
                onClick={() => setSubstitutes((prev) => [...prev, emptySubstitute()])}
              >
                + 대체 재료 추가
              </button>
            </section>

            {(error || invalidNumber) && (
              <p className={styles.error} role="alert">
                {invalidNumber ? '영양 정보에는 숫자만 입력해 주세요' : error}
              </p>
            )}
          </div>

          <div className={styles.actionBar}>
            <Button onClick={submit} disabled={!shelfImage || !detailImage || invalidNumber || submitting}>
              승인 완료
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
