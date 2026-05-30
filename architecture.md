# System Architecture (Verbal Chart)

본 문서는 Verbal Chart의 기술 구현, 운영·배포, 보안/컴플라이언스, 제품/비즈니스 모델에 대한 단일 진실 공급원(SSOT)입니다.

> **개정 노트 (2026-05-31)**: 관리형 서비스(Cloud Run · Supabase) → **GCP 무료 티어 VM 자체 호스팅** 전환. RAG/임베딩 파이프라인 제거. 프론트엔드 Phase 1 React+Vite SPA → Phase 2 Svelte 포팅 계획.
> 핵심 제약 — **한국 의료 PHI 서비스**(데이터 거주성·컴플라이언스 우선), **1~2인 팀**(출시 속도 우선), **pre-PMF**.
> 결정 원칙: **비용 최소화(무료 티어 우선)** · 요구사항/단계/트리거로 결정 · 되돌릴 수 있는(two-way door) 선택을 default · right-size 후 측정 기반 증설 · **AI가 진짜 비용, 인프라는 반올림 오차**.

## 0. 기술 스택 (확정)
| 레이어 | 선택 | 리전 |
|---|---|---|
| 엣지 | **Cloudflare** (CDN · WAF · DDoS) | 글로벌 |
| 프론트엔드 (Phase 1) | **SPA (Vite + React + TypeScript)** on Cloudflare Pages | — |
| 프론트엔드 (Phase 2) | **Svelte 5 포팅** (React → Svelte 전환) | — |
| 백엔드 | **Go + Connect-RPC** on **GCP e2-micro VM** | 서울 `asia-northeast3` |
| DB | **Self-hosted PostgreSQL 16** on 동일 VM | 서울 (VM 내 localhost) |
| 인증 | **Google OAuth 2.0 + 자체 JWT** | — |
| LLM | **Vertex AI** (SOAP 생성) | 서울 |
| STT | **GCP STT 배치 (서울 · ₩5.5)** — 데이터 거주성 충족을 위한 국내 처리 확정 (배치 방식) | 서울 |
| 워커 | **systemd timer / cron** on VM | 서울 |
| 결제 | 토스페이먼츠 | — |

백엔드·DB·워커가 **단일 e2-micro VM**에서 동작 — GCP Always Free 티어로 **월 고정 비용 $0**. 프론트엔드는 Cloudflare Pages(무료) 정적 배포.

## 1. High-Level Architecture

```mermaid
graph LR
    Client[Browser] <-->|HTTPS| CF[Cloudflare<br/>CDN · WAF · DDoS]
    CF -->|Static| SPA[Cloudflare Pages<br/>React+Vite SPA]
    CF <-->|Connect-RPC<br/>over HTTPS| VM

    subgraph VM["GCP e2-micro VM (서울 asia-northeast3)"]
        Caddy[Caddy<br/>리버스 프록시<br/>Cloudflare Origin Cert] --> BE[Go Backend<br/>Connect-RPC :8080]
        BE --> PG[(PostgreSQL 16<br/>localhost:5432)]
    end

    BE <-->|Audio→Text| STT[GCP STT 배치 · 서울]
    BE <-->|Prompt| VTX[Vertex AI · 서울]
```

### 1.1 STT 시퀀스 (배치 — 실시간 자막 없음)
차팅엔 실시간 자막이 불필요하므로 **진료 종료 후 일괄 전사**한다. 진료 중 오디오를 임시 보유 → 종료 시 STT(배치)로 전사 → **즉시 폐기(zero-retention)**.
```mermaid
sequenceDiagram
    participant Browser
    participant Go Backend
    participant STT (Batch)
    Browser->>Go Backend: 진료 종료 — 오디오 전송 (Connect-RPC + JWT)
    Go Backend->>STT (Batch): 일괄 전사 요청
    STT (Batch)-->>Go Backend: 전사 텍스트
    Go Backend-->>Browser: 텍스트 반환 (오디오 폐기)
    Note over Go Backend: 이어서 §1.2 SOAP 생성
```

