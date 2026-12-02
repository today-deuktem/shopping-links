# shopping-links

오늘도득템 링크인바이오 — 삼남매 아빠가 고른 육아·살림템 최저가 링크(GitHub Pages 정적 페이지).

- 사이트: https://today-deuktem.github.io/shopping-links/
- 데이터: https://today-deuktem.github.io/shopping-links/products.json

## 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 화면. **상품 카드 3개가 HTML에 정적으로 들어 있다**(JS 없이도 보이고, 크롤러·AI 봇에도 잡힘). head에 title·description·canonical·OG·twitter·favicon·JSON-LD(ItemList) |
| `assets/style.css` | 스타일(모바일 우선, 다크) |
| `assets/app.js` | 덧붙이는 기능만: 번호·상품명 검색(정적 카드를 숨김/표시), `#003` 앵커, products.json에서 고지·업데이트 시각 동기화 |
| `products.json` | 상품 데이터 원본 |
| `assets/og-cover.png` | 공유 카드 1200×630 |
| `assets/favicon.svg`, `assets/apple-touch-icon.png` | 파비콘 |

## products.json 규격

`updated_at`, `disclosure`, `contact`, `items[]`. 각 항목:

- 기본: `no`, `code`(`#003`), `title`, `category`, `price`, `price_text`, `image`, `links[]`(`network`·`label`·`url`), `video_url`, `added_at`, `status`
- 표시용(선택): `icon`(이미지 없을 때 쓸 이모지), `list_price`, `list_price_text`, `discount_rate`, `final_price`, `final_price_text`, `coupon_text`, `shipping_text`

`no`는 재사용하지 않는 고정 번호입니다. 링크가 죽어도 번호는 유지하고 `status`만 `"check"`로 바꿉니다(영상이 이미 "#003"이라고 말했기 때문).

**정적 카드 주의**: 지금은 `index.html`의 카드를 직접 고칩니다. `products.json`만 바꾸면 화면 카드의 가격·배지는 바뀌지 않습니다(고지·업데이트 시각만 반영). 자동 파이프라인을 붙일 때는 `products.json` → `index.html` 카드 생성 단계를 함께 넣어야 합니다.

## 규칙

- 확인된 가격·할인·쿠폰·배송 정보만 적습니다. 모르면 비워 둡니다.
- 이미지가 없으면 번호 대신 이모지 타일을 씁니다(번호 중복 표기 금지).
- 제휴 링크에는 `rel="nofollow sponsored"`.

## 배포

`main` 브랜치 `/(root)` → GitHub Pages 자동 배포. push 후 수십 초 뒤 반영되며, 직후 404는 빌드 중일 수 있습니다.
