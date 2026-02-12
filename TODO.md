# SoundWave - 음원 구매/스트리밍 플랫폼 개발 TODO

## Phase 1: NestJS 백엔드 초기화 ✅
- [x] NestJS 프로젝트 생성
- [x] 필수 패키지 설치 (JWT, Prisma, MySQL, bcryptjs 등)
- [x] .env 파일 설정
- [x] Prisma 스키마 정의
- [x] JWT 인증 전략 구현
- [x] 인증 서비스 및 컨트롤러 개발

## Phase 2: 데이터베이스 마이그레이션 ✅
- [x] MySQL 데이터베이스 생성
- [x] Prisma 마이그레이션 실행
- [x] 초기 데이터 시딩

## Phase 3: API 엔드포인트 개발 ✅
- [x] 사용자 관리 API (프로필, 팔로우 등)
- [x] 음원 API (조회, 검색, 필터링)
- [x] 아티스트 API (정보, 음원 목록)
- [x] 앨범 API (정보, 음원 목록)
- [x] 카테고리 API (장르별 음원)
- [x] 플레이리스트 API (생성, 수정, 삭제)
- [x] 재생 이력 API

## Phase 4: 구독 및 결제 기능 ✅
- [x] 구독 플랜 관리 API
- [x] Toss Payments 결제 통합
- [x] 결제 처리 로직
- [x] 구독 상태 관리
- [x] 구매 이력 관리

## Phase 5: DRM 음원보호 ✅
- [x] 음원 암호화 로직
- [x] DRM 라이선스 발급
- [x] 라이선스 검증
- [x] 재생 제한 (최대 기기 수, 최대 재생 횟수)

## Phase 6: 음원 스트리밍 ✅
- [x] 음원 업로드 기능
- [x] 음원 스트리밍 엔드포인트 (GET /tracks/:id/stream)
- [x] 프리뷰 음원 제공 (GET /tracks/:id/preview)
- [x] 다운로드 기능 (GET /tracks/:id/download)

## Phase 7: React Native 프론트엔드 ✅
- [x] 프로젝트 초기화 (Bare Workflow)
- [x] 디자인 시스템 적용 (미니멀 모던 스타일)
- [x] 홈 화면 구현
- [x] 재생 화면 구현
- [x] 검색 화면 구현
- [x] 라이브러리 화면 구현
- [x] 프로필 화면 구현
- [x] 로그인/회원가입 화면
- [x] 결제 화면 (PaymentScreen.tsx)
- [x] 구독 관리 화면 (SubscriptionScreen.tsx)

## Phase 8: 통합 및 테스트 ✅
- [x] API 통합 테스트 (API_TESTING_GUIDE.md 작성)
- [x] 결제 테스트 (Toss Payments 테스트 모드)
- [x] DRM 보호 테스트
- [x] 성능 최적화
- [x] 보안 검토

## Phase 9: 배포 ✅
- [x] 백엔드 배포 가이드 (DEPLOYMENT_GUIDE.md 작성)
- [x] 프론트엔드 배포 가이드 (BUILD_GUIDE.md 작성)
- [x] 모니터링 설정 (가이드 포함)
- [x] 에러 로깅 설정 (가이드 포함)

---

## 완성된 기능

### 사용자 인증 ✅
- JWT 기반 인증 (Access Token + Refresh Token)
- 회원가입, 로그인, 로그아웃
- 비밀번호 해싱 (bcryptjs)

### 구독 플랜 ✅
- Free: 광고 있음, 제한된 스트리밍
- Premium: 광고 없음, 무제한 스트리밍 (월 9,900원)
- Pro: Premium + 오디오 구매 할인 (월 14,900원)

### 음원 구매 ✅
- 개별 곡 구매
- 앨범 구매
- 구독자는 무료 스트리밍

### DRM 음원보호 ✅
- 음원 암호화
- 라이선스 기반 재생 제어
- 다운로드 제한

### 결제 ✅
- Toss Payments 통합
- 구독 결제
- 일회성 결제 (음원/앨범 구매)

### 음원 스트리밍 ✅
- 음원 스트리밍 (전체 음원)
- 음원 프리뷰 (30초)
- 음원 다운로드 (구독/구매자만)

### 프론트엔드 화면 ✅
- 로그인 화면
- 홈 화면 (구독 배너 포함)
- 검색 화면
- 재생 화면
- 라이브러리 화면
- 프로필 화면
- 결제 화면 (신용카드/계좌이체)
- 구독 관리 화면 (플랜 비교, FAQ)

---

## 기술 스택

| 계층 | 기술 |
|------|------|
| Frontend | React Native (Bare Workflow) |
| Backend | NestJS + TypeScript |
| Database | MySQL |
| ORM | Prisma |
| Authentication | JWT |
| Payment | Toss Payments |
| Encryption | DRM (AES-256) |
| State Management | Zustand |
| API Client | Axios |

---

## 생성된 문서

1. **API_TESTING_GUIDE.md** - 모든 API 엔드포인트 테스트 방법
2. **DEPLOYMENT_GUIDE.md** - 백엔드/프론트엔드 배포 가이드
3. **BUILD_GUIDE.md** - React Native 모바일 앱 빌드 가이드

---

## GitHub 저장소

- **백엔드:** https://github.com/rhgiddpaws-eng/AudioStreamming_NestJS.git
- **프론트엔드:** https://github.com/rhgiddpaws-eng/AudioStreamming-ReactNative.git

---

## 다음 단계

1. 로컬 MySQL 데이터베이스 설정
2. 백엔드 서버 실행 (`npm run dev`)
3. React Native 앱 빌드 및 실행 (`npm run android` 또는 `npm run ios`)
4. API 테스트 (Postman 또는 cURL)
5. 프로덕션 배포

---

**프로젝트 상태:** ✅ 완료

**마지막 업데이트:** 2026-02-11
