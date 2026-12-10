# 지게차 채용공고 알리미

사람인 · 잡코리아 · 고용24에서 **울산 · 지게차 · 교대근무** 공고를 찾아
새로 올라온 것만 알려준다. 급여는 필터하지 않고 표시만 한다.

- 교대근무는 공고 **상세페이지**까지 열어 `교대 / 2교대 / 3조2교대 / 주야교대 / 맞교대` 등을 찾는다.
- 상세가 이미지라 글자를 못 읽는 공고는 "직접 확인 필요"로 따로 묶는다.
- 한 번 확인한 공고는 `seen.json`에 기록되어 다시 알리지 않는다.
- 나라일터(gojobs.go.kr) · 잡알리오(job.alio.go.kr)는 클라우드 환경에서 접속이 차단되어 제외.

## 실행

```bash
python3 job_alert/job_alert.py            # 새 공고 찾기 + seen.json 갱신
python3 job_alert/job_alert.py --dry-run  # 기록 없이 결과만
python3 job_alert/job_alert.py --all      # 이미 알린 공고까지 전부
```

결과는 화면과 `latest_report.md`에 저장된다. 조건은 `config.json`에서 바꾼다.

## 자동 실행

Claude Code 예약 작업이 매일 저녁 18시대(KST)에 실행하고, 새 공고가 있으면 앱 푸시로 알린다.
