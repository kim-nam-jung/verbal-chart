# Verbal Chart (버벌차트)

> 자연어 처리 및 생성형 AI 기술이 적용된 자동화 의료 차트 웹 서비스 (MVP)

## 🎯 Why Verbal Chart?
현재 1~2인 로컬 의원의 원장님들은 진료당 평균 3분 이상을 모니터를 보며 차팅(기록)하는 데 쏟고 있습니다. 이는 의사와 환자의 라뽀(눈맞춤)를 방해하고 극심한 번아웃을 초래합니다. 기존의 단순 '음성 받아쓰기' 앱들은 복잡한 의학 용어나 진료과별 고유 양식을 이해하지 못해 의료 도메인에 부적합합니다. **Verbal Chart**는 이 문제를 해결하기 위해 진료과별 맞춤형 템플릿과 AI 에이전트를 결합하여, 의사의 타이핑 시간을 '0'으로 만들어주는 진정한 의료 코파일럿입니다.

## 📦 Features
- **일괄 AI 차팅**: 진료 종료 후 녹음된 오디오를 일괄 전송(배치 방식)하여 텍스트로 변환 (오디오 파일은 전사 완료 즉시 zero-retention 폐기).
- **자동 SOAP 노트 생성**: 진료가 끝남과 동시에 Vertex AI를 호출하여 의료 규격에 맞는 차트 생성.
- **의학 용어 고스트 타이핑**: 타자 입력 시 AI가 다음 단어를 예측하여 회색 글씨로 제안 (Debounce 최적화 적용).
- **KCD 자동 매핑**: 진단명 추출 후 한국표준질병사인분류 코드를 자동 검색 및 추천.
- **DUR 자동 검증**: 처방 약물의 병용 및 임부 금기 사항을 에이전트가 자동 팩트체크.
- **커뮤니티 프리셋 & 커스텀 템플릿**: 의사가 본인만의 SOAP 템플릿을 무제한으로 직접 생성하며, 다른 의사들과 무료로 공유하는 오픈 생태계.
- **고성능 & 고효율**: React Compiler를 통한 프론트엔드 최적화와 Go 언어의 고루틴을 활용한 대규모 동시성 처리.

## 🚀 Quick Start
로컬 개발 환경 부팅 절차입니다.
```bash
# 1. 사전 요구: Go 1.23+, Node 20+, Docker
# 2. 환경 변수 복사
cp .env.example .env
# 3. DB 부팅 (pgvector 포함)
docker compose up -d postgres
# 4. 백엔드
cd backend && go run ./cmd/server
# 5. 프론트엔드
cd frontend && pnpm install && pnpm dev
```

## 🗂️ Project Structure
```text
├─ frontend/        # React 19 + Vite (UI 및 오디오 캡처)
├─ backend/         # Go + Connect-RPC (HTTP 기반 API 및 AI 에이전트)
├─ proto/           # .proto 정의 (Connect/gRPC 타입 스키마)
├─ infra/           # Terraform (GCP IaC 구성)
└─ docs/            # 추가 문서 보관 (향후)
```

## 🔐 Environment Variables
로컬 및 운영 환경에서 설정해야 할 핵심 환경 변수 목록입니다 (`.env`).
| 변수명 | 설명 | 예시 |
|---|---|---|
| `GCP_PROJECT_ID` | GCP 프로젝트 ID | `verbalchart-prod-123` |
| `VERTEX_LOCATION` | Vertex AI 리전 | `asia-northeast3` |
| `STT_LANGUAGE_CODE` | STT 기본 언어 | `ko-KR` |
| `DATABASE_URL` | PostgreSQL 연결 문자열 | `postgres://user:pass@localhost:5432/vc` |
| `JWT_SIGNING_KEY` | 인증 토큰 서명 키 | `super-secret-key-256` |
| `CORS_ALLOWED_ORIGINS`| 허용할 프론트엔드 도메인 | `https://verbalchart.com` |
| `PORT` | 백엔드 서버 포트 | `8080` |

## 🛣️ Roadmap
Verbal Chart의 단계별 확장 로드맵입니다. 상세 제품 지표는 `architecture.md`를 참고하세요.
- **Phase 1 (M1-M3)**: Floating Widget 방식 배포 (개원의 10곳 베타 테스트, 주 100건 차트 생성 목표)
- **Phase 2 (M4-M6)**: Browser Extension 개발을 통한 웹 EMR 연동 (MAU 500명 달성)
- **Phase 3 (M7-M12)**: 메이저 EMR 벤더와의 B2B API 공식 제휴 (ARR 5억 원 달성)

## 🤝 Contributing & License
Verbal Chart 개발에 참여하시려면 GitHub의 Issue 및 Pull Request를 활용해 주세요. 코드 기여 전 `docs/CONTRIBUTING.md`의 코딩 컨벤션을 반드시 확인해 주시기 바랍니다.

- **License**: TBD (Proprietary / 상용 라이선스 적용 예정)

## 📖 Architecture
상세한 시스템 아키텍처, 통신 구조, 보안 및 비즈니스 로직은 [architecture.md](./architecture.md) 파일을 참고해 주세요.
