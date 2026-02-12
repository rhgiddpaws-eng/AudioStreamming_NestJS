# SoundWave API 통합 테스트 가이드

## 개요

이 문서는 SoundWave 백엔드 API의 모든 엔드포인트를 테스트하는 방법을 설명합니다.

---

## 1. 인증 (Authentication)

### 회원가입
```bash
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**응답:**
```json
{
  "success": true,
  "message": "회원가입이 완료되었습니다.",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 로그인
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 토큰 갱신
```bash
POST /auth/refresh
Authorization: Bearer {refreshToken}
```

---

## 2. 음원 (Tracks)

### 모든 음원 조회
```bash
GET /tracks?skip=0&take=20
```

**응답:**
```json
{
  "data": [
    {
      "id": "track_id",
      "title": "Song Title",
      "artist": { "id": "artist_id", "name": "Artist Name" },
      "album": { "id": "album_id", "title": "Album Title" },
      "category": { "id": "category_id", "name": "K-pop" },
      "duration": 180,
      "playCount": 1000,
      "likeCount": 50,
      "price": 1900,
      "createdAt": "2026-02-11T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "skip": 0,
    "take": 20,
    "pages": 5
  }
}
```

### 음원 상세 조회
```bash
GET /tracks/{trackId}
```

### 음원 검색
```bash
GET /tracks/search/{query}?skip=0&take=20
```

예: `GET /tracks/search/BTS?skip=0&take=20`

### 카테고리별 음원
```bash
GET /tracks/category/{categoryId}?skip=0&take=20
```

### 아티스트별 음원
```bash
GET /tracks/artist/{artistId}?skip=0&take=20
```

### 인기 음원 (트렌딩)
```bash
GET /tracks/trending/all?skip=0&take=20
```

### 음원 스트리밍
```bash
GET /tracks/{trackId}/stream
```

**응답:** MP3 스트림 (Content-Type: audio/mpeg)

### 음원 다운로드 (인증 필요)
```bash
GET /tracks/{trackId}/download
Authorization: Bearer {accessToken}
```

**조건:** 사용자가 구독 중이거나 음원을 구매한 경우만 가능

### 음원 프리뷰 (30초)
```bash
GET /tracks/{trackId}/preview
```

### 음원 재생 기록
```bash
POST /tracks/{trackId}/play
```

### 음원 좋아요 추가
```bash
POST /tracks/{trackId}/like
Authorization: Bearer {accessToken}
```

### 음원 좋아요 제거
```bash
DELETE /tracks/{trackId}/like
Authorization: Bearer {accessToken}
```

### 사용자 좋아요 음원 조회
```bash
GET /tracks/user/liked/all?skip=0&take=20
Authorization: Bearer {accessToken}
```

---

## 3. 구독 (Subscriptions)

### 구독 플랜 조회
```bash
GET /subscriptions/plans
```

**응답:**
```json
[
  {
    "id": "free",
    "name": "Free",
    "price": 0,
    "features": ["광고 포함", "기본 음질"]
  },
  {
    "id": "premium",
    "name": "Premium",
    "price": 9900,
    "features": ["광고 없음", "고음질"]
  },
  {
    "id": "pro",
    "name": "Pro",
    "price": 14900,
    "features": ["모든 Premium 기능", "음원 구매 할인"]
  }
]
```

### 현재 구독 조회
```bash
GET /subscriptions/current
Authorization: Bearer {accessToken}
```

### 구독 생성 (결제 후)
```bash
POST /subscriptions/create
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "planId": "premium"
}
```

### 구독 취소
```bash
POST /subscriptions/cancel
Authorization: Bearer {accessToken}
```

---

## 4. 결제 (Payments)

### 구독 결제 승인
```bash
POST /payments/subscription/approve
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "planId": "premium",
  "paymentKey": "toss_payment_key",
  "orderId": "ORDER_1234567890",
  "amount": 9900
}
```

### 음원 구매 승인
```bash
POST /payments/track/approve
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "trackId": "track_id",
  "paymentKey": "toss_payment_key",
  "orderId": "ORDER_1234567890",
  "amount": 1900
}
```

### 앨범 구매 승인
```bash
POST /payments/album/approve
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "albumId": "album_id",
  "paymentKey": "toss_payment_key",
  "orderId": "ORDER_1234567890",
  "amount": 9900
}
```

### 결제 취소
```bash
POST /payments/cancel/{paymentKey}
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "cancelReason": "사용자 요청"
}
```

### 결제 조회
```bash
GET /payments/{paymentKey}
```

### 사용자 결제 이력
```bash
GET /payments/history/all?skip=0&take=20
Authorization: Bearer {accessToken}
```

### 결제 통계 (관리자용)
```bash
GET /payments/stats/all
```

---

## 5. 아티스트 (Artists)

### 모든 아티스트 조회
```bash
GET /artists?skip=0&take=20
```

### 아티스트 상세 조회
```bash
GET /artists/{artistId}
```

### 아티스트 검색
```bash
GET /artists/search/{query}?skip=0&take=20
```

---

## 6. 앨범 (Albums)

### 모든 앨범 조회
```bash
GET /albums?skip=0&take=20
```

### 앨범 상세 조회
```bash
GET /albums/{albumId}
```

### 앨범 검색
```bash
GET /albums/search/{query}?skip=0&take=20
```

---

## 7. 카테고리 (Categories)

### 모든 카테고리 조회
```bash
GET /categories
```

### 카테고리별 음원
```bash
GET /categories/{categoryId}/tracks?skip=0&take=20
```

---

## 8. DRM 음원보호

### 라이선스 발급
```bash
POST /drm/license/issue
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "trackId": "track_id",
  "deviceId": "device_id"
}
```

**응답:**
```json
{
  "licenseKey": "drm_license_key",
  "expiresAt": "2026-03-11T00:00:00Z",
  "maxDevices": 5,
  "maxPlayCount": -1
}
```

### 라이선스 검증
```bash
POST /drm/license/validate
Content-Type: application/json

{
  "licenseKey": "drm_license_key",
  "trackId": "track_id",
  "deviceId": "device_id"
}
```

---

## 테스트 시나리오

### 시나리오 1: 회원가입 및 로그인
1. POST `/auth/signup` - 회원가입
2. POST `/auth/login` - 로그인 (accessToken 획득)
3. GET `/tracks` - 음원 조회 (accessToken 사용)

### 시나리오 2: 음원 검색 및 재생
1. GET `/tracks/search/BTS` - 음원 검색
2. GET `/tracks/{trackId}` - 음원 상세 조회
3. POST `/tracks/{trackId}/play` - 재생 기록
4. GET `/tracks/{trackId}/stream` - 음원 스트리밍

### 시나리오 3: 구독 및 결제
1. GET `/subscriptions/plans` - 플랜 조회
2. POST `/payments/subscription/approve` - 결제 승인
3. POST `/subscriptions/create` - 구독 생성
4. GET `/subscriptions/current` - 현재 구독 조회

### 시나리오 4: 음원 구매
1. GET `/tracks/{trackId}` - 음원 조회
2. POST `/payments/track/approve` - 결제 승인
3. GET `/tracks/{trackId}/download` - 음원 다운로드

---

## cURL 예제

### 회원가입
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### 로그인
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### 음원 조회 (인증 필요)
```bash
curl -X GET "http://localhost:3000/tracks/user/liked/all" \
  -H "Authorization: Bearer {accessToken}"
```

### 음원 스트리밍
```bash
curl -X GET "http://localhost:3000/tracks/{trackId}/stream" \
  -o track.mp3
```

---

## 에러 응답

### 인증 실패
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Invalid credentials"
}
```

### 리소스 없음
```json
{
  "statusCode": 404,
  "message": "Not Found",
  "error": "Track not found"
}
```

### 결제 실패
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "결제 승인 실패: 카드 한도 초과"
}
```

