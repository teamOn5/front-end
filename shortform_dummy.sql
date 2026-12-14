-- LivePick 숏폼 더미데이터 54건 (MySQL 8, shortform_db)
--
-- 기준: teamOn5/shortform-service 의 JPA 엔티티.
--       shortform_media_files 는 feat/#21-shortform-media 브랜치의 DDL (develop 에는 아직 없음).
--
-- [영상 재생] 백엔드는 영상 주소를 저장하지 않고 S3 객체 키(object_key)로 주소를 만든다.
--   그래서 이 SQL 만으로는 영상이 재생되지 않는다. 각 영상의 원본(Pexels 무료 영상) 주소는
--   shortform_media_files.original_file_name 에 남겨 두었고, 그 파일을 같은 행의 object_key 로
--   S3 에 올려야 재생된다. file_size 는 임시값(1)이다.
--   Pexels 라이선스: https://www.pexels.com/license/
--
-- 다시 실행해도 중복으로 들어가지 않는다.

SET NAMES utf8mb4;
USE shortform_db;

CREATE TABLE IF NOT EXISTS shortform_media_files (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    uploader_id        CHAR(36)     NOT NULL,
    media_type         VARCHAR(16)  NOT NULL COMMENT 'image | video',
    status             VARCHAR(16)  NOT NULL COMMENT 'pending | completed',
    original_file_name VARCHAR(255) NOT NULL,
    object_key         VARCHAR(255) NOT NULL COMMENT 'S3 객체 키. 주소는 저장하지 않는다',
    content_type       VARCHAR(100) NOT NULL,
    file_size          BIGINT       NOT NULL,
    upload_expires_at  DATETIME(6)  NOT NULL,
    completed_at       DATETIME(6)  NULL,
    created_at         DATETIME(6)  NOT NULL,
    updated_at         DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_shortform_media_files_object_key (object_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 판매자 계정 UUID. 내 판매자 계정의 것으로 바꿔서 실행한다.
SET @seller_uuid := '00000000-0000-0000-0000-000000000001';
-- shortforms.seller_id 가 아직 숫자(BIGINT)인 DB 라면 이 값이 들어간다.
SET @seller_no := 1;

SET @seller_id := IF(
  (SELECT DATA_TYPE FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'shortforms' AND COLUMN_NAME = 'seller_id') = 'bigint',
  CAST(@seller_no AS CHAR), @seller_uuid);

DROP TEMPORARY TABLE IF EXISTS seed_shortforms;
CREATE TEMPORARY TABLE seed_shortforms (
  no               INT          NOT NULL PRIMARY KEY,
  title            VARCHAR(100) NOT NULL,
  duration_seconds INT          NOT NULL,
  source_url       VARCHAR(255) NOT NULL
) DEFAULT CHARSET = utf8mb4;

START TRANSACTION;

INSERT INTO seed_shortforms (no, title, duration_seconds, source_url) VALUES
  (1, '계단에서 본 봄 캐주얼 데일리룩', 12, 'https://videos.pexels.com/video-files/5561960/5561960-sd_540_960_25fps.mp4'),
  (2, '화이트 & 민트 재킷 셋업 핏 비교', 10, 'https://videos.pexels.com/video-files/8478619/8478619-sd_540_960_24fps.mp4'),
  (3, '아우터 하나로 완성하는 여행룩', 33, 'https://videos.pexels.com/video-files/8738298/8738298-sd_540_960_25fps.mp4'),
  (4, '파스텔 트레이닝 셋업 착용 컷', 11, 'https://videos.pexels.com/video-files/9710787/9710787-sd_540_960_25fps.mp4'),
  (5, '핑크 쇼핑백 언박싱 예고', 10, 'https://videos.pexels.com/video-files/5924986/5924986-sd_540_960_24fps.mp4'),
  (6, '오늘의 쇼핑 하울 옐로 백', 10, 'https://videos.pexels.com/video-files/6565833/6565833-sd_540_960_24fps.mp4'),
  (7, '도트 쇼핑백 가득 주말 쇼핑', 10, 'https://videos.pexels.com/video-files/6565836/6565836-sd_540_960_24fps.mp4'),
  (8, '세일 소식 먼저 알려드려요', 15, 'https://videos.pexels.com/video-files/6650919/6650919-sd_540_960_30fps.mp4'),
  (9, '블랙 마스크팩 실사용 후기', 16, 'https://videos.pexels.com/video-files/3763974/3763974-sd_540_960_25fps.mp4'),
  (10, '거울 앞 아침 스킨케어 루틴', 14, 'https://videos.pexels.com/video-files/4351016/4351016-sd_540_960_30fps.mp4'),
  (11, '세안 후 수분 크림 바르는 법', 13, 'https://videos.pexels.com/video-files/5937387/5937387-sd_540_960_24fps.mp4'),
  (12, '자기 전 3분 홈케어', 20, 'https://videos.pexels.com/video-files/6446140/6446140-sd_540_960_25fps.mp4'),
  (13, '블러셔 브러시 바르는 팁', 10, 'https://videos.pexels.com/video-files/6868392/6868392-sd_540_960_25fps.mp4'),
  (14, '쿠션 팩트 커버력 테스트', 17, 'https://videos.pexels.com/video-files/6868402/6868402-sd_540_960_25fps.mp4'),
  (15, '립 컬러 발색 비교', 10, 'https://videos.pexels.com/video-files/6944284/6944284-sd_540_960_24fps.mp4'),
  (16, '자연스러운 눈화장 따라 하기', 10, 'https://videos.pexels.com/video-files/6948576/6948576-sd_540_960_24fps.mp4'),
  (17, '셰프의 주방 재료 손질', 15, 'https://videos.pexels.com/video-files/6247888/6247888-sd_540_960_24fps.mp4'),
  (18, '집에서 반죽 밀기 기초', 17, 'https://videos.pexels.com/video-files/6942838/6942838-sd_540_960_25fps.mp4'),
  (19, '토마토 생선구이 한 팬 요리', 11, 'https://videos.pexels.com/video-files/33917595/14393413_540_960_30fps.mp4'),
  (20, '두툼한 스테이크 썰기', 7, 'https://videos.pexels.com/video-files/35383192/14991797_540_960_30fps.mp4'),
  (21, '딸기 초코 디저트 플레이팅', 13, 'https://videos.pexels.com/video-files/5944917/5944917-sd_540_960_25fps.mp4'),
  (22, '슈가파우더로 마무리하는 홈카페', 11, 'https://videos.pexels.com/video-files/5944924/5944924-sd_540_960_25fps.mp4'),
  (23, '제철 패션프루트 맛보기', 11, 'https://videos.pexels.com/video-files/5945031/5945031-sd_540_960_25fps.mp4'),
  (24, '베리 케이크 장식 올리기', 10, 'https://videos.pexels.com/video-files/5945051/5945051-sd_540_960_25fps.mp4'),
  (25, '헤드폰 끼고 작업하는 저녁', 19, 'https://videos.pexels.com/video-files/4985359/4985359-sd_540_960_25fps.mp4'),
  (26, '무선 헤드폰 착용감 리뷰', 23, 'https://videos.pexels.com/video-files/5703690/5703690-sd_540_960_25fps.mp4'),
  (27, '소파에서 즐기는 음악 감상', 13, 'https://videos.pexels.com/video-files/7034983/7034983-sd_540_960_24fps.mp4'),
  (28, '헤드폰 차음 성능 확인', 10, 'https://videos.pexels.com/video-files/7240643/7240643-sd_540_960_24fps.mp4'),
  (29, '팝필터 녹음 세팅', 14, 'https://videos.pexels.com/video-files/7586628/7586628-sd_540_960_24fps.mp4'),
  (30, '스튜디오 마이크 조절하기', 13, 'https://videos.pexels.com/video-files/7586633/7586633-sd_540_960_24fps.mp4'),
  (31, '콘덴서 마이크 무드 컷', 11, 'https://videos.pexels.com/video-files/7586636/7586636-sd_540_960_24fps.mp4'),
  (32, '데스크 USB 마이크 소개', 10, 'https://videos.pexels.com/video-files/8114943/8114943-sd_540_960_24fps.mp4'),
  (33, '벽 액자 배치로 분위기 바꾸기', 8, 'https://videos.pexels.com/video-files/4872947/4872947-sd_540_960_25fps.mp4'),
  (34, '선반 위 화분 & 오브제 스타일링', 22, 'https://videos.pexels.com/video-files/4873135/4873135-sd_540_960_25fps.mp4'),
  (35, '따뜻한 무드등 하나', 12, 'https://videos.pexels.com/video-files/6323324/6323324-sd_540_960_25fps.mp4'),
  (36, '모노톤 인테리어 소품', 16, 'https://videos.pexels.com/video-files/7189826/7189826-sd_540_960_25fps.mp4'),
  (37, '파스타 건식 재료 보관법', 9, 'https://videos.pexels.com/video-files/7246454/7246454-sd_540_960_25fps.mp4'),
  (38, '우드 트레이로 주방 정리', 13, 'https://videos.pexels.com/video-files/7250247/7250247-sd_540_960_25fps.mp4'),
  (39, '유리병에 곡물 옮겨 담기', 9, 'https://videos.pexels.com/video-files/7250249/7250249-sd_540_960_25fps.mp4'),
  (40, '팬트리 수납 정리 완성', 8, 'https://videos.pexels.com/video-files/7250657/7250657-sd_540_960_25fps.mp4'),
  (41, '캠핑 버너 & 코펠 사용기', 7, 'https://videos.pexels.com/video-files/6316956/6316956-sd_540_960_25fps.mp4'),
  (42, '텐트 앞 피크닉 타임', 9, 'https://videos.pexels.com/video-files/6317338/6317338-sd_540_960_25fps.mp4'),
  (43, '캠핑 요리 함께 만들기', 8, 'https://videos.pexels.com/video-files/6317351/6317351-sd_540_960_25fps.mp4'),
  (44, '숲속 캠핑 감성 한 컷', 11, 'https://videos.pexels.com/video-files/6318213/6318213-sd_540_960_25fps.mp4'),
  (45, '운동 후 마무리 스트레칭', 29, 'https://videos.pexels.com/video-files/6296151/6296151-sd_540_960_25fps.mp4'),
  (46, '덤벨 전신 루틴', 34, 'https://videos.pexels.com/video-files/6326788/6326788-sd_540_960_25fps.mp4'),
  (47, '데드리프트 자세 체크', 10, 'https://videos.pexels.com/video-files/6326794/6326794-sd_540_960_25fps.mp4'),
  (48, '운동복 핏 & 휴식 시간', 10, 'https://videos.pexels.com/video-files/7477497/7477497-sd_540_960_24fps.mp4'),
  (49, '우리 집 반려 친구 일상 1', 16, 'https://videos.pexels.com/video-files/10814082/10814082-sd_540_960_25fps.mp4'),
  (50, '우리 집 반려 친구 일상 2', 6, 'https://videos.pexels.com/video-files/38495358/16348259_540_960_30fps.mp4'),
  (51, '우리 집 반려 친구 일상 3', 14, 'https://videos.pexels.com/video-files/34929151/14795307_540_960_25fps.mp4'),
  (52, '우리 집 반려 친구 일상 4', 12, 'https://videos.pexels.com/video-files/37957105/16105931_540_960_30fps.mp4'),
  (53, '우리 집 반려 친구 일상 5', 11, 'https://videos.pexels.com/video-files/13588316/13588316-sd_540_960_25fps.mp4'),
  (54, '우리 집 반려 친구 일상 6', 17, 'https://videos.pexels.com/video-files/37822458/16043941_540_960_60fps.mp4');

-- 1) 숏폼
INSERT INTO shortforms
  (public_id, seller_id, title, description, duration_seconds, status, published_at, created_at, updated_at)
SELECT CONCAT('5f000000-0000-4000-8000-', LPAD(s.no, 12, '0')), @seller_id, s.title,
  CONCAT(s.title, '. 영상 속 제품은 연관 상품에서 확인해 보세요.'),
  s.duration_seconds, 'published',
  NOW(6) - INTERVAL s.no HOUR, NOW(6) - INTERVAL s.no HOUR, NOW(6) - INTERVAL s.no HOUR
FROM seed_shortforms s
WHERE NOT EXISTS (SELECT 1 FROM shortforms f WHERE f.public_id = CONCAT('5f000000-0000-4000-8000-', LPAD(s.no, 12, '0')));

-- 2) 영상 파일 정보
INSERT IGNORE INTO shortform_media_files
  (uploader_id, media_type, status, original_file_name, object_key, content_type, file_size,
   upload_expires_at, completed_at, created_at, updated_at)
