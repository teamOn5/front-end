# LivePick 프론트엔드 프로젝트 분석

> 작성일: 2026-12-04
> 목적: 프론트엔드 코드를 시작하기 전에 팀 저장소 전체, 디자인, 참고 구조를 한 문서로 정리한다.
> 범위: 사용자(구매자), 판매자, 플랫폼 관리자 화면 전부. 특정 서비스 기준이 아니다.
> 상태: 분석 문서. 코드는 아직 없다. 팀 규칙이 정해지면 고친다.

자료 출처

| 자료           | 위치                                              | 기준                                          |
| -------------- | ------------------------------------------------- | --------------------------------------------- |
| 팀 저장소 17개 | GitHub `teamOn5` (사본: `C:\livepick-team-repos`) | develop 브랜치 (없으면 main), 2026-12-04 오전 |
| 디자인         | `LIVE PICK 디자인.zip`                            | PNG 88장                                      |
| 참고 구조      | `lgcns-dev-7th-fe-main.zip` → `lgcns-fe-next`     | Next.js 16 예제                               |
| 정책           | 팀에서 확정한 정책                                | 2026-12-03, 12-04                             |

목차

1. 한눈에 보기
2. 팀 저장소와 서비스 지도
3. 공통 규칙 (게이트웨이, 인증, 응답 형식)
4. 서비스별 상세 (API, 상태값, 프론트에서 쓰는 곳)
5. 주요 흐름 (회원가입·로그인, 주문·결제, 라이브, 쇼핑몰 직원)
6. 참고 구조 (`lgcns-fe-next`)
7. 역할 분담과 디자인 88장
8. 프론트 폴더 구성 초안
9. 정해야 할 것

---

## 1. 한눈에 보기

- LivePick은 **라이브 커머스** 서비스다. 사용자는 라이브와 숏폼을 보며 상품을 사고, 판매자는 쇼핑몰을 열어 상품·라이브·쿠폰·주문을 관리하고, 플랫폼 관리자는 입점을 심사한다.
- 백엔드는 **MSA**다. 서비스마다 저장소가 따로 있고, 프론트는 **게이트웨이 한 곳**으로만 요청한다.
- 프론트는 **Next.js 16 (App Router) + React 19 + Tailwind 4 + next-auth**로 만든다.
- 화면 사용자는 세 종류다.

| 사용자                 | 하는 일                                              | 대표 화면                                                    |
| ---------------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| 구매자 (USER)          | 라이브·숏폼 시청, 상품 구매, 쇼핑몰 구독, 쿠폰, 문의 | 홈, 라이브 상세, 숏폼, 상품 상세, 장바구니, 주문, 마이페이지 |
| 판매자 (OWNER / STAFF) | 쇼핑몰 운영, 상품·라이브·쿠폰·주문·문의 관리         | 판매자 STUDIO 대시보드                                       |
| 플랫폼 관리자 (ADMIN)  | 입점 심사, 카테고리 관리                             | 관리자 대시보드                                              |

---

## 2. 팀 저장소와 서비스 지도

| 저장소                                  | 역할                                  | 진행 정도 (develop)         | 프론트 관련 화면                       |
| --------------------------------------- | ------------------------------------- | --------------------------- | -------------------------------------- |
| `front-end`                             | 프론트엔드                            | 테스트용 화면 + 로그인 연결 | 전체                                   |
| `gateway-server`                        | 입구. 라우팅, 토큰 확인               | 동작                        | 모든 요청                              |
| `eureka`                                | 서비스 등록소                         | 동작                        | -                                      |
| `common-module` (main)                  | 공통 응답·에러·이벤트                 | 동작                        | 응답 형식                              |
| `auth-service`                          | 회원가입, 로그인, 토큰, OTP           | API 있음                    | 로그인, 회원가입, 찾기                 |
| `user-service` (`user-profile-service`) | 프로필                                | API 있음                    | 마이페이지, 개인정보 수정              |
| `shop-service`                          | 쇼핑몰, 구독, 공지, 사업자 정보, 직원 | API 있음                    | 스토어 홈, 판매자 대시보드, 구독       |
| `product-service`                       | 상품, 재고                            | 빈 저장소                   | 상품 상세, 상품 관리                   |
| `category-service`                      | 카테고리                              | API 있음                    | 홈 카테고리, 관리자                    |
| `coupon-service`                        | 쿠폰 발급·사용                        | API 일부                    | 쿠폰함, 판매자 쿠폰, 라이브 쿠폰       |
| `live-service`                          | 라이브 방송, 예약, 라이브 쿠폰·상품   | API 가장 많음               | 홈, 라이브 목록·상세, 판매자 라이브    |
| `shortform-service`                     | 숏폼                                  | 도메인만                    | 숏폼 목록·뷰어, 판매자 숏폼            |
| `order-service`                         | 주문, 결제 연동                       | 조회 API + 이벤트 설계      | 장바구니, 주문, 주문 내역, 판매자 주문 |
| `notification-service`                  | 알림                                  | 도메인만                    | 알림 목록, 알림 설정                   |
| `.github`                               | 이슈·PR 템플릿                        | -                           | -                                      |
| `test-service`, `test-service2`         | 연습용                                | -                           | 없음                                   |

아직 저장소가 없는 기능

| 기능           | 현재 상황                                                            |
| -------------- | -------------------------------------------------------------------- |
| 결제 (payment) | order-service 문서에 "payment 모듈"로 나온다. 토스페이먼츠 사용 예정 |
| 장바구니       | order-service 주문 출처(`CART`)로만 나온다. API 없음                 |
| 배송지 주소록  | order-service 문서상 user-service 소유. 아직 API 없음                |
| 1:1 문의, 리뷰 | 알림 종류(`INQUIRY_*`)에만 나온다. 담당 서비스 미정                  |
| 정산           | 화면만 만든다                                                        |

---

## 3. 공통 규칙

### 3-1. 요청은 모두 게이트웨이로

- 로컬 게이트웨이: `http://localhost:8080`
- 운영 게이트웨이: ALB 주소 (`src/config/apiuri.ts`에 이미 있음)
- 프론트 `next.config.ts`는 `/api/...`를 게이트웨이로 넘긴다. `/api/auth/...`는 next-auth가 쓰므로 넘기지 않는다.

게이트웨이 라우팅 (develop)

| 경로                                                         | 서비스       |
| ------------------------------------------------------------ | ------------ |
| `/api/v1/auth/**`                                            | auth         |
| `/api/v1/profiles/**`                                        | user-profile |
| `/api/v1/shops/**`, `/api/shop/**`, `/api/shops/**`          | shop         |
| `/api/v1/lives/**`, `/api/v1/seller/shops/*/lives/**`        | live         |
| `/api/v1/orders/**`, `/api/v1/seller/shops/*/orders/**`      | order        |
| `/api/v1/products/**`                                        | product      |
| `/api/v1/shortforms/**`                                      | shortform    |
| `/api/v1/categories/**`                                      | category     |
| `/api/v1/coupons/**`                                         | coupon       |
| `/api/v1/notifications/**`, `/api/v1/admin/notifications/**` | notification |

