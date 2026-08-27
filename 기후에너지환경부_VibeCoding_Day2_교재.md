# 기후에너지환경부 · Vibe Coding 3일 과정

## Day 2 교재 — 백엔드: 데이터를 다루고, 부르고, 저장한다

*설명 + Hands-on Lab 교재*

Python 기본 · API · MCP · Database

> 본 교재의 모든 코드는 2026년 8월 기준 Python 3.12 / numpy 2.x / pandas 환경에서 실행을 전제로 작성되었으며, 실습 데이터는 기후·환경·에너지 업무 맥락으로 구성했다. API·모델·요금은 수시로 바뀌므로, 실제 사용 전 각 공식 문서에서 최신 정보를 확인한다.

---

## 여는 글 — Day 1은 '화면', Day 2는 '엔진'

Day 1에서는 브라우저 하나로 화면(프론트엔드)을 만들었다. 데이터는 코드 안에 직접 넣어(하드코딩) 시각화에 집중했다. 그러나 실제 업무는 **살아 있는 데이터**를 다룬다. 매일 갱신되는 미세먼지 측정값, 수만 건의 재생에너지 발전 실적, 국가통계포털의 공식 통계 — 이런 데이터는 화면에 박아 넣을 수 없다. 어딘가에서 **불러오고(API), 저장하고(Database), 가공해야(Python)** 한다. 이것이 백엔드다.

Day 2의 목표는 여러분을 백엔드 엔지니어로 만드는 것이 아니다. **"데이터를 파이썬으로 가공하고, API로 불러오고, MCP로 AI에 연결하고, 데이터베이스에 저장하는" 흐름을 바이브 코딩으로 다룰 수 있게** 되는 것이다. 여전히 핵심 역량은 "정확히 지시하고, 나온 결과를 검토·수정하는" 능력이다.

**준비물.** VSCode + Claude Code(또는 채팅형 LLM), 인터넷, Python 3.10 이상. API 실습을 위해 Anthropic·Google·공공데이터포털 계정(무료 발급). Day 2는 Day 1과 달리 실제 설치·계정 발급이 포함된다.

### Day 2 한눈에 보기

| 장 | 주제 | 한 줄 요약 |
|---|---|---|
| 1장 | Python 기본 | pip·라이브러리 개념, numpy·pandas로 데이터 가공 |
| 2장 | API | 데이터·AI를 코드로 불러오기 (Anthropic·Gemini·공공데이터) |
| 3장 | MCP | AI를 외부 시스템에 표준 방식으로 연결 (KOSIS 등) |
| 4장 | Database | 데이터를 저장·질의 (SQLite·Supabase·Text2SQL) |

**참고 교재 연결.** 이 교재의 numpy·pandas·Text2SQL 부분은 심화 교재(「NumPy 완전 정복」, 「pandas 실무 핵심」, 「MariaDB로 배우는 Text-to-SQL」)의 핵심만 추려 기후 데이터로 재구성한 것이다. 더 깊이 있는 학습은 각 심화 교재를 참조한다.

---

## 1장 — Python 기본

### 1.0 왜 파이썬인가

프론트엔드가 JavaScript의 세계였다면, 백엔드·데이터 분석·AI의 공용어는 **파이썬**이다. 이유는 세 가지다. 문법이 사람 말에 가까워 읽기 쉽고, 데이터·AI 라이브러리 생태계가 압도적이며, LLM이 가장 잘 생성하는 언어 중 하나다. 바이브 코딩과 특히 잘 맞는다.

### 1.1 VSCode + Claude Code로 파이썬 실행하기

파이썬 코드를 실행하는 가장 간단한 방법 두 가지.

- **VSCode에서 직접** — `.py` 파일을 만들고 우측 상단 ▶(실행) 버튼을 누른다. 결과는 하단 터미널에 출력된다.
- **Claude Code에게 위임** — "이 폴더에 대기질 CSV를 읽어 월평균을 계산하는 파이썬 스크립트를 만들고 실행해줘"라고 지시하면, Claude Code가 파일 생성·실행·결과 확인까지 수행한다.

> **실무 팁.** 처음에는 VSCode에서 코드를 눈으로 보며 실행해 감을 잡고, 익숙해지면 Claude Code에 위임하는 순서를 권한다. "실행 결과를 눈으로 확인하는 습관"이 검토하는 눈을 길러 준다.

### 1.2 pip와 라이브러리 — '남이 만든 기능'을 빌려 쓴다

**라이브러리(library)**는 "특정 기능을 미리 만들어 묶어 둔 코드 꾸러미"다. Day 1의 CDN(`<script src>`)이 브라우저에서 남의 코드를 빌려 쓰는 방법이었다면, 파이썬에서 같은 역할을 하는 것이 **pip**다.

```bash
pip install numpy pandas requests
```

- `pip`는 파이썬 패키지 설치 도구다. **PyPI**(pypi.org)라는 거대한 저장소에서 라이브러리를 내려받아 설치한다.
- 설치한 라이브러리는 코드 맨 위에서 `import`로 불러온다. 관례적으로 별칭(alias)을 붙인다.

```python
import numpy as np       # 수치 연산 (별칭 np)
import pandas as pd      # 표 데이터 (별칭 pd)
import requests          # API 호출
```

| 개념 | Day 1(프론트엔드) | Day 2(파이썬) |
|---|---|---|
| 남의 기능 빌려오기 | CDN `<script src>` | `pip install` + `import` |
| 저장소 | jsDelivr·unpkg·cdnjs | PyPI (pypi.org) |
| 한 번 불러오면 | 해당 페이지에서 사용 | 해당 파이썬 파일에서 사용 |

