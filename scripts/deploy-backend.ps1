# 백엔드 배포 스크립트 (Windows PowerShell)
# AWS SAM으로 Lambda + API Gateway + DynamoDB + S3를 배포하고,
# 시드 데이터를 넣은 뒤 프론트용 API 주소를 안내한다.
#
# 사전 조건: AWS CLI 로그인(aws configure), AWS SAM CLI, Node.js.
# 사용법 (team-project 루트에서):
#   ./scripts/deploy-backend.ps1

$ErrorActionPreference = "Stop"
$StackName = "concert-calendar"
$Region = if ($env:AWS_REGION) { $env:AWS_REGION } else { "ap-northeast-2" }

Write-Host "==> 1. Lambda 의존성 설치" -ForegroundColor Cyan
Push-Location backend/src
npm install
Pop-Location

Write-Host "==> 2. SAM 빌드" -ForegroundColor Cyan
Push-Location backend
sam build

Write-Host "==> 3. SAM 배포" -ForegroundColor Cyan
sam deploy `
  --stack-name $StackName `
  --region $Region `
  --resolve-s3 `
  --capabilities CAPABILITY_IAM `
  --no-confirm-changeset `
  --no-fail-on-empty-changeset
Pop-Location

# 출력값 읽기
$apiUrl = aws cloudformation describe-stacks --stack-name $StackName --region $Region `
  --query "Stacks[0].Outputs[?OutputKey=='ApiBaseUrl'].OutputValue" --output text
$table = aws cloudformation describe-stacks --stack-name $StackName --region $Region `
  --query "Stacks[0].Outputs[?OutputKey=='ConcertsTableName'].OutputValue" --output text

Write-Host "==> 4. 시드 데이터 입력 (테이블: $table)" -ForegroundColor Cyan
node backend/seed/seed.mjs $table $Region

Write-Host ""
Write-Host "백엔드 배포 완료!" -ForegroundColor Green
Write-Host "API 주소: $apiUrl" -ForegroundColor Green
Write-Host ""
Write-Host "다음: frontend/.env 파일에 아래 줄을 넣으세요:" -ForegroundColor Yellow
Write-Host "  VITE_API_BASE_URL=$apiUrl" -ForegroundColor Yellow