### 3-2. 로그인과 인증

1. `POST /api/v1/auth/login` → `accountUuid`, `accessToken`, `refreshToken`, 만료 시간(초)을 받는다.
2. next-auth가 세션(JWT)에 저장한다. 지금은 `accountUuid`, `accessToken`만 저장한다 (`src/lib/authOptions.ts`). 토큰 갱신을 하려면 `refreshToken`도 저장해야 한다.
3. API 요청에는 `Authorization: Bearer {accessToken}`을 붙인다.
4. 게이트웨이가 토큰을 확인하고 계정 uuid를 **`X-Account-Id` 헤더**로 서비스에 넘긴다. 프론트가 이 헤더를 넣어도 덮어쓴다.
5. 로그아웃하면 토큰이 Redis에서 폐기 처리된다.

로그인 없이 부를 수 있는 API

- `/api/v1/auth/**` 전체
- `GET /api/v1/lives`, `GET /api/v1/products`, `GET /api/v1/shortforms` (이 경로 그대로일 때만. 상세 조회는 토큰 필요)
- 나머지 `/api/**`는 모두 토큰이 필요하다.

→ 비로그인 홈에서 라이브 상세, 상품 상세, 숏폼 상세를 보여 주려면 게이트웨이 공개 경로를 늘려야 한다 (9장).

### 3-3. 공통 응답 형식 (`common-module`)

```json
{
  "status": 200,
  "code": "COMMON2000",
  "message": "성공",
  "data": {},
  "errors": null,
  "timestamp": "2026-12-04T01:00:00.000Z"
}
```

- `status`는 HTTP 상태 코드와 같다.
- 실패하면 `data`는 `null`. 입력값 오류는 `errors`에 필드별로 들어온다.
- 에러 코드 형식: `서비스접두어 + HTTP상태 3자리 + 순번` (예: `SHOP4040`, `ORDER4000`).
- 페이지 번호는 **0부터**, 기본 크기는 **20**.
- 현재 저장소의 `src/types/response/apiResponse.ts`, `src/lib/fetchClients.ts`가 이 형식을 따른다. `timestamp`만 없다.

---

## 4. 서비스별 상세

각 표의 "화면"은 그 API를 쓰는 디자인 화면이다. 담당은 7장 참고.

### 4-1. auth-service — 회원가입·로그인

| 메서드 | 경로                      | 용도               | 화면             |
| ------ | ------------------------- | ------------------ | ---------------- |
| POST   | `/api/v1/auth/signup`     | 구매자 회원가입    | 회원가입         |
| POST   | `/api/v1/auth/login`      | 로그인             | 로그인           |
| POST   | `/api/v1/auth/refresh`    | 토큰 갱신          | (자동)           |
| POST   | `/api/v1/auth/logout`     | 로그아웃           | 헤더, 마이페이지 |
| POST   | `/api/v1/auth/otp`        | 메일 인증번호 발급 | 회원가입, 찾기   |
| POST   | `/api/v1/auth/otp/verify` | 인증번호 확인      | 회원가입, 찾기   |

- 회원가입 입력: `loginId`, `password`, `email`, `nickname`, `displayName`, `contact`
- 로그인 입력: `loginId`, `password`
- OTP 용도(`purpose`): `SIGN_UP`, `LOGIN`
- 아직 없는 것: 소셜 로그인, 아이디 찾기, 비밀번호 재설정, 판매자 가입, 탈퇴

### 4-2. user-service — 프로필

| 메서드 | 경로                  | 용도        | 화면                |
| ------ | --------------------- | ----------- | ------------------- |
| GET    | `/api/v1/profiles/me` | 내 프로필   | 유저 대시보드, 헤더 |
| PATCH  | `/api/v1/profiles/me` | 프로필 수정 | 개인정보 수정       |

- 응답: `accountUuid`, `nickname`, `displayName`, `imageRef`, `gradeLabel`, `contact`
- 수정 가능: `nickname`, `displayName`, `imageRef`, `contact` (`gradeLabel`은 표시용, 수정 안 됨)
- 아직 없는 것: 배송지 주소록, 정산 계좌

### 4-3. shop-service — 쇼핑몰

사용자용

| 메서드             | 경로                                               | 용도                    | 화면                                |
| ------------------ | -------------------------------------------------- | ----------------------- | ----------------------------------- |
| GET                | `/api/v1/shop/list`                                | 쇼핑몰 목록             | 검색 결과, 브랜드                   |
| GET                | `/api/v1/shop/list/{shopUuid}`                     | 쇼핑몰 상세 (조회용 DB) | 스토어 홈                           |
| GET                | `/api/v1/shop/{shopUuid}`                          | 쇼핑몰 정보             | 쇼핑몰 정보                         |
| GET                | `/api/v1/shop/{shopUuid}/notices`, `/{noticeUuid}` | 공지                    | 쇼핑몰 공지사항                     |
| GET / PUT / DELETE | `/api/v1/shop/{shopUuid}/subscription`             | 구독 여부 / 구독 / 해제 | 스토어 홈 [구독 전·후], 라이브 상세 |

판매자용

| 메서드                      | 경로                                       | 용도             | 화면                         |
| --------------------------- | ------------------------------------------ | ---------------- | ---------------------------- |
| GET / PATCH                 | `/api/v1/seller/shop/{shopUuid}`           | 쇼핑몰 기본 정보 | 스토어 정보 수정             |
| GET                         | `/api/v1/seller/shop/{shopUuid}/dashboard` | 대시보드         | 오너·직원 대시보드           |
| PATCH                       | `.../operating-status`                     | 운영 상태 변경   | 스토어 정보 수정             |
| GET / PATCH                 | `.../business-info`                        | 사업자 정보      | 스토어 정보 수정             |
| POST                        | `.../business-info/verification-requests`  | 사업자 인증 요청 | 입점 신청서                  |
| GET / PATCH                 | `.../customer-service`                     | 고객센터 정보    | 스토어 정보 수정             |
| GET                         | `.../subscriptions`                        | 구독자 목록      | 대시보드                     |
| GET / POST / PATCH / DELETE | `.../notices`                              | 공지 관리        | 스토어 공지사항 등록 및 관리 |

- 쇼핑몰 상태: `PENDING`(심사 중), `ACTIVE`, `INACTIVE`(휴업), `SUSPENDED`(정지)
- 관리자 역할: `OWNER`, `STAFF` / 관리자 상태: `PENDING`, `ACTIVE`, `REJECTED`, `SUSPENDED`
- 사업자 인증: `PENDING`, `VERIFIED`, `REJECTED`
- 아직 develop에 없는 것: 쇼핑몰 개설, 직원 초대코드, 직원 목록·삭제, 입점 심사(관리자)

### 4-4. product-service — 상품