> **참고.** 프로젝트마다 라이브러리 버전을 분리하려면 '가상환경(venv)'을 쓴다. 입문 단계에서는 Claude Code에게 "가상환경을 만들고 필요한 라이브러리를 설치해줘"라고 맡겨도 된다.

> **🧪 Lab 1-1. 첫 설치와 확인**
> 문제: numpy를 설치하고, 버전을 출력한다.
> ```bash
> pip install numpy
> ```
> ```python
> import numpy as np
> print(np.__version__)   # 예: 2.1.3
> ```
> 해설: `라이브러리명.__version__`으로 설치된 버전을 확인할 수 있다. 에러 없이 버전이 출력되면 설치·import가 정상이다.

### 1.3 numpy — 숫자를 빠르게 다루는 기초

numpy는 파이썬 수치 연산의 토대다. pandas의 내부도, 딥러닝 텐서 연산도 numpy 사고방식 위에서 동작한다. 핵심은 **ndarray(N차원 배열)**: 모든 원소가 같은 자료형이고 메모리에 연속 저장되어 반복문 없이 한 번에 연산한다.

```python
import numpy as np

# 측정소 5곳의 어제 PM2.5 (㎍/㎥)
pm25 = np.array([38, 45, 31, 27, 34])

pm25.shape      # (5,)      → 원소 5개짜리 1차원 배열
pm25.mean()     # 35.0      → 평균 (반복문 없이 한 번에)
pm25.max()      # 45        → 최댓값
pm25[pm25 > 35] # [38, 45]  → 불리언 마스킹: 35 초과만 필터
```

**벡터 연산.** 배열 전체에 사칙연산을 한 번에 적용한다. 반복문(for)을 대체하는 numpy의 핵심 사고방식이다.

```python
# ㎍/㎥ 값에 보정계수 1.1을 한 번에 곱한다
corrected = pm25 * 1.1     # [41.8 49.5 34.1 29.7 37.4]
```

**축(axis) 집계.** 2차원 배열에서 행/열 방향으로 집계한다. 가장 헷갈리기 쉬우니 그림처럼 외운다: `axis=0`은 열 방향(위→아래로 합쳐 열별 결과), `axis=1`은 행 방향(좌→우로 합쳐 행별 결과).

```python
# 측정소 3곳 × 항목 2개 (PM10, PM2.5)
data = np.array([[62, 38],
                 [70, 45],
                 [55, 31]])
data.mean(axis=0)   # [62.33 38.0]  → 항목별(열별) 평균
data.mean(axis=1)   # [50. 57.5 43.] → 측정소별(행별) 평균
```

> **실무 팁.** numpy 에러의 대부분은 `shape` 불일치에서 온다. 연산이 실패하면 가장 먼저 관련 배열의 `.shape`를 출력해 형태를 맞춘다.

> **🧪 Lab 1-2. 대기질 배열 다루기**
> 문제: 측정소 6곳의 PM2.5가 `[38, 52, 31, 47, 29, 60]`일 때, ① 평균, ② '나쁨' 기준(35 초과)인 측정소 개수를 구한다.
> ```python
> pm = np.array([38, 52, 31, 47, 29, 60])
> print(pm.mean())              # 42.83...
> print((pm > 35).sum())        # 4
> ```
> 해설: 불리언 배열(`pm > 35` → `[True True False True False True]`)에 `.sum()`을 쓰면 True의 개수(=조건을 만족하는 원소 수)가 나온다. 필터링·카운팅의 기본 관용구다.

*(numpy의 브로드캐스팅·view/copy·선형대수·랜덤 등 8가지 핵심 기술은 심화 교재 「NumPy 완전 정복」 참조)*

### 1.4 pandas — 표 데이터를 다루는 도구

pandas는 표(table) 형태 데이터를 다룬다. 핵심 자료구조는 **DataFrame**(2차원 표)과 **Series**(1차원 열)이며, numpy에서 익힌 불리언 마스킹·축 개념이 그대로 이어진다. 실무 데이터 분석은 거의 항상 **파일을 읽는 것**에서 시작한다.

```python
import pandas as pd

# 대기질 측정 CSV 읽기 (한글 깨짐 방지 + 날짜 자동 인식)
df = pd.read_csv('실습_대기질측정_2024.csv',
                 encoding='utf-8', parse_dates=['date'])

df.shape          # (18300, 6)  → 행·열 수
df.columns        # station_id, date, pm10, pm25, o3, no2
df.head()         # 앞 5행 미리보기
```

**선택·필터링.** 조건에 맞는 행만 고른다(numpy 불리언 마스킹의 확장).

```python
# PM2.5가 '나쁨'(36 이상)인 행만
bad = df[df['pm25'] >= 36]
```

**결측치 처리.** 실무 데이터는 반드시 비어 있다(측정 장비 오류 등).

```python
df['pm25'].isna().sum()          # 결측 개수 확인
df['pm25'] = df['pm25'].fillna(df['pm25'].mean())  # 평균으로 채움
```

**groupby — 가장 많이 쓰는 집계.** 카테고리별로 묶어 요약한다(SQL의 GROUP BY와 같은 개념).

```python
# 측정소별 평균 PM2.5
df.groupby('station_id')['pm25'].mean()

# 월별 평균 (날짜에서 월을 뽑아 집계)
df['month'] = df['date'].dt.month
df.groupby('month')['pm25'].mean()
```

> **핵심.** numpy 배열은 '위치'로 접근하지만, pandas는 '라벨(컬럼명·index)'로 접근한다. 이 라벨 덕분에 서로 다른 표를 안전하게 합치고(merge), 카테고리별로 집계(groupby)할 수 있다.