SELECT @seller_uuid, 'video', 'completed', s.source_url, CONCAT('shortforms/videos/dummy-', LPAD(s.no, 3, '0'), '.mp4'), 'video/mp4', 1,
  NOW(6), NOW(6), NOW(6), NOW(6)
FROM seed_shortforms s;

-- 3) 숏폼 ↔ 영상 연결
INSERT IGNORE INTO shortform_media (media_id, shortform_id, role, role_marker)
SELECT m.id, f.id, 'video', CONCAT(f.id, ':video')
FROM seed_shortforms s
JOIN shortforms f ON f.public_id = CONCAT('5f000000-0000-4000-8000-', LPAD(s.no, 12, '0'))
JOIN shortform_media_files m ON m.object_key = CONCAT('shortforms/videos/dummy-', LPAD(s.no, 3, '0'), '.mp4');

-- 4) 조회수 · 좋아요 · 댓글 수
INSERT IGNORE INTO shortform_stats (shortform_id, like_count, comment_count, view_count, updated_at)
SELECT f.id, (100 - s.no) * 37, 0, (100 - s.no) * 1400, NOW(6)
FROM seed_shortforms s
JOIN shortforms f ON f.public_id = CONCAT('5f000000-0000-4000-8000-', LPAD(s.no, 12, '0'));