- develop은 빈 저장소다. API, 응답 모양 모두 미정.
- 화면: 상품 상세, 상품 상세(품절), 판매자 상품 관리·등록·수정·재고, 홈 인기 상품, 검색.
- 상품 설명은 HTML 입력 가능해야 한다 (상품 수정 페이지).
- order-service 문서상 재고는 **예약 → 확정 → 해제** 내부 API가 필요하다.
- 상품 API가 나오기 전까지 화면은 가짜 데이터로 만든다.

### 4-5. category-service — 카테고리

| 메서드             | 경로                                             | 용도                  | 화면                        |
| ------------------ | ------------------------------------------------ | --------------------- | --------------------------- |
| GET                | `/api/v1/categories`, `/{categoryUuid}`          | 카테고리 조회         | 홈 왼쪽 카테고리, 상품 등록 |
| GET / POST         | `/api/v1/admin/categories`                       | 관리자 목록·등록      | 관리자                      |
| GET / PUT / DELETE | `/api/v1/admin/categories/{categoryUuid}`        | 관리자 상세·수정·삭제 | 관리자                      |
| PATCH              | `/api/v1/admin/categories/{categoryUuid}/status` | 사용 여부             | 관리자                      |

- 상태: `ACTIVE`, `INACTIVE`
- 참고: live-service는 자체 카테고리 값(`FASHION`, `BEAUTY`, `FOOD`, `LIVING`, `DIGITAL_APPLIANCE`, `KIDS`, `SPORTS`)을 따로 쓴다.

### 4-6. coupon-service — 쿠폰

| 메서드             | 경로                                                       | 용도                      | 화면                      |
| ------------------ | ---------------------------------------------------------- | ------------------------- | ------------------------- |
| GET                | `/api/v1/coupons/shops/{shopId}`                           | 쇼핑몰 쿠폰 목록 (사용자) | 스토어 홈, 라이브 쿠폰 탭 |
| GET                | `/api/v1/seller/shops/{shopId}/coupons`, `/{shopCouponId}` | 판매자 쿠폰 목록·상세     | 판매자 쿠폰 등록 및 관리  |
| GET / POST / PATCH | `/api/v1/test/coupons/**`                                  | 테스트용                  | -                         |

- 쿠폰 종류: `GENERAL`, `LIVE` / 할인: `FIXED`(원), `PERCENT`(%)
- 판매자 쿠폰 상태: `SCHEDULED`, `ISSUING`, `ENDED`, `INACTIVE`
- 내 쿠폰 상태: `ISSUED`, `RESERVED`(주문 중), `USED`, `EXPIRED` / 받은 경로: `CLAIM`, `LIVE`
- 아직 없는 것: 쿠폰 받기, 내 쿠폰함, 판매자 쿠폰 등록·수정
- 게이트웨이는 `/api/v1/coupons/**`만 보낸다. 판매자 쿠폰 경로 `/api/v1/seller/shops/*/coupons`는 게이트웨이에 없다 (9장).

### 4-7. live-service — 라이브

사용자용

| 메서드 | 경로                                  | 용도                        | 화면                             |
| ------ | ------------------------------------- | --------------------------- | -------------------------------- |
| GET    | `/api/v1/lives`                       | 라이브 목록 (로그인 불필요) | 홈, 라이브 목록, 검색            |
| GET    | `/api/v1/lives/{liveId}`              | 라이브 상세                 | 라이브 상세                      |
| GET    | `/api/v1/lives/categories`            | 라이브 카테고리             | 라이브 목록 필터                 |
| POST   | `/api/v1/lives/{liveId}/reservations` | 방송 알림 예약              | 홈 편성, 구독 관리 (라이브 예약) |

- 목록 조건: `scope`(`ALL`, `RESERVED`), `status`(`LIVE`, `WAITING`, `ENDED`), `category`, `keyword`(20자), 정렬 `LATEST` / `SCHEDULED`

판매자용

| 메서드 | 경로                                  | 용도                    | 화면                       |
| ------ | ------------------------------------- | ----------------------- | -------------------------- |
| GET    | `/api/v1/seller/shops/{shopId}/lives` | 내 라이브 목록          | 판매자 라이브 관리 및 목록 |
| GET    | `.../lives/status-counts`             | 상태별 개수             | 라이브 관리 상단           |
| POST   | `/api/v1/seller/shops/{shopId}/lives` | 라이브 생성 (multipart) | 라이브 생성하기            |
| POST   | `.../lives/{liveId}/coupons`          | 라이브 쿠폰 추가        | 라이브 생성·수정           |

- 라이브 상태: `CREATED`(예정) → `RUNNING` ↔ `PAUSED` → `TERMINATED`, 또는 `CANCELED`
- 종료 이유: `SELLER_ENDED`, `TIME_LIMIT`, `DISCONNECTED`, `ADMIN_FORCED` → "라이브 종료", "접속 끊어짐" 화면과 연결
- 취소 이유: `SELLER_CANCELED`, `NOT_STARTED_IN_TIME`, `SHOP_INACTIVE`
- 다시보기 상태: `PROCESSING`, `READY`, `FAILED`, `HIDDEN`
- 채팅 보낸 사람: `VIEWER`, `HOST`, `SELLER`, `ADMIN` (도메인만 있고 채팅 전송 API·WebSocket은 없다)
- 라이브 상품 재고 표시: `IN_STOCK`, `SOLD_OUT`
- 에러 예: 일정 겹침, 예약 라이브 개수 초과, 하루 라이브 개수 초과, 상품 개수 초과
- 아직 없는 것: 라이브 수정, 시작·종료, 송출 주소, 채팅, 시청자 수 실시간

### 4-8. shortform-service — 숏폼

- 도메인만 있다. 상태: `UPLOADED` → `PUBLISHED` / `HIDDEN`
- 게이트웨이 공개 경로: `GET /api/v1/shortforms` (아직 API 없음)
- 화면: 숏폼 목록, 피드 뷰어(무한 스크롤), 뷰어 댓글·연결 상품·비로그인, 판매자 숏폼 관리·업로드·라이브에서 추출, 상품 상세 미니플레이어

### 4-9. order-service — 주문

| 메서드 | 경로                                                 | 용도                                      | 화면                        |
| ------ | ---------------------------------------------------- | ----------------------------------------- | --------------------------- |
| GET    | `/api/v1/orders`                                     | 내 주문 목록 (`status`, 기간 `from`~`to`) | 마이페이지 주문 내역        |
| GET    | `/api/v1/orders/{orderId}`                           | 주문 상세                                 | 주문 상세                   |
| GET    | `/api/v1/seller/shops/{shopId}/orders`               | 판매자 주문 목록                          | 실시간 주문 관리, 주문 현황 |
| GET    | `/api/v1/seller/shops/{shopId}/orders/{orderShopId}` | 판매자 주문 상세                          | 송장 등록 모달              |

