# threeat · 바이브코딩 포트폴리오

👉 **https://threeat.github.io/portfolio/**

각 프로젝트를 **왜 → 문제 → 방법 → 프롬프트(원문) → 아웃풋 → 수정 → 결과·배운 점** 순서의 스토리로 보여 주는 페이지입니다.

## 새 프로젝트 추가하기

1. `projects/_template.json`을 복사해서 `projects/15-이름.json` 같은 새 파일을 만듭니다.
2. 칸을 채웁니다.
   - `category`: `앱`, `자동화·봇`, `실습·과제`, `AI 협업` 중 하나. 새 이름을 쓰면 필터가 자동으로 생깁니다.
   - `period`: `2026.12` 또는 `2026.11 – 2026.12` (타임라인에 쓰임)
   - `image`: 사진을 `assets/`에 올리고 `assets/파일.png`로 적습니다. 없으면 `null`.
   - `imageShape`: 휴대폰 화면이면 `phone`, 가로 화면이면 `wide`
   - `prompt`: 처음 AI에게 보낸 말 원문 (없으면 `null`)
   - `iterations`: `{"prompt": "수정 요청 원문", "fix": "바뀐 것"}` 목록
   - `featured`: 대표 프로젝트면 `true`
3. 커밋하면 1~2분 뒤 페이지에 자동으로 나타납니다. (페이지가 GitHub에서 `projects/` 폴더 목록을 직접 읽습니다.)

> `projects/index.json`은 GitHub 목록을 못 읽을 때 쓰는 예비 목록입니다. 새 파일을 추가할 때 여기에도 파일 이름을 한 줄 넣어 두면 더 안전합니다.

## 로컬에서 보기

```bash
python -m http.server 8000
# http://localhost:8000
```