> **🧪 Lab 1-3. 측정소별 월평균 미세먼지**
> 문제: 대기질 CSV에서 '측정소별·월별 평균 PM2.5'를 구한다.
> ```python
> df = pd.read_csv('실습_대기질측정_2024.csv', parse_dates=['date'])
> df['month'] = df['date'].dt.month
> result = df.groupby(['station_id', 'month'])['pm25'].mean().reset_index()
> print(result.head())
> ```
> 해설: `groupby`에 리스트를 넣으면 여러 기준으로 동시에 묶인다. `reset_index()`는 그룹 결과를 다시 평평한 표(DataFrame)로 되돌려, 이후 시각화·저장에 쓰기 좋게 만든다. 이 결과를 Day 1의 히트맵으로 그리면 '측정소×월 미세먼지 지도'가 된다.

*(입출력 옵션·merge·apply·pivot 등 9가지 기능은 심화 교재 「pandas 실무 핵심」 참조)*

### 1.5 바이브 코딩으로 numpy·pandas 다루기

문법을 다 외울 필요는 없다. "무엇을 원하는지" 정확히 지시하는 연습이 핵심이다.

```
[첨부] 실습_대기질측정_2024.csv
이 파일을 pandas로 읽어서 다음을 수행하는 파이썬 스크립트를 만들어줘.
1. date를 날짜형으로 변환하고 month 컬럼을 추가한다
2. 측정소(station_id)별·월별 평균 pm25를 계산한다
3. 결과를 '측정소월별_pm25.csv'로 저장한다
4. 각 단계마다 결과를 print로 확인할 수 있게 한다
```

> **주의.** LLM이 준 코드도 반드시 실행해 결과를 확인한다. 특히 결측치 처리·평균 계산은 방식(제외 vs 0으로 채움)에 따라 숫자가 달라진다. "왜 이 값이 나왔는가"를 설명할 수 있어야 한다.

> **1장 요약.** pip로 라이브러리를 설치하고 import로 불러온다. numpy는 숫자를 반복문 없이 한 번에, pandas는 표를 라벨 기반으로 다룬다. groupby는 카테고리별 집계의 핵심이며, 이 결과가 곧 Day 1 시각화의 입력이 된다.

---

## 2장 — API

### 2.1 API란 무엇이고, 바이브 코딩에 왜 필요한가

**API(Application Programming Interface)**는 "프로그램이 다른 프로그램에게 정해진 형식으로 데이터·기능을 요청하는 창구"다. Day 1에서 식당 비유로 API를 "홀과 주방을 잇는 창구"라 했다. 이제 그 창구에 실제로 주문을 넣어 본다.

바이브 코딩에서 API가 필요한 이유는 두 가지다.

- **최신·실시간 데이터를 가져온다.** LLM의 지식에는 시점 한계가 있고, 코드에 박아 넣은 데이터는 곧 낡는다. 오늘의 미세먼지, 이번 달 발전 실적은 API로만 얻는다.
- **AI의 능력을 코드에 이식한다.** "이 문서를 요약해줘" 같은 지능을, 채팅창이 아니라 **내 프로그램 안에서** 자동으로 호출한다. Anthropic·Gemini API가 그 통로다.

API는 크게 두 종류로 나뉜다. 이 구분을 의식하면 이후가 쉽다.

| 종류 | 무엇을 주는가 | 예시 |
|---|---|---|
| **데이터 API** | 데이터(숫자·표·JSON) | 공공데이터포털, 에어코리아, 기상청 |
| **LLM API** | AI의 지능(요약·분류·생성) | Anthropic(Claude), Google(Gemini) |

### 2.2 API 키와 환경변수 — 열쇠는 코드에 박지 않는다

대부분의 API는 **API 키**(누가 요청하는지 식별하는 비밀 열쇠)를 요구한다. 키는 코드에 직접 쓰지 말고 **환경변수**로 다룬다.

```python
import os
api_key = os.environ["ANTHROPIC_API_KEY"]   # 코드에 키를 노출하지 않음
```

> **주의(보안).** API 키를 코드에 그대로 적어 GitHub 등에 올리면 유출·과금 사고로 이어진다. ① 환경변수 사용, ② `.env` 파일은 `.gitignore`에 추가, ③ 실습용 키는 사용 후 폐기. 이 원칙은 오늘 모든 API 실습에 공통 적용된다.

### 2.3 Anthropic API — Claude를 코드에서 부르기

Claude를 내 프로그램에서 호출한다. 키는 console.anthropic.com에서 발급한다(유료·사용량 과금, 소액 크레딧으로 실습 가능).

```bash
pip install anthropic
```

```python
from anthropic import Anthropic

client = Anthropic()   # 환경변수 ANTHROPIC_API_KEY 자동 사용

msg = client.messages.create(
    model="claude-haiku-4-5-20251001",   # 빠르고 저렴한 실습용 모델
    max_tokens=300,
    messages=[
        {"role": "user", "content": "다음 민원을 한 문장으로 요약해줘: "
         "요즘 우리 동네 미세먼지가 너무 심해서 아이가 기침을 계속 합니다..."}
    ],
)
print(msg.content[0].text)
```

- `model` — 사용할 Claude 모델. 이름은 수시로 갱신되므로 docs.claude.com에서 최신 모델을 확인한다.
- `max_tokens` — 응답 최대 길이. **매 요청에 반드시 지정**해야 한다(Anthropic API의 특징).
- 응답은 `msg.content[0].text`에 담긴다.