- 주문 상태: `CREATED`(결제 전), `PAID`, `CANCEL_REQUESTED`, `PARTIALLY_CANCELED`, `CANCELED`, `COMPLETED`
- 주문 상품 상태: `ORDERED`, `PAID`, `CANCEL_REQUESTED`, `CANCELED`, `RETURN_REQUESTED`, `REFUNDED`
- 배송 상태: `BEFORE_PAYMENT`, `READY_FOR_SHIPPING`, `IN_DELIVERY`, `DELIVERED`, `RETURN_REQUESTED`, `RETURNED`, `CANCELED`
- 주문 출처: `CART`, `DIRECT` / 구매 경로: `PRODUCT_PAGE`, `LIVE`, `SHORTFORM`
- 한 주문 안에 쇼핑몰별 묶음(`OrderShop`)이 있다. 판매자는 자기 쇼핑몰 묶음만 본다.
- 아직 없는 것: 주문 생성, 장바구니, 결제, 취소·반품 신청, 송장 등록 API

### 4-10. notification-service — 알림

- 도메인만 있다. API 없음. 실시간 전달 방식(SSE / WebSocket / 푸시)도 미정.
- 채널: `IN_APP`, `PUSH`, `EMAIL`
- 분류: `ORDER`, `PAYMENT`, `DELIVERY`, `INQUIRY`, `LIVE`, `SHOP`, `BENEFIT_COUPON`, `SELLER`
- 종류: 결제 완료·취소, 주문 취소, 배송 완료, 쿠폰 만료 임박, 라이브 생성·변경·시작·취소·시작 예정, 문의 등록·수정·답변, 쇼핑몰 구독
- 알림 설정(분류별 수신 여부)이 있다 → "알림수신설정페이지"
- 화면: 알림 modal, 알림관리페이지, 알림수신설정페이지

---

## 5. 주요 흐름

### 5-1. 회원가입·로그인 (A팀원)

```
회원가입 입력 → OTP 발급(메일) → OTP 확인 → signup → 회원가입 완료 모달 → 로그인
로그인 → next-auth 세션 저장 → 이후 요청에 Bearer 토큰
토큰 만료 → refresh → 실패하면 로그인 화면으로
```

### 5-2. 주문·결제 (A팀원, 판매자 주문 화면은 나)

order-service 문서(`AGENTS.md`, `docs/order_event_contract.md`)에 확정된 흐름이다.

```
장바구니 / 바로구매
 → 주문 생성: 재고 예약 + 쿠폰 예약 → 주문 CREATED
 → 결제 (토스페이먼츠, 15분 안에 결제하지 않으면 자동 취소)
    ├ 성공 → PAID → 재고·쿠폰 확정, 장바구니 정리 → "주문 및 결제 완료"
    └ 실패 → CANCELED → 재고·쿠폰 해제 → "결제 실패"
 → 취소 요청 → CANCEL_REQUESTED → 결제 쪽 환불 → CANCELED / PARTIALLY_CANCELED
```

- 상품 단위 **부분 취소·부분 환불**이 된다 → 주문 상세에서 상품별 취소 버튼이 필요하다.
- 취소 요청 직후에는 아직 취소가 확정된 것이 아니다 → 화면에 "취소 요청됨" 상태를 보여 줘야 한다.

### 5-3. 라이브 (나)

```
판매자: 라이브 생성(예정 CREATED) → 준비하기 → 시작 RUNNING ↔ PAUSED → 종료 TERMINATED
사용자: 홈/목록 → 알림 예약 → 진입중 → 라이브 상세(상품·쿠폰·채팅 탭) → 즉시구매
        끊김(DISCONNECTED) → "접속 끊어짐" / 종료 → "라이브 종료" / 화면 축소 → PIP
```

### 5-4. 쇼핑몰 오너·직원

| 항목                     | 규칙                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| 쇼핑몰 1개 인원          | **최대 5명** (오너 1 + 직원 최대 4)                                                        |
| 셀러 1명                 | 오너로 **3개**, 직원으로 **3개**, 합계 최대 6개 쇼핑몰                                     |
| 초대코드                 | 쇼핑몰마다 1개. **기간 제한 없음.** 오너가 재설정해야 바뀐다. 인원이 다 차면 가입 불가     |
| 쇼핑몰 추가              | 로그인 → 쇼핑몰 마이페이지 → 직원코드 입력 → 바로 STAFF                                    |
| 화면 구분                | 판매자 API 응답의 `sellerRole` (OWNER / STAFF)                                             |
| 오너 전용                | 직원 초대코드 조회·재설정, 직원 삭제, 스토어 정보 수정 & 환경설정 (직원에게는 메뉴도 숨김) |
| 사용자에게 보이는 쇼핑몰 | `ACTIVE`, `INACTIVE`만. `PENDING`, `SUSPENDED`는 "없는 쇼핑몰"                             |
| 구독                     | 1인 최대 100개. `ACTIVE` 쇼핑몰만 구독 가능                                                |
| 수정(PATCH)              | `null`은 기존 값 유지, 빈 문자열 `""`은 지움                                               |

### 5-5. 입점 (나 → 관리자는 A팀원)

```
판매자: 입점 신청서(스토어 정보, 사업자 정보·서류, 정산 계좌, 약관) → 신청 완료 (쇼핑몰 PENDING)
관리자: 입점 심사 목록 → 심사 상세 → 승인(ACTIVE) / 반려
```

---

## 6. 참고 구조 (`lgcns-fe-next`)

### 6-1. 폴더

```
lgcns-fe-next/
├─ app/            화면. (auth), (main), (post) 같은 괄호 그룹으로 레이아웃 분리
│  └─ api/         Route Handler (next-auth, SSE 스트림)
├─ actions/        "use server" 서버 액션. FormData 읽기 → service 호출 → 이동
├─ service/        외부 API 호출과 규칙. 어댑터 방식 (spring / prisma)
├─ components/
│  ├─ atoms/ molecules/ organisms/ templates/   아토믹 디자인
│  ├─ ui/          shadcn 기본 부품
│  └─ layout/ loader/ providers/
├─ lib/            fetch 클라이언트, 인증 설정, 토큰 확인
├─ config/         API 주소, 로그인 필요 경로 목록
├─ schema/         zod 입력 검증
├─ types/          request / response / error 타입
├─ proxy.ts        로그인 필요한 경로 보호 (Next 16에서 middleware 대신 proxy)
└─ docs/           작업 기록 md + pdf
```

### 6-2. 규칙 (`.cursor/rules`)

아토믹 디자인

| 계층      | 역할                          | 가져올 수 있는 것           |
| --------- | ----------------------------- | --------------------------- |
| atoms     | 버튼, 문구, 아이콘 하나       | ui 부품, provider           |
| molecules | atom 묶음                     | atoms                       |
| organisms | 폼, 카드처럼 동작이 있는 구역 | atoms, molecules, actions   |
| templates | 화면 골격                     | organisms, molecules, atoms |

- 아래 계층이 위 계층을 가져오지 않는다. organism끼리도 서로 가져오지 않는다.
- molecule·atom은 action, service를 직접 가져오지 않는다. organism이 props로 넘긴다.
- page는 template을 배치하고, 조회는 service로 한다.

