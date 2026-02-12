-- SoundWave 데이터베이스 초기화 스크립트

-- 데이터베이스 선택
USE AudioStreamming;

-- 초기 데이터 삽입 (필요시)
-- 이 파일은 컨테이너 시작 시 자동으로 실행됩니다.

-- 예시: 기본 카테고리 생성
INSERT INTO categories (id, name, description, icon, createdAt, updatedAt) VALUES
('cat_pop', 'Pop', '팝 음악', '🎵', NOW(), NOW()),
('cat_rock', 'Rock', '록 음악', '🎸', NOW(), NOW()),
('cat_hiphop', 'Hip-Hop', '힙합 음악', '🎤', NOW(), NOW()),
('cat_jazz', 'Jazz', '재즈 음악', '🎷', NOW(), NOW()),
('cat_electronic', 'Electronic', '일렉트로닉 음악', '🎚️', NOW(), NOW()),
('cat_classical', 'Classical', '클래식 음악', '🎻', NOW(), NOW()),
('cat_rnb', 'R&B', 'R&B 음악', '🎧', NOW(), NOW()),
('cat_indie', 'Indie', '인디 음악', '🎸', NOW(), NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 기본 구독 플랜 생성
INSERT INTO subscription_plans (id, name, description, price, billingCycle, features, createdAt, updatedAt) VALUES
('plan_free', 'Free', '광고 있음, 제한된 스트리밍', 0, 'monthly', '{"adSupported": true, "streamingQuality": "128kbps", "downloads": false}', NOW(), NOW()),
('plan_premium', 'Premium', '광고 없음, 무제한 스트리밍', 9900, 'monthly', '{"adSupported": false, "streamingQuality": "320kbps", "downloads": true, "offlineListening": true}', NOW(), NOW()),
('plan_pro', 'Pro', 'Premium + 오디오 구매 할인', 14900, 'monthly', '{"adSupported": false, "streamingQuality": "lossless", "downloads": true, "offlineListening": true, "purchaseDiscount": 0.1}', NOW(), NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 기본 아티스트 생성 (한국 아티스트)
INSERT INTO artists (id, name, bio, profileImage, bannerImage, followerCount, createdAt, updatedAt) VALUES
('artist_iu', 'IU', '대한민국 싱어송라이터', 'https://via.placeholder.com/300', 'https://via.placeholder.com/1200x400', 5000000, NOW(), NOW()),
('artist_taeyeon', 'Taeyeon', '대한민국 가수', 'https://via.placeholder.com/300', 'https://via.placeholder.com/1200x400', 3000000, NOW(), NOW()),
('artist_bts', 'BTS', '대한민국 보이밴드', 'https://via.placeholder.com/300', 'https://via.placeholder.com/1200x400', 10000000, NOW(), NOW()),
('artist_blackpink', 'BLACKPINK', '대한민국 걸그룹', 'https://via.placeholder.com/300', 'https://via.placeholder.com/1200x400', 8000000, NOW(), NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 기본 앨범 생성
INSERT INTO albums (id, title, description, coverImage, releaseDate, price, artistId, categoryId, createdAt, updatedAt) VALUES
('album_iu_1', 'Lilac', 'IU의 여섯 번째 정규 앨범', 'https://via.placeholder.com/300', '2021-03-25', 12900, 'artist_iu', 'cat_pop', NOW(), NOW()),
('album_bts_1', 'Dynamite', 'BTS의 싱글 앨범', 'https://via.placeholder.com/300', '2020-08-21', 9900, 'artist_bts', 'cat_hiphop', NOW(), NOW()),
('album_blackpink_1', 'The Album', 'BLACKPINK의 첫 정규 앨범', 'https://via.placeholder.com/300', '2020-10-02', 14900, 'artist_blackpink', 'cat_pop', NOW(), NOW())
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 기본 음원 생성
INSERT INTO tracks (id, title, duration, price, fileUrl, previewUrl, coverImage, artistId, albumId, categoryId, playCount, likeCount, createdAt, updatedAt) VALUES
('track_iu_1', 'Through the Night', 240, 2900, 'https://via.placeholder.com/audio/track1.mp3', 'https://via.placeholder.com/audio/preview1.mp3', 'https://via.placeholder.com/300', 'artist_iu', 'album_iu_1', 'cat_pop', 1000000, 500000, NOW(), NOW()),
('track_iu_2', 'Blueming', 210, 2900, 'https://via.placeholder.com/audio/track2.mp3', 'https://via.placeholder.com/audio/preview2.mp3', 'https://via.placeholder.com/300', 'artist_iu', 'album_iu_1', 'cat_pop', 800000, 400000, NOW(), NOW()),
('track_bts_1', 'Dynamite', 203, 2900, 'https://via.placeholder.com/audio/track3.mp3', 'https://via.placeholder.com/audio/preview3.mp3', 'https://via.placeholder.com/300', 'artist_bts', 'album_bts_1', 'cat_hiphop', 5000000, 2000000, NOW(), NOW()),
('track_blackpink_1', 'Ice Cream', 180, 2900, 'https://via.placeholder.com/audio/track4.mp3', 'https://via.placeholder.com/audio/preview4.mp3', 'https://via.placeholder.com/300', 'artist_blackpink', 'album_blackpink_1', 'cat_pop', 3000000, 1500000, NOW(), NOW())
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 테이블 생성 확인 (이미 Prisma가 생성했다면 스킵됨)
-- 아래는 참고용입니다.
/*
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  profileImage VARCHAR(255),
  bio TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS artists (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  bio TEXT,
  profileImage VARCHAR(255),
  bannerImage VARCHAR(255),
  followerCount INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS albums (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  coverImage VARCHAR(255),
  releaseDate DATETIME,
  price FLOAT DEFAULT 0,
  artistId VARCHAR(255),
  categoryId VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (artistId) REFERENCES artists(id),
  FOREIGN KEY (categoryId) REFERENCES categories(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tracks (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  duration INT,
  price FLOAT DEFAULT 0,
  fileUrl VARCHAR(255),
  previewUrl VARCHAR(255),
  coverImage VARCHAR(255),
  artistId VARCHAR(255),
  albumId VARCHAR(255),
  categoryId VARCHAR(255),
  playCount INT DEFAULT 0,
  likeCount INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (artistId) REFERENCES artists(id),
  FOREIGN KEY (albumId) REFERENCES albums(id),
  FOREIGN KEY (categoryId) REFERENCES categories(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
*/