> **🧪 Lab 2-1. 민원 자동 3줄 요약**
> 문제: 긴 기후·환경 민원 텍스트를 받아 3줄로 요약하는 함수를 만든다.
> ```python
> def summarize(text):
>     msg = client.messages.create(
>         model="claude-haiku-4-5-20251001", max_tokens=300,
>         messages=[{"role": "user",
>                    "content": f"다음을 핵심 3줄로 요약해줘:\n{text}"}])
>     return msg.content[0].text
>
> print(summarize(open('민원.txt', encoding='utf-8').read()))
> ```
> 해설: f-string으로 프롬프트에 텍스트를 끼워 넣는다. 이 함수를 반복문에 넣으면 민원 수백 건을 자동 요약할 수 있다 — Day 1 콘솔의 'LLM 연동'을 파이썬으로 확장한 것이다.

### 2.4 Gemini API — Google의 모델 연결

Google의 Gemini도 같은 방식으로 부른다. 키는 **Google AI Studio**(aistudio.google.com/app/apikey)에서 무료로 발급하며, 무료 티어가 있어 실습에 적합하다(모델별 분당·일일 요청 한도 존재).

```bash
pip install google-genai
```

```python
from google import genai

client = genai.Client()   # 환경변수 GEMINI_API_KEY 자동 사용

res = client.models.generate_content(
    model="gemini-2.5-flash",   # 무료 티어에서 쓰기 좋은 모델
    contents="재생에너지 확대의 장점을 공무원이 이해하기 쉽게 3줄로 설명해줘"
)
print(res.text)
```

> **참고.** Anthropic과 Gemini는 SDK·함수 이름만 다를 뿐 사고방식은 같다 — 키 준비 → 모델 지정 → 메시지 전달 → 결과 텍스트 추출. 하나를 익히면 나머지도 금방 익힌다. 모델명(예: gemini-2.5-flash, 이후 세대)은 ai.google.dev에서 확인한다.

### 2.5 공공데이터포털 API — 실제 데이터 불러오기

이제 **데이터 API**다. 공공데이터포털(data.go.kr)은 대기질·기상·에너지 등 수많은 공공데이터를 API로 제공한다. 대기질은 한국환경공단 **에어코리아** API가 대표적이다.

절차: ① data.go.kr 회원가입 → ② 원하는 API(예: '대기오염정보') 활용신청 → ③ 발급된 **serviceKey**(인증키) 확보 → ④ 코드에서 요청.

```python
import requests

url = "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getMsrstnAcctoRltmMesureDnsty"
params = {
    "serviceKey": os.environ["DATA_GO_KR_KEY"],  # 발급받은 인증키
    "returnType": "json",
    "stationName": "종로구",   # 측정소명
    "dataTerm": "DAILY",
    "ver": "1.0",
}
res = requests.get(url, params=params)
data = res.json()
# 응답 구조는 API마다 다르므로 먼저 전체를 출력해 구조를 확인한다
print(data)
```

- `requests.get(url, params=...)`으로 요청하고 `.json()`으로 파이썬 딕셔너리로 변환한다.
- **정확한 엔드포인트·파라미터·응답 구조는 API마다 다르다.** 포털의 해당 API '상세 문서'에서 확인하는 것이 원칙이다. 위 예시는 대표적인 형태를 보여 줄 뿐이다.

> **실무 팁.** 낯선 API는 "응답 전체를 print로 찍어 구조부터 파악"하는 것이 정석이다. 구조를 알아야 원하는 값(예: PM2.5)의 경로를 찾을 수 있다. 구조 파악조차 LLM에 맡길 수 있다 — 응답 JSON을 붙여넣고 "여기서 pm25 값만 뽑는 코드를 줘"라고 요청한다.

> **🧪 Lab 2-2. 측정소 실시간 미세먼지 → pandas**
> 문제: 에어코리아 API로 특정 측정소의 최근 대기질을 받아, pandas DataFrame으로 정리한다.
> ```
> [LLM 프롬프트]
> 아래 requests 응답(JSON)을 붙여넣을게. 여기서 측정일시(dataTime),
> pm10, pm25만 뽑아 pandas DataFrame으로 만드는 코드를 줘.
> 결측이나 '-' 값은 NaN으로 처리해줘.
> [응답 JSON 붙여넣기]
> ```
> 해설: 데이터 API(원천) → pandas(가공) → Day 1 시각화(표현)로 이어지는 것이 백엔드→프론트엔드 전체 흐름이다. 오늘 이 파이프라인의 앞단을 완성한다.

> **2장 요약.** API는 정해진 형식으로 데이터·지능을 요청하는 창구다. LLM API(Anthropic·Gemini)는 키 준비→모델 지정→메시지→결과의 공통 패턴을 따르고, 데이터 API(공공데이터포털)는 requests로 호출해 JSON을 파싱한다. 키는 환경변수로 안전하게 다룬다.

---

## 3장 — MCP (Model Context Protocol)

### 3.1 MCP란 무엇인가 — 'AI를 위한 USB-C'

2장에서 API를 하나씩 연결하며 느꼈을 것이다 — API마다 엔드포인트·인증·응답 구조가 제각각이라 매번 새로 배워야 한다. AI 도구(Claude·Gemini·ChatGPT)마다, 연결 대상(Notion·GitHub·데이터베이스)마다 따로 코드를 짜야 하는 이 문제를 **N×M 문제**라 한다.

**MCP(Model Context Protocol)**는 이 문제를 푸는 개방형 표준이다. 2024년 11월 Anthropic이 공개했고(2025년 12월부터 Linux Foundation이 관리), AI 애플리케이션이 외부 시스템과 통신하는 방식을 하나로 통일한다.