Action / Service

- **action**: FormData 읽기 → service 호출 → `updateTag` / `redirect`.
- **service**: 검증, 권한 판단, 외부 API 호출. `redirect`, 쿠키, FormData를 쓰지 않는다.
- 컴포넌트는 service를 직접 가져오지 않는다. 임시 입력값을 쿠키·localStorage에 두지 않는다.

작업 방식

- 요청 전에는 브라우저를 열거나 테스트를 돌리지 않는다.
- `gm`: 작성한 코드 기준 학습 가이드를 `docs/YYYY-MM-DD-주제.md`로 만든다.
- 커밋·푸시·PR은 사용자가 직접 한다.

### 6-3. 현재 저장소와 비교

| 항목                                                     | 참고 구조 | 현재 `front-end` |
| -------------------------------------------------------- | --------- | ---------------- |
| 폴더 위치                                                | 루트      | `src/` 아래      |
| `actions/`                                               | 있음      | 없음             |
| `proxy.ts`                                               | 있음      | 없음             |
| shadcn `components/ui`                                   | 있음      | 없음             |
| zod `schema/`                                            | 있음      | 없음             |
| 아토믹 컴포넌트, `service/`, `types/`, `config/`, `lib/` | 있음      | 있음             |
| Next.js                                                  | 16.4.3    | 16.4.6           |

---

## 7. 역할 분담과 디자인 88장

### 7-1. 역할 분담

| 담당                         | 범위                                                                                                                                                                                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** (사용자 + 전체 관리자) | 회원가입(소셜), 로그인, 아이디·비밀번호 찾기 (판매자 포함) · 유저 대시보드 (프로필, 배송지, 문의, 판매자 답변) · 장바구니, 주문, 결제 · 알림 내역·설정 · 관리자 승인 페이지, 대시보드 · 판매자 숏폼 관리 (추출 포함) · 숏폼 무한 스크롤 · 사용자 쿠폰·주문·문의        |
| **B** (판매자 + 메인)        | 라이브 상세 (송출, 채팅, 장애 대응) · 쇼핑몰 등록 · 상품 상세, 상품 수정 (HTML 입력) · 홈 (검색 헤더, 추천) · 검색 결과 (숏폼, 라이브, 상품, 쇼핑몰) · 판매자 대시보드 (쇼핑몰 정보, 통계, 주문, 상품) · 판매자 쿠폰·주문·문의 · 판매자 라이브 관리 · 쇼핑몰 오너/직원 |

정산은 **화면만** 만든다.

### 7-2. 디자인 화면 분류 (88장)

**공통 (5)**: 공통 헤더 2종, 공통 푸터, Global Footer, 공통 대시보드 사이드바

| 묶음               | 화면                                                                                              | 쓰는 서비스                              |
| ------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 홈·검색 (6)        | 홈화면 (로그인 전/후), 검색화면, 라이브 목록, 상품상세, 상품상세 (품절)                           | live, product, shortform, shop, category |
| 라이브 상세 (7)    | 진입중, 상품 탭, 채팅 탭, 쿠폰 탭, PIP 모드, 접속 끊어짐, 종료                                    | live, coupon, shop(구독)                 |
| 쇼핑몰 화면 (4)    | 스토어 홈 [구독 전/후], 쇼핑몰 정보, 쇼핑몰 공지사항                                              | shop, product, live                      |
| 입점 (2)           | 판매자 입점 신청서, 입점 심사 신청 완료                                                           | shop                                     |
| 대시보드·오너 (4)  | 오너 대시보드 홈, 직원용 대시보드, 직원 초대 & 권한 관리, 스토어 정보 수정 & 환경설정             | shop, order, coupon                      |
| 상품 (5)           | 상품 관리 및 신규 등록, 빠른 패널, 상품 및 가용 재고 관리, 상품 정보 수정, 신규 상품 풀 등록 콘솔 | product, category                        |
| 라이브 관리 (4)    | 라이브 관리 및 목록, 생성, 수정, 준비하기                                                         | live, product, coupon                    |
| 주문 (3)           | 실시간 주문 관리 현황, 주문 현황 및 발주/배송, 송장 등록 모달                                     | order                                    |
| 쿠폰·문의·공지 (3) | 쿠폰 등록 및 관리, 1:1 고객 문의 및 답변, 스토어 공지사항                                         | coupon, (문의 미정), shop                |
| 정산 (4)           | 정산 요약, 정산 요약 (빈 상태), 정산현황, 건별 수수료 명세                                        | 없음 (화면만)                            |
| 디자인 없음        | 쇼핑몰 마이페이지: 내 쇼핑몰 목록 + 직원코드로 추가                                               | shop                                     |

| 묶음           | 화면                                                                                                                                                                        | 쓰는 서비스                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 인증 (5)       | 로그인, 회원가입, 회원가입 완료 모달, 아이디 및 비밀번호 찾기, 비밀번호 재설정                                                                                              | auth, user                                   |
| 마이페이지 (9) | 유저 대시보드 홈, 개인정보 수정, 배송지 관리, 배송지 모달, 쿠폰함, 쇼핑몰 구독 관리, 구독 관리 (라이브 예약), 문의 내역 홈, 1:1 문의 작성/수정                              | user, coupon, shop, live, (배송지·문의 미정) |
| 주문·결제 (10) | 장바구니, 주문서 작성 및 결제, 주문 및 결제 완료, 결제 실패, 주문 내역, 주문 상세 (표), 주문 상세 및 취소·환불·반품, 주문 취소 및 환불, 반품/교환 접수 완료, 배송 내역 조회 | order, (payment), coupon                     |
| 숏폼 (9)       | 숏폼 목록, 피드 뷰어, 뷰어, 뷰어 댓글, 뷰어 비로그인, 뷰어 연결 상품, 판매자 숏폼 관리, 숏폼 등록·직접 업로드, 라이브에서 숏폼 추출                                         | shortform, product, live                     |
| 알림 (3)       | 알림 modal, 알림관리페이지, 알림수신설정페이지                                                                                                                              | notification                                 |
| 관리자 (2)     | 쇼핑몰 입점 심사 관리, 입점 및 판매자 적격성 심사 상세                                                                                                                      | shop, (관리자 API 미정)                      |

### 7-3. 레이아웃 (디자인 기준)

| 영역          | 모양                                                                                      |
| ------------- | ----------------------------------------------------------------------------------------- |
| 구매자        | 왼쪽 세로 메뉴 (홈, 라이브, 숏폼, 상품, 장바구니, 구독 관리, 마이페이지) + 위쪽 검색 헤더 | 나 + A        |
| 마이페이지    | 구매자 레이아웃 + 왼쪽에 마이페이지 메뉴 묶음                                             | A             |
| 판매자 STUDIO | `LIVE PICK STUDIO` 헤더 + 왼쪽 메뉴. 맨 위 **쇼핑몰 선택**. 오너에게만 "오너 전용 메뉴"   | 나 (+ A 숏폼) |
| 입점 신청     | 위쪽 가로 메뉴만 있는 단독 화면                                                           |
| 인증          | 헤더 없는 단독 화면                                                                       |
| 관리자        | 관리자 전용 대시보드                                                                      |