### 1.2 SOAP 생성 시퀀스
진료 종료 후 백엔드가 과거 차트(최근 N건 SQL 조회)를 컨텍스트로 모아 Vertex AI로 SOAP·KCD를 생성합니다.
```mermaid
sequenceDiagram
    participant Browser
    participant Go Backend
    participant PostgreSQL
    participant Vertex AI
    Browser->>Go Backend: 차트 생성 요청 (전사 + 템플릿ID)
    Go Backend->>PostgreSQL: 과거 차트 조회 (최근 N건, 환자 스코프)
    PostgreSQL-->>Go Backend: 과거 차트 컨텍스트
    Go Backend->>Vertex AI: 프롬프트 + 컨텍스트
    Vertex AI-->>Go Backend: SOAP JSON + KCD
    Go Backend-->>Browser: 결과 반환 (텍스트만 저장)
```

## 2. Component Details

### 2.1 Cloudflare (Edge)
- **CDN/WAF/DDoS**: SPA 정적 자산 배포 + 봇/DDoS 차단으로 **AI 엔드포인트 비용 폭주 방어**.
- TLS/HTTPS 종료. DNS 관리.
- `api.verbalchart.com` → VM 고정 IP (proxied, orange cloud). Cloudflare가 DDoS 방어 + TLS 종료.
- **GCP VPC 방화벽**: 443/80 포트는 **Cloudflare IP 대역만** 허용 → VM 직접 접근 차단.

### 2.2 Frontend — SPA (Vite + React + TypeScript) → 향후 Svelte 5

**Phase 1 (현재)**: 기존 Next.js MVP를 React + Vite SPA로 전환.
- Next.js 프레임워크 제거 → 순수 React + Vite + TypeScript.
- **Cloudflare Pages**에 정적 배포(Node 런타임 불요·무료). 로그인 뒤 앱이라 SSR/SEO 불필요.
- 백엔드와는 **Connect-RPC 클라이언트(`@connectrpc/connect-web`)** 로 통신 → proto에서 TS 타입 자동 생성.
- 라우팅: `react-router-dom` (SPA client-side routing).
- 오디오 캡처: `AudioWorklet` PCM/webm, VAD로 무음 절감.
- 오프라인: Error Boundary + IndexedDB 로컬 큐(재연결 시 전송).

**Phase 2 (향후)**: React → Svelte 5 포팅.
- Connect-RPC 클라이언트 레이어가 이미 분리되어 있으므로 UI 레이어만 재작성.
- Svelte 5 Runes (`$state`, `$derived`, `$effect`) + Svelte scoped `<style>`.

### 2.3 Backend — Go + Connect-RPC (e2-micro VM)
- **클린 아키텍처**: `handler(Connect-RPC) → service(비즈니스) → repository(DB) / external client(Vertex·STT)`.
- **Connect-RPC**: proto 하나로 Go↔TS 타입·계약을 자동 생성 → 언어 분리로 잃을 타입 안전성 회복. HTTP 기반.
- **e2-micro VM**: 0.25 vCPU(버스트 2), 1GB RAM, 30GB disk — **GCP Always Free**. Go 네이티브 바이너리라 RSS ~30MB, 콜드스타트 0(항시 기동).
- systemd 서비스로 실행. 장애 시 자동 재시작(`Restart=always`).
- 외부 콜 정책 매트릭스:
  | 외부 콜 | 타임아웃 | 재시도 | 백오프 |
  |---|---|---|---|
  | GCP STT | 30s | 2회 | exp |
  | Vertex AI 생성 | 60s | 2회 | exp 1s → 4s |
  | DB query | 5s | 1회 | 200ms |

### 2.4 Database — Self-hosted PostgreSQL 16 (VM 내 localhost)
- e2-micro VM에 직접 설치. `listen_addresses = 'localhost'`로 외부 접근 차단.
- Go는 `pgx`로 localhost 직접 연결 — 네트워크 홉 0, 레이턴시 최소.
- **메모리 튜닝** (1GB RAM 환경):
  ```ini
  shared_buffers = 64MB
  effective_cache_size = 256MB
  work_mem = 2MB
  maintenance_work_mem = 32MB
  max_connections = 20
  wal_buffers = 2MB
  checkpoint_completion_target = 0.9
  ```
- **swap 1GB** 추가로 OOM 안전망 확보.
- **백업**: `pg_dump` cron → GCS 버킷(Cloud Storage Free tier 5GB).
- **트리거**: 트래픽 증가 시 → **Cloud SQL(서울)** 전환 검토 (repository 레이어 추상화로 전환 비용 격리).

### 2.5 Vertex AI (서울)
- SOAP 생성 전용. 소비자 Gemini API 대신 **Vertex** 채택: **무학습 약관 + 데이터 거주성**(PHI 적격).
- 구조화 출력(responseSchema)로 JSON 파싱 안정화.