> **핵심 비유.** MCP는 **LLM을 위한 USB-C**다. 예전에는 기기마다 케이블이 달랐지만(Lightning·micro-USB…), USB-C가 표준이 되자 하나로 통했다. MCP도 마찬가지 — "AI ↔ 외부 도구"를 잇는 표준 규격이다.

**구조.** MCP는 세 참여자로 이루어진다.

| 참여자 | 역할 | 예 |
|---|---|---|
| Host(호스트) | 사용자가 쓰는 AI 앱 | Claude Desktop, Cursor, VSCode |
| Client(클라이언트) | 호스트 안에서 서버와 통신 | (호스트에 내장) |
| Server(서버) | 실제 도구·데이터를 노출 | KOSIS·Notion·파일시스템 서버 |

연결 방식(전송)은 두 가지다. **로컬(stdio)** — 내 컴퓨터에서 도는 서버. **원격(SSE·HTTP)** — 인터넷 너머의 서버(URL로 연결).

### 3.2 MCP vs 커넥터 — 프로토콜과 제품의 관계

수강생이 가장 헷갈리는 지점이다. 한 문장으로: **MCP는 '표준(규격)'이고, 커넥터는 그 표준을 Claude 안에서 클릭 한 번으로 쓰게 만든 '제품 포장'이다.**

| 구분 | MCP | 커넥터(Connector) |
|---|---|---|
| 정체 | 개방형 통신 표준(프로토콜) | Claude가 제공하는 사용자용 MCP 서버 묶음 |
| 수준 | 배관·규격(기술) | 콘센트(제품 UI) |
| 설정 | 설정 파일·명령어로 서버 등록 | Claude 사이드바 'Customize'에서 검색·연결 |
| 인증 | 직접 구성 | 클릭으로 권한 승인·해지 |
| 관계 | 모든 커넥터는 내부적으로 MCP | 모든 MCP가 공식 커넥터인 것은 아님 |

> **정리.** "MCP를 쓴다"와 "커넥터를 연결한다"는 대개 같은 일을 다른 층위에서 부르는 말이다. Claude.ai에서 클릭으로 붙이면 '커넥터', 설정 파일에 직접 등록하면 'MCP 서버'라고 이해하면 충분하다.

### 3.3 Claude에서 MCP/커넥터 설치·활용

세 가지 경로가 있다. 상황에 맞게 고른다.

**경로 A — Claude.ai 커넥터(원격 URL, 가장 쉬움)**
사이드바 **Customize(커스터마이즈)** → 커넥터 검색 또는 "커넥터 추가"에 서버 URL 입력 → 권한 승인. 설치가 필요 없다.
> 유료 플랜(Pro·Max·Team·Enterprise)에서 다수 커넥터 사용 가능. 무료 플랜은 커넥터 1개로 제한된다.