### 7-4. 디자인 시스템 — 색

팀 디자인 시스템 표 기준이다. 색마다 진한 색 → 흰색까지 10단계가 있어서, 토큰도 단계별로 만든다 (`primary-50` ~ `primary-900` 식).

| 이름      | 기준 색   | 쓰임                                                                  |
| --------- | --------- | --------------------------------------------------------------------- |
| Primary   | `#133826` | 진초록. 선택된 메뉴, 프로필 버튼, 기본 버튼, USER 배지, 장바구니 숫자 |
| Secondary | `#40916C` | 중간 초록. 보조 강조, 진행 막대                                       |
| Tertiary  | `#D8F3DC` | 연한 초록. 배지 배경 같은 옅은 면                                     |
| Neutral   | `#1B2420` | 거의 검정. 기본 글자, Inverted 버튼                                   |

공통 화면 PNG에서 측정한 색

| 쓰이는 곳                            | 측정한 색            | 팔레트에서 가까운 색                       |
| ------------------------------------ | -------------------- | ------------------------------------------ |
| 페이지 배경, 검색창·아이콘 버튼 배경 | `#F2FCF5`            | Tertiary 계열                              |
| 사이드바·푸터 배경                   | `#ECF6EF`            | Tertiary 계열                              |
| 고객센터 카드, 구분선                | `#DBE5DE`, `#D2DCD6` | Neutral 밝은 단계                          |
| 로고 점, 선택 점, LIVE 점, 알림 점   | `#10B981`            | (팔레트에 없음) Secondary `#40916C`와 비슷 |
| LIVE 배지 배경                       | `#D1FAE5`            | Tertiary `#D8F3DC`와 비슷                  |
| 헤더, 카드                           | `#FFFFFF`            | -                                          |

> 결정 (2026-12-04): 팔레트에 없는 색(`#10B981`, `#D1FAE5` 등)도 **화면 PNG 색 그대로** 쓴다. 토큰에 강조색(`accent`)으로 추가한다. 화면 PNG가 기준이고, 팔레트는 PNG에 없는 곳을 채울 때 쓴다.

디자인 시스템 표의 기본 부품: 버튼 4종 (Primary, Secondary, Inverted, Outlined), 검색 입력, 진행 막대, 둥근 아이콘 메뉴, 아이콘 버튼 (삭제는 빨강).

### 7-5. 디자인 시스템 — 글꼴

| 용도                                            | 글꼴                               | 불러오는 방법                                            |
| ----------------------------------------------- | ---------------------------------- | -------------------------------------------------------- |
| 기본 (본문, 한글 전체)                          | **Pretendard**                     | 설치하지 않고 `globals.css`에서 CDN `@import`로 불러온다 |
| 제목, 포인트 (로고 글자, 큰 숫자, 섹션 제목 등) | **Epilogue** → 한글은 Pretendard   | Google Fonts. `next/font/google` 또는 `@import`          |
| 라벨, 코드·숫자 (디자인 시스템 표의 Label)      | JetBrains Mono → 한글은 Pretendard | Google Fonts. 쓰는 곳이 나오면 추가                      |

- Epilogue, Plus Jakarta Sans, JetBrains Mono는 영문 전용이라 한글이 없다. 그래서 모든 글꼴 뒤에 Pretendard를 붙인다.
- 디자인 시스템 표의 본문 글꼴은 Plus Jakarta Sans지만, 한글이 대부분이라 본문은 Pretendard로 통일한다 (2026-12-04 결정).
- 지금 저장소의 Inter, Noto Sans KR은 공통 작업 때 위 글꼴로 바꾼다.

### 7-6. 유저 공통 부분 결정 사항

| 부분            | 결정                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| 헤더            | `[☰] [LIVE PICK •]  🔍 검색  [이름 님 USER] 🔔 🛍 👤`. ☰는 로고 왼쪽, 누르면 아래 사이드바가 열리고 닫힌다 |
| 로그인 전 헤더  | 이름 칩·🔔 자리에 `로그인 \| 회원가입 \| 아이디찾기 \| 비밀번호찾기`                                        |
| 이름 칩         | 표시만 한다. 회원 등급이 없으므로 배지는 `USER`로 고정                                                      |
| 👤 프로필 버튼  | 마이페이지로 이동                                                                                           |
| 🛍 장바구니 숫자 | 담았을 때 표시 (지금은 가짜 데이터)                                                                         |
| 사이드바        | 로고 없이 MENU(홈·라이브·쇼츠·상품 전체)부터. CATEGORIES는 가짜 목록 (바뀔 수 있음). PARTNER 카드는 나중에  |
| 푸터            | 항상 같음. 이용약관·개인정보처리방침 등 링크는 모달로 연다                                                  |
| 로고            | 새 로고 이미지를 마지막에 `Logo` 자리에 넣는다                                                              |
| 데이터          | 전부 가짜 데이터. 화면은 `service`만 부른다                                                                 |

---

## 8. 프론트 폴더 구조

참고 구조(6장)의 Next.js 기법과 디자인(7장)을 합친 구조다. 2026-12-04에 정했다.

### 8-1. 큰 원칙

- `src/` 안에 둔다. `tsconfig.json`의 `@/*`가 `./src/*`를 가리킨다.
- 화면(`app/`)과 컴포넌트(`components/`)를 모두 **유저 / 판매자 / 관리자** 세 영역으로 먼저 나눈다.
- 각 영역 안에 그 영역의 **공통 부분**(헤더, 사이드바, 푸터, 틀)을 둔다. 세 영역에서 모양이 똑같은 작은 부품만 `shared/`에 둔다.
- 각 영역의 컴포넌트 안은 **기능 단위**로 나눈다 (2026-12-04 변경, 아토믹 단계는 쓰지 않음). 공통 틀은 `layout/header`, `layout/sidebar`, `layout/footer`, 화면은 `products/`, `orders/`처럼 기능 이름 폴더. 한 기능에 쓰는 부품은 그 폴더 안에 같이 둔다.
- 가짜 데이터도 기능(서비스) 폴더 안에 둔다. 예: `service/cart/cartData.ts`.
- 영역끼리 서로 가져오지 않는다. `user/`는 `seller/`를 가져오지 않는다. 같이 써야 하면 `shared/`로 옮긴다.
- 화면은 `service/`만 부른다. API가 없으면 가짜 데이터 구현(Mock)을 쓰고, 나중에 진짜 구현(Api)으로 바꾼다.

### 8-2. 전체 구조

