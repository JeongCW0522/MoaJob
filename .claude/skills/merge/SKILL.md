---
name: merge
description: PR의 CI가 통과하면 병합하고, 로컬 main 최신화와 브랜치 삭제까지 마친다.
argument-hint: '[PR 번호]'
disable-model-invocation: true
---

# PR 병합하고 정리하기

사용자가 `/merge` 를 입력한 것이 그 PR 하나의 병합과 그 브랜치의 로컬·원격 삭제에 대한 승인이다.

사용자 입력: $ARGUMENTS

입력이 숫자면 그 PR을, 없으면 현재 브랜치의 PR을 다룬다.

## 1. 확인

- `git fetch origin` 뒤 `git status` 와 `gh pr view {번호} --json number,state,isDraft,mergeable,baseRefName,headRefName,headRefOid` 를 읽는다. 이후 단계에서는 여기서 읽은 PR 번호, 브랜치(`headRefName`), 커밋(`headRefOid`)을 쓴다.
- 다음이면 멈추고 알린다.
  - PR이 없거나, 병합 없이 닫혔거나, draft 이거나, base 가 main 이 아니다.
  - main 과 충돌한다.
  - 커밋하지 않은 변경이 있다.
  - 로컬에 그 브랜치가 있는데 `headRefOid` 와 커밋이 다르다. push하지 않은 커밋이 있을 수 있다.
- 이미 병합된 PR이면 4단계로 간다.

## 2. CI 기다리기

`gh pr checks {번호} --watch` 를 백그라운드로 실행하고 끝날 때까지 기다린다. 실패하거나 검사가 하나도 없으면 병합하지 않고 원인을 알린다. 요청 없이 고치지 않는다.

## 3. 병합

`gh pr merge {번호} --merge --match-head-commit {headRefOid}` 로 병합한다. `--admin` 은 쓰지 않는다. `gh pr view` 로 `MERGED` 인지 확인한 뒤에만 다음으로 간다.

## 4. 정리

1. `git switch main`
2. `git pull --ff-only origin main`
3. `git branch -d {브랜치}`
4. `git push origin --delete {브랜치}`
5. `git fetch --prune origin`

- 이미 지워진 브랜치는 넘어간다.
- 실패하면 `-D`, `reset --hard`, 강제 push로 넘기지 말고 멈춰서 알린다.
- main 과 다른 브랜치는 지우지 않는다.

## 5. 마무리

PR 링크와 병합 커밋, 현재 브랜치, 지운 브랜치, 관련 이슈가 닫혔는지를 짧게 알린다.