### 2.6 STT — GCP STT 배치 방식 확정 (국내 처리)
- **방식 = 배치**: 진료 종료 후 일괄 전사 방식으로 트래픽 및 오버헤드 최소화.
- **국내 데이터 거주성 준수**: 개인정보 및 의료 데이터의 국외 이전 리스크 차단을 위해 미국 기반인 Groq 대신 **GCP STT 배치 (서울 리전 `asia-northeast3`)**로 확정. (분당 약 5.5원으로 서비스 마진 구조인 분당 40원 요금제에서 충분히 방어 가능)
- **스케일 후 로드맵**: 처리 볼륨 확대 시, GCP 서울 리전 GPU 인스턴스 상에 **Whisper 자체 호스팅(self-host)**하여 분당 1~3원대로 추가 원가 절감.
- STT 오타는 후속 Vertex SOAP 생성에서 정제되므로 정확도 부담 낮음. 교체는 `transcription.go` (또는 전사 모듈) 인터페이스 한 곳만 수정되도록 설계.

### 2.7 Worker — systemd timer / cron
- VM 내장 스케줄러 사용. 별도 Cloud Run Jobs 불필요.
- 작업 목록: **PHI 5년 후 hard-delete · DUR 데이터 sync**.

## 3. Communication & Auth

- **프로토콜**: Connect-RPC (gRPC/gRPC-Web/HTTP 호환). 프론트(`@connectrpc/connect-web`)↔백엔드(`connect-go`) 타입 안전 계약.
- **인증/인가** (PHI 핵심):
  1. **로그인/신원**: Google OAuth 2.0 (Authorization Code Flow) → Go 백엔드에서 자체 JWT 발급.
  2. **검증**: Go 백엔드 미들웨어에서 JWT 서명 검증(HS256) → `sub`에서 `user_id` 추출.
  3. **격리 (Double-Defense)**: Go가 pgx로 Postgres localhost 연결 시 **이중 격리 방어선** 적용.
     * **Go Repository**: DB 트랜잭션 시작 시 `SET LOCAL app.current_user_id = 'user_id'` 세션 변수 설정.
     * **Postgres RLS**: 테이블 RLS 정책에서 `current_setting('app.current_user_id', true)::uuid = user_id`로 테넌트 격리 강제.

### 3.1 인증 시퀀스
```mermaid
sequenceDiagram
    participant Browser as React SPA
    participant Backend as Go Backend
    participant Google as Google OAuth
    participant DB as PostgreSQL

    Browser->>Google: 1. OAuth 로그인 (Authorization Code)
    Google-->>Browser: 2. Authorization Code redirect
    Browser->>Backend: 3. POST /auth/callback {code}
    Backend->>Google: 4. Token Exchange → access_token
    Google-->>Backend: 5. UserInfo (email, name, sub)
    Backend->>DB: 6. Upsert profiles (google_id 기준)
    Backend-->>Browser: 7. 자체 JWT 발급 (HS256, sub=user_id, 24h)
    Note over Browser: 이후 모든 Connect-RPC 요청에 Authorization: Bearer {JWT}
```

- 의사 면허 검증: 어드민 수동 승인 (`is_verified` 필드). 미승인 시 차팅 기능 차단.
- 향후 카카오/네이버 소셜 로그인 추가 가능 (OAuth provider 추상화).

## 4. Data Model

**저장 원칙**: **텍스트만 저장(SOAP), 오디오 폐기.** 전사 원문은 편집 위해 단기 보관 후 정리. EMR이 법적 기록의 주인, VerbalChart는 처리기. 모든 PHI 테이블은 테넌트 RLS.

```mermaid
erDiagram
    users ||--o{ clinics : belongs_to
    clinics ||--o{ patients : manages
    users ||--o{ chart_notes : creates
    patients ||--o{ chart_notes : involves
    users ||--o{ presets : creates
    users ||--o{ style_examples : creates
    users ||--o{ credit_balance : has
```
1. `users` / `clinics`: 의사·의원, 구독/크레딧. `google_id`로 OAuth 연동.
2. `patients`: 환자 마스터 (과거 차트 연속성용, 동의 기반)
3. `chart_notes`: 최종 SOAP(JSONB, 텍스트) + KCD
4. `presets`: 진료과별 템플릿 (마켓플레이스 공유)
5. `style_examples`: **비식별** 모범 차팅 사례 (의사 스타일 프로필, few-shot용 — 환자 PHI 아님, 공유 가능)
6. `credit_balance` / `credit_transactions`: 종량 과금

