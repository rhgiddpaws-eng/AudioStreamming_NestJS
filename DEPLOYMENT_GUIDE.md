# SoundWave 배포 가이드

## 개요

이 문서는 SoundWave 백엔드와 React Native 프론트엔드를 프로덕션 환경에 배포하는 방법을 설명합니다.

---

## 1. 백엔드 배포 (NestJS + MySQL)

### 1.1 환경 준비

#### 필요한 것
- Node.js 18+ 
- MySQL 8+
- PM2 또는 Docker
- AWS, Google Cloud, 또는 다른 클라우드 서비스

#### 환경 변수 설정

프로덕션 `.env` 파일 생성:

```env
# 데이터베이스
DATABASE_URL=mysql://prod_user:secure_password@prod-db-host:3306/soundwave_prod

# JWT
JWT_SECRET=your_very_secure_jwt_secret_key_min_32_chars
JWT_EXPIRATION=3600

# Toss Payments (프로덕션 키)
TOSS_PAYMENTS_CLIENT_KEY=prod_client_key
TOSS_PAYMENTS_SECRET_KEY=prod_secret_key

# 포트
PORT=3000

# 환경
NODE_ENV=production

# CORS
CORS_ORIGIN=https://soundwave-app.com

# 로깅
LOG_LEVEL=info
```

### 1.2 로컬에서 빌드 및 테스트

```bash
# 프로젝트 디렉토리로 이동
cd soundwave-backend

# 의존성 설치
npm install

# 타입스크립트 컴파일
npm run build

# 프로덕션 서버 시작
npm run start
```

### 1.3 Docker를 사용한 배포

#### Dockerfile 생성

```dockerfile
FROM node:18-alpine

WORKDIR /app

# 의존성 설치
COPY package*.json ./
RUN npm ci --only=production

# 소스 코드 복사
COPY . .

# 빌드
RUN npm run build

# 포트 노출
EXPOSE 3000

# 서버 시작
CMD ["npm", "run", "start"]
```

#### docker-compose.yml 생성

```yaml
version: '3.8'

services:
  db:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: soundwave_prod
      MYSQL_USER: soundwave_user
      MYSQL_PASSWORD: secure_password
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  api:
    build: .
    environment:
      DATABASE_URL: mysql://soundwave_user:secure_password@db:3306/soundwave_prod
      JWT_SECRET: your_jwt_secret
      TOSS_PAYMENTS_CLIENT_KEY: prod_client_key
      TOSS_PAYMENTS_SECRET_KEY: prod_secret_key
      NODE_ENV: production
    ports:
      - "3000:3000"
    depends_on:
      - db
    restart: always

volumes:
  mysql_data:
```

#### Docker 배포

```bash
# 이미지 빌드
docker build -t soundwave-api:latest .

# 컨테이너 실행
docker run -d \
  --name soundwave-api \
  -p 3000:3000 \
  -e DATABASE_URL=mysql://user:password@host:3306/soundwave \
  -e JWT_SECRET=your_secret \
  soundwave-api:latest

# 또는 docker-compose 사용
docker-compose up -d
```

### 1.4 AWS EC2에 배포

#### 1단계: EC2 인스턴스 생성
- Ubuntu 22.04 LTS 선택
- t3.medium 이상 권장
- 보안 그룹: 포트 3000, 80, 443 허용

#### 2단계: 인스턴스에 접속
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

#### 3단계: 환경 설정
```bash
# Node.js 설치
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# MySQL 설치
sudo apt-get install -y mysql-server

# PM2 설치 (프로세스 관리)
sudo npm install -g pm2

# Git 설치
sudo apt-get install -y git
```

#### 4단계: 애플리케이션 배포
```bash
# 저장소 클론
git clone https://github.com/rhgiddpaws-eng/AudioStreamming_NestJS.git
cd AudioStreamming_NestJS

# 의존성 설치
npm install

# 빌드
npm run build

# PM2로 시작
pm2 start npm --name "soundwave-api" -- run start
pm2 save
pm2 startup
```

#### 5단계: Nginx 리버스 프록시 설정
```bash
sudo apt-get install -y nginx

# /etc/nginx/sites-available/soundwave 생성
sudo nano /etc/nginx/sites-available/soundwave
```

```nginx
server {
    listen 80;
    server_name soundwave-api.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# 심볼릭 링크 생성
sudo ln -s /etc/nginx/sites-available/soundwave /etc/nginx/sites-enabled/

# Nginx 재시작
sudo systemctl restart nginx
```

#### 6단계: SSL 인증서 설정 (Let's Encrypt)
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d soundwave-api.com
```

### 1.5 Google Cloud Run에 배포

```bash
# 프로젝트 설정
gcloud config set project YOUR_PROJECT_ID

# 이미지 빌드 및 푸시
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/soundwave-api

# Cloud Run에 배포
gcloud run deploy soundwave-api \
  --image gcr.io/YOUR_PROJECT_ID/soundwave-api \
  --platform managed \
  --region us-central1 \
  --set-env-vars DATABASE_URL=mysql://...,JWT_SECRET=...
```

---

## 2. 프론트엔드 배포 (React Native)

### 2.1 Android 빌드 및 배포

#### 빌드 준비
```bash
cd soundwave-mobile

# 의존성 설치
npm install

# Android 빌드
npm run android:release
```

#### Google Play Store에 배포

1. **Google Play Console 계정 생성**
   - https://play.google.com/console에 접속
   - 개발자 계정 등록 ($25)

2. **앱 생성**
   - 새 앱 생성
   - 앱 이름, 카테고리, 콘텐츠 등급 설정

3. **릴리스 빌드 생성**
```bash
cd android

# 서명 키 생성 (처음 한 번만)
keytool -genkey -v -keystore soundwave.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias soundwave

