# 콘캘 · 콘서트 캘린더 (AWS only)

국내 콘서트·행사 일정을 캘린더로 한눈에 보고, 날짜/콘서트를 눌러 상세 정보를 확인하는 웹 서비스입니다.
**호스팅 · 백엔드 · 데이터베이스 · 파일 저장을 전부 AWS로만** 구현합니다. (Netlify / Vercel / Supabase 미사용)

## 이번 Sprint에서 되는 것

- 사용자가 사이트에 들어와 **스크롤**하며 둘러보기
- **캘린더 조작**: 이전/다음 달 이동, "오늘"로 이동, 날짜 클릭
- 날짜를 누르면 그 날의 콘서트만 필터 + 목록으로 자동 스크롤
- **콘서트 클릭 → 상세 모달**(아티스트, 장소, 시간, 가격, 설명, 예매 링크)

## 아키텍처 (전부 AWS)

```
[사용자 브라우저]
      │
      ▼
CloudFront ──→ S3 (프론트 정적 파일: React 빌드 결과)   ← 호스팅
      │
      ▼ (fetch)
API Gateway ──→ Lambda ──→ DynamoDB (콘서트 데이터)       ← 백엔드 + DB
                   │
                   └──→ S3 (포스터 등 업로드 파일)          ← 파일 저장
```

| 역할 | AWS 서비스 |
|------|-----------|
| 프론트 호스팅 | S3 + CloudFront |
| 백엔드 API | API Gateway + Lambda (Node.js 20) |
| 데이터베이스 | DynamoDB |
| 파일 저장 | S3 |
| 인프라 정의(IaC) | AWS SAM + CloudFormation |

## 폴더 구조

```
team-project/
├── frontend/              # React + Vite (S3+CloudFront로 배포)
│   ├── src/
│   │   ├── App.jsx            # 메인: 캘린더 + 목록 + 모달 연결
│   │   ├── api.js             # API 호출 (미배포 시 샘플 데이터 fallback)
│   │   ├── sampleData.js      # 데모용 샘플 콘서트
│   │   ├── components/        # Calendar / ConcertCard / ConcertModal
│   │   └── styles.css
│   ├── infra/hosting.yaml     # S3 + CloudFront IaC
│   └── .env.example
├── backend/               # AWS SAM (Lambda + API Gateway + DynamoDB + S3)
│   ├── template.yaml          # IaC: 모든 백엔드 리소스 정의
│   ├── src/handlers/          # listByMonth / getById / create
│   └── seed/                  # 샘플 데이터 + 시드 스크립트
└── scripts/               # 배포 스크립트 (PowerShell)
```

---

## 1. 지금 바로 로컬에서 보기 (AWS 없이)

AWS 계정/CLI 없이도 샘플 데이터로 화면을 확인할 수 있습니다.

> ⚠️ Windows PowerShell에서 `npm` 이 "스크립트를 실행할 수 없습니다" 오류를 내면,
> 현재 세션에서만 실행 정책을 풀어 주세요:
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```
> 또는 `npm` 대신 `npm.cmd` 를 사용하세요.

```powershell
cd frontend
npm install        # 또는 npm.cmd install
npm run dev        # http://localhost:5173
```

API 주소(`VITE_API_BASE_URL`)가 없으므로 자동으로 **데모 모드**(샘플 데이터)로 뜹니다.

---

## 2. AWS에 배포하기

> **로컬에 아무것도 설치하기 싫다면** → `배포가이드-설치없이.md` 를 따르세요.
> AWS CloudShell(브라우저 터미널) + Amplify Hosting 으로 설치 0개로 배포합니다.
> 아래는 내 PC에 CLI/SAM을 설치해서 배포하는 방법입니다.

### 사전 준비 (한 번만)
1. AWS 계정 + IAM 사용자 (프로그래밍 방식 액세스)
2. [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) 설치 후 `aws configure`
3. [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) 설치
4. 리전 선택 (기본값은 서울 `ap-northeast-2`; 바꾸려면 `$env:AWS_REGION="..."`)

### 2-1. 백엔드 배포 (API + DB + 파일저장)
```powershell
# team-project 루트에서
./scripts/deploy-backend.ps1
```
끝나면 출력되는 `VITE_API_BASE_URL=...` 줄을 복사해
`frontend/.env` 파일에 붙여넣으세요 (`.env.example` 참고).

### 2-2. 프론트엔드 배포 (호스팅)
```powershell
./scripts/deploy-frontend.ps1
```
끝나면 출력되는 **사이트 주소(CloudFront URL)** 로 접속하면 됩니다.

---

## API 요약

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/concerts?month=YYYY-MM` | 특정 월의 콘서트 목록 |
| GET | `/concerts/{id}` | 콘서트 상세 |
| POST | `/concerts` | 콘서트 생성 (시드/관리용) |

콘서트 생성 예시:
```json
{
  "title": "공연 제목",
  "artist": "아티스트",
  "date": "2026-12-25",
  "venue": "공연장",
  "city": "서울",
  "time": "19:00",
  "price": "전석 99,000원",
  "ticketUrl": "https://...",
  "description": "설명"
}
```

---

## 비용 참고
서울 리전 기준, 트래픽이 적은 팀/학습 프로젝트는 대부분 **프리티어 + 소액**으로 운영됩니다
(DynamoDB 온디맨드, Lambda/API Gateway 호출량 과금, S3/CloudFront 저장·전송량 과금).
사용하지 않을 때는 CloudFormation 스택을 삭제하면 과금이 멈춥니다:
```powershell
aws cloudformation delete-stack --stack-name concert-calendar
aws cloudformation delete-stack --stack-name concert-calendar-hosting
```