과거 차트 참조: 임베딩/벡터 검색 없이 **`ORDER BY created_at DESC LIMIT N`** 단순 SQL 조회로 최근 차트를 컨텍스트에 포함.

## 5. Prompt Engineering

Vertex AI 프롬프트 4블록: Role / Constraints(스키마 100% 준수·hallucination 금지) / Output Schema(템플릿 JSON) / Few-shot(`style_examples` 주입). `cds`에는 면책 조항 고정.

## 6. Security & Compliance

의료 데이터(PHI)를 다루므로 국내 개인정보보호법·의료법 및 HIPAA 원칙에 대응합니다.

### 6.1 데이터 거주성 🔴
- 전 구성요소 **한국(서울) 리전** — e2-micro VM·Vertex·STT. PHI가 국외로 나가지 않음.
- **(병행 확인 필요)**: 한국 거주성이 *법적 강제*냐 *동의 시 허용*이냐 법무 확인.

### 6.2 데이터 최소수집
- **오디오 zero-retention**(저장 안 함), 텍스트만 보존. 가장 민감한 음성 데이터의 책임 표면 제거.

### 6.3 인증·인가
- Google OAuth 2.0 + 자체 JWT + 면허 수동 승인 게이트 + **repository 테넌트 격리**(§3). RBAC: `doctor` / `clinic_admin` / `vc_admin` / `billing`.

### 6.4 키·시크릿
- **GCP Secret Manager** 통합 관리(env 하드코딩 배제). 로컬은 `.env.local`.

### 6.5 감사·보존
- 조회/수정/삭제/내보내기 4종은 불변 `chart_audit_log`. 보존 5년 후 systemd timer로 hard-delete.

### 6.6 VM Hardening (자체 호스팅 보안)
- **SSH**: 키 전용 (비밀번호 로그인 비활성화), fail2ban 설치.
- **방화벽**: GCP VPC 방화벽 — 22번은 본인 IP만, 443/80은 Cloudflare IP 대역만.
- **Postgres**: `listen_addresses = 'localhost'` (외부 접근 불가).
- **디스크 암호화**: GCP 기본 활성화 (at-rest encryption).
- **자동 패치**: `unattended-upgrades` 활성화.
- **모니터링**: OOM/디스크/CPU 경보 → Cloud Monitoring Agent.

### 6.7 즉시 보강 (출시 차단급)
- **F-2**: 모든 API에 JWT 인증 게이트(현 MVP는 `/api/soap·transcribe·kcd·dur` 무인증) → Go 백엔드 미들웨어로 해결.
- **F-3**: 크레딧 **서버 강제**(현 MVP는 클라이언트 차감뿐) → 이중 방어 = 비용 폭주 차단.

## 7. Operations & Deployment

### 7.1 CI/CD
- **프론트엔드**: Cloudflare Pages Git 연동 자동 배포 (`vite build` → `dist/`).
- **백엔드**: GitHub Actions → `GOOS=linux go build` → `scp` 바이너리 → `systemctl restart verbalchart-backend`.
- 파이프라인: `lint → test → build → deploy`.

### 7.2 VM 구성
```
e2-micro VM (Ubuntu 24.04 LTS, 서울 asia-northeast3)
├── systemd: verbalchart-backend (Go 바이너리) → :8080
├── systemd: postgresql@16 → localhost:5432
├── caddy: 리버스 프록시 (Cloudflare origin cert)
│   └── api.verbalchart.com → localhost:8080
├── swap: 1GB (/swapfile)
├── systemd-timer: pg_dump → GCS (매일 새벽)
├── systemd-timer: PHI 5년 삭제, DUR sync
└── unattended-upgrades: 자동 보안 패치
```

### 7.3 비용 (베타)
| 항목 | 월 |
|---|---|
| GCP e2-micro VM (Always Free) | **$0** |
| 30GB Persistent Disk (Always Free) | **$0** |
| 고정 외부 IP (VM attach) | **$0** |
| Cloudflare Pages | **무료** |
| Vertex AI · STT(배치) | 사용량 = **진짜 변수** (GCP STT 배치: 분당 5.5원, 스케일링 후 Whisper 자가 호스팅 시 분당 1~3원 절감) |
| **월 고정 비용** | **≈ $0** |