```
src/
├─ app/
│  ├─ layout.tsx                   모든 화면 공통: 폰트, 메타, AuthProvider + <Suspense>
│  ├─ globals.css                  색·글꼴 토큰
│  ├─ loading.tsx
│  │
│  ├─ (user)/                      ── 유저 영역 ──
│  │  ├─ layout.tsx                SidebarProvider + UserShell (헤더 + 토글 사이드바 + 푸터)
│  │  ├─ page.tsx                  홈                                        ← 나
│  │  │  ├─ search/                   검색 결과                                  ← 나
│  │  ├─ lives/ , lives/[liveId]/  라이브 목록·상세                            ← 나
│  │  ├─ products/ , products/[productId]/   상품 전체·상세                    ← 나
│  │  ├─ categories/[categoryId]/  사이드바 카테고리                           ← 나
│  │  ├─ stores/[shopUuid]/        스토어 홈·정보·공지                         ← 나
│  │  ├─ shorts/ , shorts/[shortId]/   숏폼 목록·피드·뷰어                     ← A
│  │  ├─ cart/                     장바구니                                   ← A
│  │  ├─ order/                    주문서·결제·완료·실패                       ← A
│  │  ├─ notifications/            알림                                       ← A
│  │  └─ mypage/                   유저 대시보드 일체 (프로필 버튼 → 여기)       ← A
│  │
│  ├─ (auth)/                      ── 로그인 영역 ── (유저 헤더·사이드바 없는 단독 화면)
│  │                               로그인·회원가입·아이디/비밀번호 찾기 ← A
│  │
│  ├─ (seller)/                    ── 판매자 영역 ──
│  │  ├─ studio/
│  │  │  ├─ page.tsx               내 쇼핑몰 목록 (임시) + 직원코드로 추가        ← 나
│  │  │  └─ [shopUuid]/
│  │  │     ├─ layout.tsx          SidebarProvider + SellerShell (헤더 + 토글 사이드바 + 푸터)
│  │  │     ├─ page.tsx            대시보드 홈 (오너용 / 직원용)                ← 나
│  │  │     ├─ products/ orders/ lives/ coupons/ inquiries/ notices/ search/   ← 나
│  │  │     ├─ shorts/             숏폼 관리·등록·추출                          ← 나(화면)
│  │  │     └─ (owner)/            오너 전용 묶음. layout.tsx 에서 직원이면 대시보드로
│  │  │        ├─ settlement/      정산 (화면만)                              ← 나
│  │  │        ├─ staff/           직원 초대코드 & 권한                        ← 나
│  │  │        └─ settings/        스토어 정보 수정 & 환경설정                  ← 나
│  │  └─ seller/apply/             입점 신청서 → 완료 (단순 틀)                 ← 나
│  │
│  ├─ (admin)/                     ── 관리자 영역 ──
│  │  └─ admin/
│  │     ├─ layout.tsx             SidebarProvider + AdminShell
│  │     └─ page.tsx  shops/ …     입점 심사, 카테고리                         ← A
│  │
│  └─ api/auth/[...nextauth]/route.ts
│
├─ components/                    기능 단위
│  ├─ shared/                      세 영역 공용 (모양이 똑같은 것만)
│  │  ├─ ui/                       Badge, CountBadge, Dot, Icon(SVG), Modal(<dialog>)
│  │  ├─ logo/                     Logo ← 로고 이미지는 이 파일 하나만 바꾼다
│  │  ├─ sidebar/                  SidebarProvider(열림/닫힘), SidebarToggleButton(☰), NavItem, NavSection
│  │  ├─ policy/                   PolicyLinks (약관 링크 + 모달)
│  │  ├─ auth/                     AuthProvider
│  │  └─ media/                    MediaImage (백엔드 응답의 이미지 URL 표시, 없으면 빈 자리)
│  │
│  ├─ user/
│  │  ├─ layout/                   유저 공통 틀
│  │  │  ├─ UserShell.tsx          헤더 + 사이드바 + 본문 + 푸터 조립
│  │  │  ├─ header/                UserHeader, UserHeaderData(데이터 읽기), SearchBar, UserChip,
│  │  │  │                         NotificationButton, CartButton, ProfileButton, AuthLinks, LoginButton
│  │  │  ├─ sidebar/               UserSidebar, UserSidebarData
│  │  │  └─ footer/                UserFooter, CustomerCenterCard
│  │  ├─ home/                     홈: HomeHero, PopularLives(메인 자동 교체), PopularShorts,
│  │  │                            BestsellerAccordion(펼치기), SectionHeading
│  │  ├─ search/                   검색 결과: SearchSummary(제목·탭·정렬), SearchResults, 종류별 카드(Live/Short/Product/Shop)
│  │  └─ (기능 폴더: lives/, products/ … 화면 만들 때 추가)
│  │
│  ├─ seller/
│  │  ├─ layout/                   판매자 공통 틀
│  │  │  ├─ SellerShell.tsx
│  │  │  ├─ header/                SellerHeader, SellerHeaderData, SellerHeaderPending, StudioLogo, SellerSearchBar,
│  │  │  │                         StoreShortcutButton, SellerNotificationButton, SellerChip(오너/직원), SellerProfileButton
│  │  │  ├─ sidebar/               SellerSidebar, SellerSidebarData, ShopSwitcher, BroadcastHubCard
│  │  │  └─ footer/                SellerFooter, PartnerCenterCard
│  │  ├─ studio/                   MyShopList(내 쇼핑몰 목록), OwnerOnly(오너 전용 막기), StudioPlaceholder
│  │  └─ (기능 폴더: products/, orders/, lives/, shorts/ … 화면 만들 때 추가)
│  │
│  └─ admin/
│     ├─ layout/                   관리자 공통 틀 (디자인 받은 뒤: AdminShell, header/, sidebar/, footer/)
│     └─ (기능 폴더)
│
├─ config/
│  ├─ apiuri.ts                    게이트웨이 주소
│  ├─ initial.ts                   로그인 필요 주소 목록 (proxy.ts가 사용)
│  ├─ user/                        navigation.ts(MENU·CATEGORIES), footer.ts, policies.ts(약관 문구)
│  ├─ seller/                      navigation.ts (오너 전용 표시 포함)
│  └─ admin/                       navigation.ts
│
├─ service/                        백엔드 서비스 이름과 1:1
│  ├─ auth/  profile/  notification/  cart/  category/
│  ├─ shop/  product/  live/  coupon/  shortform/  order/
│  ├─ mockOk.ts                    가짜 응답을 공통 응답 모양으로 감싸기
│  ├─ gatewayClient.ts             서버에서 게이트웨이(GATEWAY_ORIGIN)로 부르는 클라이언트 (xxxApi.ts 가 사용)
│  ├─ search/                      통합 검색: getSearchResult 가 아래 네 서비스의 search/ 를 동시에 불러 합친다
│  ├─ <서비스>/search/              그 서비스의 검색만 (live · shortform · product · shop). 검색 API 연결은 여기서만 바꾼다
│  └─ 각 폴더: xxxPort.ts (약속) · xxxMock.ts (가짜, 지금) · xxxData.ts (가짜 데이터) · xxxApi.ts (진짜, 나중) · index.ts (고르기)
│
├─ actions/                        "use server". 구현 고르기 (API_MODE=mock | api), 이동
├─ schema/                         입력 검증
├─ types/                          공통 응답(ApiResponse) + 서비스별 타입
├─ lib/                            fetchClients, authOptions, utils(cn), 조회 캐시
└─ proxy.ts                        로그인·판매자·관리자 주소 보호
```