**경로 B — 로컬 설정 파일(Claude Desktop·Cursor 등)**
설정 파일(예: `claude_desktop_config.json` 또는 프로젝트의 `.mcp.json`)에 서버를 등록한다. 표준 형식은 다음과 같다.

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://example.com/mcp"]
    }
  }
}
```

**경로 C — Claude Code(명령줄)**
터미널에서 `claude mcp add`로 서버를 등록한다. 프로젝트 단위 개발에 적합하다.

> **주의(보안).** MCP 서버는 내 데이터·시스템에 접근할 수 있다. ① 신뢰할 수 있는 서버만 연결하고, ② 각 서버가 요구하는 권한을 확인하며, ③ 웹페이지·문서 안에 숨겨진 지시(프롬프트 인젝션)에 유의한다. 권한은 언제든 승인·해지할 수 있다.

### 3.4 KOSIS MCP — 국가통계를 자연어로

**KOSIS(국가통계포털)**는 인구·경제·고용·에너지·환경 등 국가승인통계를 제공한다. 국가데이터처는 이 통계를 AI에서 바로 조회하는 **KOSIS MCP 시범서비스**를 운영 중이다(Claude·Gemini·ChatGPT 연결 지원). 기후에너지환경부 업무에 직접 유용하다 — 재생에너지 보급, 온실가스, 에너지 소비, 대기환경 통계를 자연어로 물어볼 수 있다.

**설치(권장: 공식 시범서비스).** KOSIS 홈페이지 공지의 'KOSIS MCP 연결 가이드'에 따라, 사용하는 AI(Claude 등)에 KOSIS MCP를 커넥터/서버로 등록한다(경로 A 또는 B).

**설치(대안: 커뮤니티 서버).** GitHub에 여러 KOSIS MCP 서버가 공개되어 있다. 로컬 설정 파일 방식 예:

```json
{
  "mcpServers": {
    "kosis": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://<KOSIS-MCP-서버-URL>/mcp"]
    }
  }
}
```
직접 실행형(파이썬/노드) 서버는 KOSIS OpenAPI 인증키가 필요하다. KOSIS 공유서비스에서 회원가입 후 'Open API 사용 신청'(자동승인)으로 발급받아 `KOSIS_API_KEY` 환경변수로 전달한다.

**활용 흐름.** KOSIS 조회는 보통 3단계다: ① 통계표 검색(키워드로 통계표 찾기) → ② 지역·항목 코드 확인 → ③ 데이터 조회. MCP가 이 과정을 도구로 감싸므로, 사용자는 자연어로 물으면 된다.

> **🧪 Lab 3-1. 통계로 브리핑 만들기**
> 문제: KOSIS MCP를 연결한 뒤, Claude에게 아래를 자연어로 요청한다.
> ```
> KOSIS에서 최근 5년 시도별 신재생에너지 발전량 추이를 찾아서,
> 상위 3개 지역을 표로 정리하고 한 줄 시사점을 붙여줘.
> ```
> 해설: MCP가 없다면 통계표 검색 → 코드 확인 → API 호출 → 파싱을 직접 해야 한다. MCP를 붙이면 이 전부를 자연어 한 문장이 대신한다. **답변에 나온 수치·연도·출처는 반드시 원본 통계표와 대조**해 검증한다.

### 3.5 기타 MCP 활용

용도에 맞는 서버가 이미 많이 공개되어 있다(2026년 기준 공개 서버 500종 이상).

| 서버(예) | 무엇을 하나 | 기후·에너지 활용 |
|---|---|---|
| Filesystem | 로컬 파일 읽기·쓰기 | 측정 CSV 폴더를 AI가 직접 정리 |
| Notion / Google Drive | 문서·표 접근 | 정책 문서·회의록 요약·정리 |
| GitHub | 코드·이슈 접근 | 대시보드 코드 관리 |
| Database(Postgres 등) | DB 질의 | 저장한 대기질 DB를 자연어로 조회(4장 연결) |

> **3장 요약.** MCP는 'AI를 위한 USB-C' 표준으로, N×M 통합 문제를 해결한다. 커넥터는 그 표준을 Claude에서 클릭으로 쓰게 한 제품 포장이다. KOSIS MCP를 붙이면 국가통계를 자연어로 조회할 수 있으나, 결과 수치는 항상 원본과 대조해 검증한다.

---

## 4장 — Database

### 4.1 데이터베이스의 역할 — 왜 파일 대신 DB인가

지금까지는 데이터를 CSV 파일로 다뤘다. 데이터가 적고 혼자 볼 때는 충분하다. 그러나 데이터가 수만 건이 되고, 여러 사람이 동시에 조회·수정하며, "지난달 대비 이번 달 미세먼지가 나빠진 측정소"처럼 복잡한 질문을 반복해야 하면 파일로는 한계가 온다.

**데이터베이스(DB)**는 데이터를 구조적으로 저장하고, 빠르게 검색·집계하며, 여러 사용자가 안전하게 함께 쓰도록 관리하는 시스템이다. 우리가 다루는 것은 표(테이블) 형태로 저장하고 **SQL**이라는 언어로 질의하는 **관계형 데이터베이스(RDB)**다.

| 구분 | CSV 파일 | 데이터베이스 |
|---|---|---|
| 검색 | 전체를 읽어 훑음 | 인덱스로 빠르게 |
| 동시 사용 | 충돌 위험 | 안전하게 관리 |
| 복잡한 질의 | 코드로 직접 | SQL 한 줄 |
| 규모 | 수천~수만 행 | 수백만 행 이상 |

> **SQL 한 줄 맛보기.** "측정소별 평균 PM2.5"를 SQL로 쓰면 pandas의 groupby와 놀랍도록 닮았다.
> ```sql
> SELECT station_id, AVG(pm25) FROM air_quality GROUP BY station_id;
> ```

### 4.2 SQLite — 파일 하나로 되는 데이터베이스

**SQLite**는 가장 가벼운 관계형 DB다. 별도 서버 없이 **DB 전체가 파일 하나(`.db`)**로 존재하며, 파이썬에 기본 내장(`sqlite3`)되어 **설치가 필요 없다**. 학습·프로토타입·소규모 앱에 이상적이다.

**설치.** 파이썬만 있으면 된다. 표를 눈으로 보고 싶으면 무료 GUI 도구 **DB Browser for SQLite**(sqlitebrowser.org)를 설치한다.

**기본 사용법.**
```python
import sqlite3

conn = sqlite3.connect('climate.db')   # 파일이 없으면 새로 생성
cur = conn.cursor()

# 1) 테이블 생성
cur.execute("""
CREATE TABLE IF NOT EXISTS air_quality (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    station_id TEXT NOT NULL,
    date       TEXT NOT NULL,
    pm25       REAL
)""")

# 2) 데이터 삽입
cur.execute("INSERT INTO air_quality (station_id, date, pm25) VALUES (?, ?, ?)",
            ("종로구", "2026-08-01", 38.0))
conn.commit()   # 저장 확정

# 3) 조회
for row in cur.execute("SELECT station_id, pm25 FROM air_quality WHERE pm25 >= 35"):
    print(row)