### 7.4 Observability
- Cloud Monitoring Agent + journalctl. 구조화 JSON 로그(`request_id`/`clinic_id`/`session_id`, 주민번호 등 즉시 해시). 지표: RPS, P95, STT 에러율, Vertex 토큰/분.
- VM 리소스 경보: CPU > 80%, RAM > 85%, Disk > 80%.

### 7.5 SLO
| SLI | 목표 | 윈도우 |
|---|---|---|
| STT TTFT | < 800ms (P95) | 30일 |
| SOAP 생성 | < 3s (P95) | 30일 |
| 가용성 | 99.5%+ | 30일 |

### 7.6 마이그레이션 (Strangler — 빅뱅 금지)
0. (병행) 거주성 법무 확인
1. **보안 게이트 F-2/F-3**
2. GCP e2-micro VM 프로비저닝 (Postgres + Caddy + Go 뼈대)
3. Go 백엔드 뼈대 (Connect-RPC + JWT + repo)
4. 엔드포인트 이전 `dur→kcd→soap→결제`
5. STT·LLM(→Vertex) 전환
6. 프론트 Next.js → React+Vite SPA 분리 (Cloudflare Pages)
7. 워커 (systemd timer)
8. PHI 거버넌스 (동의·보존·DPA)
9. (향후) React → Svelte 5 포팅

## 8. System Monitoring & Administration

### 8.1 User Dashboard
- 월별 STT 사용 시간(과금 확인), 커스텀 템플릿 관리·공유 현황.

### 8.2 Maintenance Console (어드민)
- 신규 의사 가입 승인, 어뷰징 밴, 마켓플레이스 검수, 플랫폼 통계(MAU/매출). VPN 뒤 분리 배포.

### 8.3 Provider Monitoring
- Cloud Monitoring: Vertex Latency, STT 에러율, 토큰/크레딧 소진율 실시간 감시.

## 9. Product & Business Layer

### 9.1 타겟 페르소나
- **Primary**: 1~2인 개원의(가정의학과/내과), 40-50대, 월 1,500+ 환자, 차팅 번아웃.
- **Secondary**: 서술형 비중 높은 정신건강의학과·소아청소년과.

### 9.2 핵심 유저 플로우
```mermaid
flowchart TD
    A[회원 가입] --> B[의사 면허 검증]
    B -->|영업일 1일| C[클리닉·프리셋 설정]
    C --> D[웹 차팅 진입 & 마이크 허용]
    D --> E[환자 대화 실시간 STT]
    E --> F[진료 종료 & 자동 SOAP 생성]
    F --> G[차트 복사]
    G --> H[기존 EMR에 붙여넣기]
```

### 9.3 가격 모델 (Pricing)
- STT 방식=배치 확정, **GCP STT 배치 확정** — 종량제 **₩40/분 모델 마진 유지 가능**(GCP ~₩5.5).
- 스케일 후 물량 생기면 self-host Whisper(GCP 서울 GPU, ~₩1~3/분)로 추가 원가 절감 여지.
- 초기 프리미엄(Freemium) 전략 유지(Free 체험 / 종량제 / Pro / Clinic).

### 9.4 템플릿 & 무료 커뮤니티 공유
- 커스텀 템플릿 빌더 + 무료 마켓플레이스(락인·리텐션). 비식별 `style_examples`가 공유 재료.

### 9.5 핵심 지표
- **NSM**: 주간 자동 생성 차트 수. AARRR: 신규 의원 / Time-to-First-Value / W4 잔존 / ARPU / 추천 전환.

### 9.6 경쟁 분석
| 대체재 | 차별화 |
|---|---|
| 일반 전사 앱 (일반 음성 메모 등) | 의료 도메인 파인튜닝, KCD·DUR 자동 연동 |
| 미국산 AI Scribe(Abridge 등) | 한국어·국내 처방문화·로컬 EMR 복붙 최적화, **국내 데이터 거주성** |
| 직접 타자 | 진료당 3분 절약, 번아웃 방지, 라뽀 형성 |

### 9.7 단계별 로드맵
| Phase | 기간 | 목표 | 지표 |
|---|---|---|---|
| **P1. Floating Widget** | M1-M3 | 수동 복붙 MVP 출시 | 베타 의원 10곳, 주 100건 |
| **P2. Browser Extension** | M4-M6 | 웹 EMR 연동 | MAU 500 |
| **P3. B2B API** | M7-M12 | 메이저 EMR 제휴 | ARR ₩5억 |