`(user)`처럼 괄호가 있는 폴더는 주소에 나오지 않는다. 유저 홈은 `/`, 판매자는 `/studio/...`, 관리자는 `/admin/...`이다.

### 8-3. 공통 틀이 연결되는 방식 (유저 예시)

```
app/(user)/layout.tsx
  └─ SidebarProvider                       열림/닫힘 상태 하나
       └─ UserShell                        user/layout/
            ├─ UserHeaderData              header/ · <Suspense> 안에서 이름·알림·장바구니 숫자 읽기
            │    └─ UserHeader             header/
            │         [☰][LIVE PICK •]  🔍 검색   [이름 USER] 🔔 🛍 👤
            │         로그인 전: 이름 칩·🔔 대신 로그인|회원가입|아이디찾기|비밀번호찾기
            ├─ UserSidebar  ← config/user/navigation.ts (MENU + CATEGORIES)
            ├─ {본문}
            └─ UserFooter   ← config/user/footer.ts
                 링크 → shared/policy/PolicyLinks 안의 Modal ← config/user/policies.ts
```

### 8-4. 사용하는 Next.js 기법 (참고 구조에서)

| 기법                                                                                               | 쓰는 곳                                                           |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 괄호 폴더별 `layout.tsx`                                                                           | 유저·판매자·관리자 틀 분리                                        |
| 헤더 안에서 서버 세션 읽기 (`getServerSession`, `<Suspense>` 안) + `AuthProvider`(SessionProvider) | 헤더 로그인 전/후. 루트에서 세션을 기다리지 않아 본문이 먼저 뜬다 |
| 데이터 읽는 헤더를 `<Suspense>`로 감싸고 뼈대 먼저 표시                                            | `UserHeaderData` (`cacheComponents` 사용 중이라 필요)             |
| `"use client"`는 상호작용 조각만                                                                   | ☰ 토글, SidebarProvider, 약관 모달                               |
| 서랍·모달·아이콘은 Tailwind + SVG로 직접 (shadcn, lucide 쓰지 않음)                                | 모바일 사이드바, 약관 모달, 🔍🔔🛍👤☰                             |
| `service` Port + Adapter, `actions`가 구현 선택                                                    | 가짜 데이터 → 진짜 API 교체                                       |
| `"use cache"` + `cacheTag` / `updateTag`                                                           | 카테고리처럼 자주 안 바뀌는 조회                                  |
| `params`, `searchParams`는 Promise, `<Suspense>` 안에서 `await`                                    | `[shopUuid]`, `[liveId]` 등                                       |
| `proxy.ts` + `config/initial.ts`                                                                   | 로그인 필요 주소 보호                                             |
| Tailwind 클래스는 완성된 이름으로만                                                                | 사이드바 선택/미선택 스타일                                       |

### 8-5. 참고

- 현재 테스트 코드의 `shop/`은 "상품" 뜻이다. 백엔드의 shop은 "쇼핑몰"이라 헷갈려서, 상품은 `products/`, 쇼핑몰은 `stores/`로 나눴다.
- 오너 전용 화면은 `studio/[shopUuid]/(owner)/layout.tsx`의 `OwnerOnly`가 막는다 (직원이면 대시보드로). 나중에 `proxy.ts`에서도 막는다.
- 디자인은 바꾸지 않는다. 로고는 새 로고 이미지를 마지막에 `Logo` 자리에 넣는다. 회원 등급은 없으므로 이름 칩 배지는 `USER`로 고정한다.
- 추가 패키지는 쓰지 않는다 (2026-12-04 결정). shadcn, lucide 없이 Next.js + Tailwind만으로 만든다. 아이콘은 SVG로 직접 그린다.

---

## 9. 정해야 할 것

프론트 팀 (A팀원과)

| #   | 내용                                                                         |
| --- | ---------------------------------------------------------------------------- |
| 1   | ~~`src/` 폴더 유지 여부~~ → 유지로 결정 (8장)                                |
| 2   | 공통 레이아웃 3종(구매자, 판매자, 관리자)과 공통 컴포넌트를 누가 먼저 만들지 |
| 3   | ~~shadcn 도입 여부~~ → 쓰지 않음 (lucide도 쓰지 않음). zod 도입 여부는 미정  |
| 4   | 7-2의 담당 확인 필요 화면 3개                                                |
| 5   | 로그인 세션에 `refreshToken`을 저장하고 자동 갱신할지                        |

백엔드 팀

| #   | 내용                                                                                                                             | 관련 서비스               |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | 게이트웨이 shop 경로: 게이트웨이는 `/api/v1/shops/**`, 서비스는 `/api/v1/shop/...`, `/api/v1/seller/shop/...` → 지금은 닿지 않음 | gateway, shop             |
| 2   | 판매자 쿠폰 경로 `/api/v1/seller/shops/*/coupons`가 게이트웨이에 없음                                                            | gateway, coupon           |
| 3   | 판매자 경로 모양 통일: shop은 `seller/shop/{shopUuid}`, live·order·coupon은 `seller/shops/{shopId}`                              | shop, live, order, coupon |
| 4   | 사용자 식별 헤더: 게이트웨이는 `X-Account-Id`, shop-service 임시 헤더는 `X-User-UUID`                                            | shop                      |
| 5   | 비로그인 공개 범위: 지금은 라이브·상품·숏폼 **목록**만 공개. 상세, 쇼핑몰, 카테고리도 공개할지                                   | gateway                   |
| 6   | 판매자 가입 / 판매자 권한 확인 방법 (토큰에 역할이 있는지)                                                                       | auth, shop                |
| 7   | 라이브 채팅·시청자 수 실시간 방식 (WebSocket?)                                                                                   | live                      |
| 8   | 알림 실시간 방식 (SSE / WebSocket / 푸시)                                                                                        | notification              |
| 9   | 결제(payment), 장바구니, 배송지, 1:1 문의·리뷰를 어느 서비스가 맡는지                                                            | order, user, ?            |
| 10  | 상품 API 일정 (상품 상세·관리 화면이 기다림)                                                                                     | product                   |
| 11  | 카테고리 기준 통일: category-service vs live-service 자체 카테고리                                                               | category, live            |

---

## 10. 코드 시작 전에

- `npm install` 후 `node_modules/next/dist/docs/`를 먼저 읽는다 (`AGENTS.md` 요구). 이 버전의 Next.js는 이전과 다른 점이 있다 (예: `middleware` 대신 `proxy.ts`).
- 팀 규칙을 받은 뒤 8장 구조를 고친다.
- 아직 API가 없는 서비스(product, shortform, notification, 장바구니, 결제)는 가짜 데이터로 화면을 먼저 만들고, API가 나오면 `service/`만 바꾼다.