# 릴리스 APK 빌드
./gradlew assembleRelease

# 또는 AAB (Android App Bundle) 빌드
./gradlew bundleRelease
```

4. **Play Store에 업로드**
   - Google Play Console에서 APK/AAB 업로드
   - 스크린샷, 설명, 아이콘 추가
   - 검토 대기

### 2.2 iOS 빌드 및 배포

#### 빌드 준비 (Mac 필요)
```bash
cd soundwave-mobile

# 의존성 설치
npm install

# iOS 빌드
npm run ios:release
```

#### App Store에 배포

1. **Apple Developer Account 생성**
   - https://developer.apple.com에 접속
   - 개발자 계정 등록 ($99/년)

2. **앱 생성**
   - App Store Connect에서 새 앱 생성
   - 번들 ID 설정 (예: `com.soundwave.app`)

3. **릴리스 빌드 생성**
```bash
cd ios

# Xcode에서 빌드
xcodebuild -workspace AudioStreamming.xcworkspace \
  -scheme AudioStreamming \
  -configuration Release \
  -derivedDataPath build

# 또는 Xcode GUI에서 Product > Archive
```

4. **App Store에 업로드**
   - Xcode에서 Organizer 열기
   - Archive 선택 후 "Distribute App" 클릭
   - App Store Connect 선택
   - 스크린샷, 설명, 아이콘 추가
   - 검토 대기

### 2.3 TestFlight (iOS 베타 테스트)

```bash
# TestFlight에 업로드
# Xcode Organizer에서 Archive 선택 후
# "Distribute App" > "TestFlight" 선택
```

---

## 3. 데이터베이스 마이그레이션

### 3.1 Prisma 마이그레이션

```bash
# 마이그레이션 생성
npx prisma migrate dev --name init

# 프로덕션 환경에 적용
npx prisma migrate deploy

# 마이그레이션 상태 확인
npx prisma migrate status
```

### 3.2 MySQL 백업

```bash
# 백업 생성
mysqldump -u user -p soundwave_prod > backup.sql

# 백업 복원
mysql -u user -p soundwave_prod < backup.sql
```

---

## 4. 모니터링 및 로깅

### 4.1 PM2 모니터링

```bash
# PM2 모니터링 시작
pm2 monit

# 로그 확인
pm2 logs soundwave-api

# 상태 확인
pm2 status
```

### 4.2 CloudWatch (AWS)

```bash
# CloudWatch 로그 그룹 생성
aws logs create-log-group --log-group-name /soundwave/api

# 로그 확인
aws logs tail /soundwave/api --follow
```

### 4.3 에러 추적 (Sentry)

```bash
# Sentry 설치
npm install @sentry/node

# main.ts에 추가
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV,
});
```

---

## 5. 성능 최적화

### 5.1 캐싱 (Redis)

```bash
# Redis 설치
sudo apt-get install -y redis-server

# Redis 시작
sudo systemctl start redis-server
```

### 5.2 CDN (CloudFlare)

1. CloudFlare 계정 생성
2. 도메인 추가
3. 네임서버 변경
4. 캐싱 규칙 설정

### 5.3 이미지 최적화

```bash
# 이미지 압축
npm install sharp

# 사용 예
const sharp = require('sharp');
await sharp('input.jpg')
  .resize(800, 600)
  .webp({ quality: 80 })
  .toFile('output.webp');
```

---

## 6. 보안

### 6.1 HTTPS/SSL

```bash
# Let's Encrypt 인증서 갱신 자동화
sudo certbot renew --quiet --no-eff-email
```

### 6.2 환경 변수 보안

```bash
# .env 파일 권한 설정
chmod 600 .env

# .env를 .gitignore에 추가
echo ".env" >> .gitignore
```

### 6.3 API 레이트 제한

```bash
npm install express-rate-limit

// main.ts에 추가
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 100, // 최대 100개 요청
});

app.use('/api/', limiter);
```

---

## 7. CI/CD 파이프라인

### 7.1 GitHub Actions

`.github/workflows/deploy.yml` 생성:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Install dependencies
        run: npm install
      
      - name: Run tests
        run: npm test
      
      - name: Build
        run: npm run build
      
      - name: Deploy to AWS
        run: |
          aws s3 sync dist/ s3://soundwave-bucket/
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CLOUDFRONT_ID }} --paths "/*"
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

---

## 8. 트러블슈팅

### 문제: 데이터베이스 연결 실패
```bash
# MySQL 상태 확인
sudo systemctl status mysql

# MySQL 재시작
sudo systemctl restart mysql

# 연결 테스트
mysql -u user -p -h host -e "SELECT 1"
```

### 문제: 포트 이미 사용 중
```bash
# 포트 사용 프로세스 확인
lsof -i :3000

# 프로세스 종료
kill -9 <PID>
```

### 문제: 메모리 부족
```bash
# 메모리 사용량 확인
free -h

# PM2 메모리 제한 설정
pm2 start npm --name "soundwave-api" --max-memory-restart 500M -- run start
```

---

## 체크리스트

배포 전 확인사항:

- [ ] 환경 변수 설정 완료
- [ ] 데이터베이스 마이그레이션 완료
- [ ] SSL 인증서 설정 완료
- [ ] 로깅 및 모니터링 설정 완료
- [ ] 백업 전략 수립
- [ ] 보안 검토 완료
- [ ] 성능 테스트 완료
- [ ] 모바일 앱 빌드 완료

---

## 지원

배포 관련 문제는 다음을 확인하세요:

1. 로그 확인 (`pm2 logs` 또는 CloudWatch)
2. 환경 변수 설정 확인
3. 데이터베이스 연결 확인
4. 방화벽 규칙 확인

---

**마지막 업데이트:** 2026-02-11