conn.close()
```

> **실무 팁.** 값을 넣을 때 문자열을 직접 이어 붙이지 말고 반드시 `?` **자리표시자(placeholder)**를 쓴다. 오타·보안 문제(SQL 인젝션)를 막는 기본 습관이다. pandas와도 잘 붙는다 — `df.to_sql('air_quality', conn)`로 DataFrame을 통째로 저장하고, `pd.read_sql('SELECT ...', conn)`으로 다시 읽는다.

> **🧪 Lab 4-1. 대기질 DB 만들고 질의하기**
> 문제: 대기질 CSV를 SQLite에 저장하고, '측정소별 평균 PM2.5'를 SQL로 구한다.
> ```python
> import sqlite3, pandas as pd
> df = pd.read_csv('실습_대기질측정_2024.csv')
> conn = sqlite3.connect('climate.db')
> df.to_sql('air_quality', conn, if_exists='replace', index=False)
> print(pd.read_sql(
>     "SELECT station_id, ROUND(AVG(pm25),1) AS avg_pm25 "
>     "FROM air_quality GROUP BY station_id ORDER BY avg_pm25 DESC", conn))
> conn.close()
> ```
> 해설: `to_sql`로 CSV를 DB 테이블로 옮기고, SQL의 `GROUP BY`로 집계했다. 같은 집계를 pandas `groupby`로도 할 수 있다 — 데이터가 커질수록 DB가 유리하다.

### 4.3 Supabase — 클라우드 위의 PostgreSQL

**Supabase**는 강력한 오픈소스 DB인 **PostgreSQL**을 클라우드에서 즉시 쓰게 해 주는 백엔드 플랫폼이다(Firebase의 오픈소스 대안). DB뿐 아니라 인증·저장소·자동 생성 API까지 묶여 있어, 여러 사람이 함께 쓰는 실제 서비스의 뒷단으로 적합하다. **서울 리전**을 지원한다.

**시작하기.**
1. supabase.com에서 회원가입(신용카드 불필요).
2. **New Project** 생성 — 프로젝트명, DB 비밀번호, 리전(Seoul) 선택. 잠시 뒤 전용 PostgreSQL이 준비된다.
3. 대시보드의 **Table Editor**로 표를 만들거나, **SQL Editor**에서 SQL을 직접 실행한다.

```sql
-- Supabase SQL Editor에서 실행
CREATE TABLE air_quality (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    station_id TEXT NOT NULL,
    date DATE NOT NULL,
    pm25 REAL
);
INSERT INTO air_quality (station_id, date, pm25)
VALUES ('종로구', '2026-08-01', 38.0);
SELECT station_id, AVG(pm25) FROM air_quality GROUP BY station_id;
```

> **참고(무료 티어, 2026 기준).** 프로젝트 2개, DB 500MB, 스토리지 1GB, 월 활성 사용자 5만. 약 1주간 활동이 없으면 프로젝트가 일시정지되며 대시보드에서 재개할 수 있다. 정확한 한도·요금은 supabase.com에서 확인한다.

### 4.4 SQLite vs Supabase — 구조상 특징

두 DB는 SQL을 쓴다는 공통점이 있지만, '어디서 어떻게 도는가'가 근본적으로 다르다.

| 구분 | SQLite | Supabase(PostgreSQL) |
|---|---|---|
| 형태 | 임베디드(파일 1개) | 클라이언트–서버(클라우드) |
| 설치 | 불필요(파이썬 내장) | 회원가입 후 프로젝트 생성 |
| 동시 사용자 | 소수(주로 1명) | 다수 동시 접속 |
| 접근 | 같은 컴퓨터의 파일 | 네트워크 너머 어디서든 |
| 부가 기능 | 없음(순수 DB) | 인증·저장소·API·실시간 |
| 잘 맞는 곳 | 학습·프로토타입·단일 앱 | 여러 사람이 쓰는 실제 서비스 |

> **선택 기준.** "내 노트북에서 혼자, 지금 바로" → SQLite. "여러 사람이, 인터넷 너머에서, 계속" → Supabase. 오늘 실습은 설치가 필요 없는 SQLite로 원리를 익히고, Supabase는 '이렇게 클라우드로 확장된다'는 감각을 잡는다.

### 4.5 Text2SQL — 자연어를 SQL로

**Text2SQL(Text-to-SQL)**은 "지난달 미세먼지가 가장 나빴던 측정소는?" 같은 **자연어 질문을 SQL로 자동 변환**하는 것이다. LLM이 잘하는 일이며, SQL을 몰라도 데이터를 질의할 수 있게 해 준다 — 바이브 코딩의 핵심 활용처다.

그러나 **핵심은 SQL을 '생성'하는 데 있지 않다.** 생성된 SQL이 올바른지, 대용량에서 효율적인지를 **검증**하는 것이 진짜 실무 역량이다. LLM은 그럴듯하지만 틀린 SQL을 내기도 한다.

**동작 원리 — LLM에 '테이블 정의서'를 준다.** LLM이 정확한 SQL을 만들려면 테이블 구조를 알아야 한다. 그래서 질문과 함께 스키마(테이블·컬럼·타입)를 알려 준다.

```
[LLM 프롬프트 형식]
아래 테이블 구조를 참고해 질문에 답하는 SQLite용 SQL을 작성해줘.
SQL만 출력하고 설명은 붙이지 마.

[테이블 정의]
air_quality(station_id TEXT, date TEXT(YYYY-MM-DD), pm25 REAL, pm10 REAL)

[질문]
월별 평균 pm25가 가장 높은 상위 3개 월을 구해줘.
```

> **검증의 중요성(심화 연결).** 생성된 SQL은 ① 실행해 결과가 말이 되는지 보고, ② 대용량에서는 `EXPLAIN`으로 실행계획을 확인하며, ③ 필요하면 인덱스로 최적화한다. 실행계획 읽기와 인덱스 최적화는 심화 교재 「MariaDB로 배우는 Text-to-SQL & 실행계획·인덱스 최적화」에서 자세히 다룬다.

### 4.6 SQLite로 Text2SQL 실습

앞의 조각을 모아, '자연어 질문 → LLM이 SQL 생성 → SQLite 실행 → 결과 확인'의 한 바퀴를 돈다.

```python
import sqlite3, pandas as pd
from anthropic import Anthropic

# 0) 데이터 준비 (Lab 4-1에서 만든 DB 재사용)
conn = sqlite3.connect('climate.db')

# 1) 테이블 정의서 (LLM에게 줄 스키마)
schema = "air_quality(station_id TEXT, date TEXT, pm25 REAL, pm10 REAL, o3 REAL, no2 REAL)"

# 2) 자연어 질문 → SQL 생성
client = Anthropic()
question = "월별 평균 pm25가 높은 상위 3개 월을 avg_pm25와 함께 보여줘"
prompt = (f"아래 SQLite 테이블에 대한 SQL만 출력해줘(설명 금지).\n"
          f"테이블: {schema}\n질문: {question}\n"
          f"date는 'YYYY-MM-DD' 형식이다.")
