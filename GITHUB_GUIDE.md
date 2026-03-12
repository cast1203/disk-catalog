# GitHub 업로드 가이드

## 1. GitHub에서 새 저장소 생성

1. https://github.com 접속 및 로그인
2. 우측 상단 "+" → "New repository" 클릭
3. Repository name: `disk-catalog` (또는 원하는 이름)
4. Description: `외장 디스크 파일 카탈로그 Electron 앱`
5. Public 또는 Private 선택
6. **"Initialize this repository with a README" 체크 해제** (이미 README 있음)
7. "Create repository" 클릭

## 2. 로컬에서 Git 초기화 및 푸시

```powershell
# 프로젝트 폴더로 이동
cd C:\Code\DiskCatalog

# Git 초기화
git init

# 모든 파일 추가
git add .

# 첫 커밋
git commit -m "Initial commit: Disk Catalog v1.2.0"

# GitHub 저장소 연결 (YOUR_USERNAME를 본인 GitHub 아이디로 변경)
git remote add origin https://github.com/YOUR_USERNAME/disk-catalog.git

# main 브랜치로 푸시
git branch -M main
git push -u origin main
```

## 3. 이후 업데이트 시

```powershell
# 변경사항 추가
git add .

# 커밋
git commit -m "업데이트 내용 설명"

# 푸시
git push
```

## 주의사항

- `.gitignore`에 의해 다음 파일들은 업로드되지 않습니다:
  - `node_modules/` (용량 큼)
  - `dist/`, `out/` (빌드 결과물)
  - `*.db` (사용자 데이터베이스)
  - `app_config.json` (비밀번호 설정)

- 다른 사람이 클론 후 사용하려면:
  ```powershell
  git clone https://github.com/YOUR_USERNAME/disk-catalog.git
  cd disk-catalog
  npm install
  npm start
  ```