-- 5) 목록 조회용
INSERT IGNORE INTO shortform_list_read
  (shortform_id, public_id, seller_id, title, thumbnail_url, status, duration_seconds,
   like_count, comment_count, published_at, updated_at)
SELECT f.id, f.public_id, f.seller_id, f.title, NULL, f.status, f.duration_seconds,
  t.like_count, t.comment_count, f.published_at, NOW(6)
FROM seed_shortforms s
JOIN shortforms f ON f.public_id = CONCAT('5f000000-0000-4000-8000-', LPAD(s.no, 12, '0'))
JOIN shortform_stats t ON t.shortform_id = f.id;

COMMIT;
DROP TEMPORARY TABLE seed_shortforms;

-- 확인
SELECT f.id, f.title, f.status, m.object_key, m.original_file_name
FROM shortforms f
JOIN shortform_media sm ON sm.shortform_id = f.id AND sm.role = 'video'
JOIN shortform_media_files m ON m.id = sm.media_id
WHERE f.public_id LIKE '5f000000-0000-4000-8000-%'
ORDER BY f.id;

-- 지우고 싶을 때 (주석을 풀고 순서대로 실행)
-- SET SQL_SAFE_UPDATES = 0;
-- DELETE r  FROM shortform_list_read r JOIN shortforms f ON f.id = r.shortform_id  WHERE f.public_id LIKE '5f000000-0000-4000-8000-%';
-- DELETE t  FROM shortform_stats t     JOIN shortforms f ON f.id = t.shortform_id  WHERE f.public_id LIKE '5f000000-0000-4000-8000-%';
-- DELETE sm FROM shortform_media sm    JOIN shortforms f ON f.id = sm.shortform_id WHERE f.public_id LIKE '5f000000-0000-4000-8000-%';
-- DELETE FROM shortform_media_files WHERE object_key LIKE 'shortforms/videos/dummy-%';
-- DELETE FROM shortforms WHERE public_id LIKE '5f000000-0000-4000-8000-%';