sql = client.messages.create(
    model="claude-haiku-4-5-20251001", max_tokens=300,
    messages=[{"role": "user", "content": prompt}]
).content[0].text.strip().strip("`").replace("sql\n", "")

print("생성된 SQL:\n", sql)      # 3) 실행 전 반드시 눈으로 검토
print(pd.read_sql(sql, conn))    # 4) 실행 후 결과가 말이 되는지 확인
conn.close()
```

> **🧪 Lab 4-2. 자연어로 미세먼지 분석하기**
> 문제: 위 코드를 이용해 질문을 세 개 바꿔 실행하고, 각 SQL을 검토한다.
> - "측정소별 평균 pm25가 높은 상위 5개 측정소"
> - "pm25가 50을 넘은 날이 가장 많은 측정소"
> - "월별 평균 pm10과 pm25를 함께"
>
> 해설: 세 가지를 돌려 보면 LLM이 `GROUP BY`·`ORDER BY`·`COUNT`·`AVG`를 상황에 맞게 조합하는 것을 볼 수 있다. **가끔 틀린 SQL도 나온다** — 컬럼명을 잘못 쓰거나 조건을 빠뜨린다. 그래서 3)의 '실행 전 검토'와 4)의 '결과 검증'이 반드시 필요하다. 이 검토 능력이 오늘의 진짜 학습 목표다.

> **4장 요약.** DB는 데이터를 구조적으로 저장·질의한다. SQLite는 설치 없는 파일 1개, Supabase는 클라우드 PostgreSQL이다. Text2SQL은 자연어를 SQL로 바꿔 주지만, 생성된 SQL을 실행·검토·검증하는 것이 핵심 역량이다.

---

## 마무리 — Day 2 종합 정리

Day 1이 '보이는 화면'이었다면, Day 2는 '보이지 않는 엔진'이다. 데이터를 **가공(Python)** 하고, **불러오고(API)**, **AI에 연결(MCP)** 하고, **저장·질의(Database)** 하는 백엔드의 네 기둥을 익혔다.

| 개념 | 핵심 | 오늘 어디서 |
|---|---|---|
| Python | pip·라이브러리, numpy·pandas로 데이터 가공 | 1장 |
| API | 데이터 API + LLM API를 코드로 호출 | 2장 |
| MCP | AI를 외부 시스템에 잇는 표준(=커넥터) | 3장 |
| Database | SQLite·Supabase에 저장, Text2SQL로 질의 | 4장 |

**오늘 남길 한 문장.** *"불러오고(API) → 가공하고(pandas) → 저장하고(DB) → 질의한다(SQL/Text2SQL). 이 파이프라인의 각 단계를 자연어로 지시하고, 나온 결과를 검토·검증하는 것이 백엔드 바이브 코딩이다."*

### 다음 단계 (Day 3 예고)

- Day 1의 시각화(프론트) + Day 2의 데이터(백엔드)를 **하나로 연결** — 실시간 API·DB에서 받아 화면에 그리는 '살아 있는 대시보드'.
- 완성한 도구를 **배포**해 다른 사람이 URL로 접속하게 만들기.
- 지금까지의 조각을 묶어 기후에너지환경부 업무용 미니 서비스로 완성.

---

## 부록 A — Day 2 실습 데이터셋

Day 1의 기후·환경·에너지 6종을 그대로 이어 쓴다. 백엔드 실습에서 각 데이터의 쓰임은 다음과 같다.

| 데이터셋 | 1장(가공) | 2장(API) | 4장(DB) |
|---|---|---|---|
| `실습_대기질측정_2024.csv` | groupby 월평균 | API 응답을 이 형식으로 정리 | SQLite 테이블·Text2SQL |
| `01_지도_측정소위치.csv` | merge로 지역 정보 결합 | 측정소명으로 API 조회 | station 마스터 테이블 |
| `05_지역별월별_재생에너지KPI.csv` | 지역·월 집계 | KOSIS 통계와 대조 | 집계 결과 저장 |

*(3D·네트워크·타임라인 데이터셋은 Day 1 시각화 전용으로, Day 3 통합 실습에서 재등장한다.)*

## 부록 B — 계정·키 발급 체크리스트

실습 전 미리 준비하면 진행이 빠르다. 모두 무료로 시작할 수 있다.

| 서비스 | 발급처 | 용도 | 비고 |
|---|---|---|---|
| Anthropic API 키 | console.anthropic.com | Claude 호출 | 사용량 과금(소액 크레딧) |
| Gemini API 키 | aistudio.google.com/app/apikey | Gemini 호출 | 무료 티어 有 |
| 공공데이터포털 인증키 | data.go.kr | 대기질 등 데이터 | API별 활용신청 |
| KOSIS OpenAPI 키 | KOSIS 공유서비스 | 통계·MCP | 자동승인 |
| Supabase 계정 | supabase.com | 클라우드 DB | 카드 불필요 |

> **공통 보안 수칙.** 모든 키는 환경변수로 관리하고, `.env`는 `.gitignore`에 넣으며, 실습용 키는 과정 후 폐기·재발급한다.

## 부록 C — 참고 심화 교재 매핑

| 이 교재의 절 | 심화 교재 |
|---|---|
| 1.3 numpy | 「NumPy 완전 정복」 (8가지 핵심 기술) |
| 1.4 pandas | 「pandas 실무 핵심」 (9가지 기능) |
| 4.5–4.6 Text2SQL | 「MariaDB로 배우는 Text-to-SQL & 실행계획·인덱스 최적화」 |
| Day 1 시각화 연결 | 「웹 시각화 HTML·JS·CSS」, 「JS 시각화 라이브러리 14선」 |
