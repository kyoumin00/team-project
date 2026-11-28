# 프론트엔드 배포 스크립트 (Windows PowerShell)
# 1) S3+CloudFront 스택 배포 -> 2) 빌드 -> 3) S3 업로드 -> 4) 캐시 무효화
#
# 사전 조건: AWS CLI 로그인(aws configure), Node.js, 프론트 의존성 설치.
# 사용법 (team-project 루트에서):
#   ./scripts/deploy-frontend.ps1

$ErrorActionPreference = "Stop"
$StackName = "concert-calendar-hosting"
$Region = if ($env:AWS_REGION) { $env:AWS_REGION } else { "ap-northeast-2" }

Write-Host "==> 1. 호스팅 스택 배포 ($StackName)" -ForegroundColor Cyan
aws cloudformation deploy `
  --stack-name $StackName `
  --template-file frontend/infra/hosting.yaml `
  --region $Region

# 스택 출력값 읽기
$bucket = aws cloudformation describe-stacks --stack-name $StackName --region $Region `
  --query "Stacks[0].Outputs[?OutputKey=='SiteBucketName'].OutputValue" --output text
$distId = aws cloudformation describe-stacks --stack-name $StackName --region $Region `
  --query "Stacks[0].Outputs[?OutputKey=='DistributionId'].OutputValue" --output text
$siteUrl = aws cloudformation describe-stacks --stack-name $StackName --region $Region `
  --query "Stacks[0].Outputs[?OutputKey=='SiteUrl'].OutputValue" --output text

Write-Host "    버킷: $bucket" -ForegroundColor DarkGray
Write-Host "    배포ID: $distId" -ForegroundColor DarkGray

Write-Host "==> 2. 프론트 빌드" -ForegroundColor Cyan
Push-Location frontend
npm run build
Pop-Location

Write-Host "==> 3. S3 업로드 (sync)" -ForegroundColor Cyan
aws s3 sync frontend/dist "s3://$bucket" --delete --region $Region

Write-Host "==> 4. CloudFront 캐시 무효화" -ForegroundColor Cyan
aws cloudfront create-invalidation --distribution-id $distId --paths "/*" | Out-Null

Write-Host ""
Write-Host "배포 완료! 사이트 주소: $siteUrl" -ForegroundColor Green