---

## 테스트 도구

### Postman
1. [Postman 다운로드](https://www.postman.com/downloads/)
2. 위의 API 엔드포인트를 Postman에서 테스트

### cURL
```bash
# 모든 음원 조회
curl http://localhost:3000/tracks

# 음원 검색
curl "http://localhost:3000/tracks/search/BTS"

# 음원 스트리밍
curl http://localhost:3000/tracks/{trackId}/stream -o track.mp3
```

### Thunder Client (VS Code)
1. VS Code에서 Thunder Client 확장 설치
2. 위의 API 엔드포인트를 Thunder Client에서 테스트

---

## 환경 변수 설정

`.env` 파일에 다음을 설정하세요:

```env
# 데이터베이스
DATABASE_URL=mysql://user:password@localhost:3306/soundwave

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRATION=3600

# Toss Payments
TOSS_PAYMENTS_CLIENT_KEY=your_client_key
TOSS_PAYMENTS_SECRET_KEY=your_secret_key

# 포트
PORT=3000
```

---

## 주의사항

1. **테스트 모드**: Toss Payments는 테스트 모드에서 실제 결제가 발생하지 않습니다.
2. **토큰 만료**: accessToken은 1시간 후 만료되므로 refreshToken을 사용하여 갱신하세요.
3. **DRM 라이선스**: 음원 다운로드 시 DRM 라이선스가 필요합니다.
4. **레이트 제한**: API는 분당 100개의 요청으로 제한됩니다.

---

## 지원

문제가 발생하면 다음을 확인하세요:

1. 백엔드 서버가 실행 중인지 확인 (`npm run dev`)
2. 데이터베이스 연결 확인
3. 환경 변수 설정 확인
4. 토큰 유효성 확인

---

**마지막 업데이트:** 2026-02-11
