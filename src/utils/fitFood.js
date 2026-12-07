// 선반용 일러스트는 그림마다 음식 크기·위치가 달라서, 불러온 뒤 투명하지 않은 부분(음식)만 재서
// 모든 음식을 같은 폭으로 맞추고 가운데·바닥을 접시 안쪽 바닥에 붙여요.
// centerX·floorY는 이미지를 감싼 칸 기준 접시 바닥 가운데 좌표(px)
const FOOD_WIDTH = 84 // 접시(123px) 안쪽 바닥 폭
const MAX_HEIGHT = 72 // 키 큰 음식(케이크·푸딩)이 너무 솟지 않게

export function fitFood(centerX, floorY) {
  return (e) => {
    const img = e.currentTarget
    try {
      const w = img.naturalWidth
      const h = img.naturalHeight
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0)
      const { data } = ctx.getImageData(0, 0, w, h)
      let minX = w, maxX = -1, minY = h, maxY = -1
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 24) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
          }
        }
      }
      if (maxX >= 0) {
        const scale = Math.min(FOOD_WIDTH / (maxX - minX + 1), MAX_HEIGHT / (maxY - minY + 1))
        img.style.width = `${w * scale}px`
        img.style.left = `${centerX - ((minX + maxX + 1) / 2) * scale}px`
        img.style.top = `${floorY - (maxY + 1) * scale}px`
      }
    } catch {
      // 다른 주소 그림이라 픽셀을 못 읽으면 CSS 기본 위치 그대로 둬요
    }
    img.style.opacity = 1
  }
}
