---
name: pr
description: 지금 변경한 내용을 GitHub 이슈, 브랜치, 커밋, PR 순서로 올린다.
argument-hint: '[이슈 번호 또는 설명]'
disable-model-invocation: true
---

# PR 올리기

지금 변경한 내용을 이슈와 PR로 올린다. 사용자가 `/pr` 을 입력한 것이 이슈 등록, 커밋, push, PR 생성에 대한 승인이다. 병합은 하지 않는다.

사용자 입력: $ARGUMENTS

입력이 숫자면 그 이슈를 쓰고 새로 만들지 않는다. 글이면 이슈와 PR 설명에 반영한다.

## 1. 확인

- `gh auth status` 가 실패하면 멈추고 `winget install --id GitHub.cli` 와 `gh auth login` 을 안내한다.
- `git fetch` 뒤 `git status` 와 `git diff HEAD` 로 변경 내용을 모두 읽는다. 새 파일도 읽는다.
- 올릴 변경이 없으면 멈추고 알린다.
- 서로 관련 없는 변경이 섞였거나 `.env` 같은 비밀 값이 있으면 멈추고 무엇을 올릴지 묻는다.
- 이미 열린 PR이 있는 브랜치면 새로 만들지 않는다. 3단계의 검사를 하고 커밋과 push만 한다.

## 2. 브랜치

- 이름은 `{종류}/{영어-요약}` 이다. 예: `feat/due-date-always-open`, `fix/modal-scroll`
- 커밋하지 않은 변경만 있으면 `git switch --no-track -c {브랜치} origin/main` 으로 최신 main 에서 만든다.
- main 에 push하지 않은 커밋이 있으면 그 커밋도 PR에 들어가야 하므로 `git switch -c {브랜치}` 로 만든다.
- 브랜치를 옮길 수 없다고 나오면 변경을 버리거나 덮어쓰지 말고 사용자에게 알린다.

## 3. 검사

저장소 맨 위에서 `pnpm format:check`, `pnpm lint`, `pnpm test:run`, `pnpm build` 를 실행한다. 실패하면 push하지 않고 원인을 알린다.

## 4. 이슈

`.github/ISSUE_TEMPLATE/` 에서 `bug.md` 나 `feature.md` 를 골라 형식대로 채운다. 안내 문구(`>` 줄)는 지운다.

- 제목: `[FEAT] ...` 또는 `[BUG] ...`
- 라벨은 템플릿에 적힌 값 대신 저장소에 있는 이름을 쓴다. `gh label list` 로 확인한다. 예: `✨Feature`, `🐛 bug`
- 구현 방법보다 무엇이 문제이고 왜 바꾸는지를 쓴다.

본문은 임시 파일에 쓰고 `gh issue create --title ... --label ... --body-file {파일}` 로 만든다. 임시 파일은 저장소 밖에 둔다.

## 5. 커밋과 push

- 이번 작업의 파일만 이름을 적어 `git add` 한다. `git add -A` 는 쓰지 않는다.
- 제목은 `{종류}: {한국어 설명}` 이다. 종류는 `feat`, `fix`, `style`, `refactor`, `perf`, `docs`, `test`, `chore`, `build` 중에서 고른다.
- 본문에는 바꾼 이유를 한두 줄로 쓴다.
- `git push -u origin {브랜치}` 로 올린다. 강제 push는 하지 않는다.

## 6. PR

`.github/pull_request_template.md` 를 채워 `gh pr create --base main --title ... --label ... --body-file {파일}` 로 만든다.

- 제목은 커밋 제목과 같은 형식으로 쓴다. 라벨은 이슈와 같게 한다.
- 관련 이슈에 `closes #{이슈 번호}` 를 쓴다.
- '확인한 것'과 체크리스트에는 실제로 확인한 것만 적고 체크한다. 확인하지 못한 것은 '추가 사항'에 쓴다.
- 화면이 바뀌었는데 스크린샷이 없으면 사용자에게 추가해 달라고 알린다.

## 7. 마무리

이슈와 PR 링크, 검사 결과, 확인하지 못한 것을 짧게 알린다.
