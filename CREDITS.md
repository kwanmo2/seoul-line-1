# 제작 자료와 크레딧

[플레이](https://freeboxwork.github.io/seoul-line-2/) · [제작 기록](README.md#astra-63-제작-기록) · [영상](https://freeboxwork.github.io/seoul-line-2/trailer.html?v=firstsnow)

수도권 1호선과 서울 2호선의 운전과 풍경을 체험하는 개인 비상업 프로젝트입니다. 기관과 노선 명칭은 대상을 설명하기 위해 사용했습니다. 게임의 연출, 안내 음성, 운행 결과는 어느 교통기관의 공식 자료나 인증을 뜻하지 않습니다.

## 노선과 시각표

아래 날짜는 프로젝트 제작에 사용한 서울교통공사 파일의 기준일입니다. 포털에 게시된 최신 파일은 달라질 수 있습니다.

| 자료 | 기준일 | 쓰임 |
| --- | --- | --- |
| [서울 도시철도 열차운행시각표](https://www.data.go.kr/data/15098251/fileData.do) | 2026-09-01 | 평일 출발·도착, 반대편 운행 |
| [역간거리](https://www.data.go.kr/data/15044418/fileData.do) | 2026-08-26 | 주행 거리와 정거장 위치 |
| [역사건축정보](https://www.data.go.kr/data/15044258/fileData.do) | 2025-12-31 | 역 형식과 승강장 구조 |
| [역사심도정보](https://www.data.go.kr/data/15071319/fileData.do) | 2025-08-14 | 지상·지하 구분과 높이 추정 |
| [역사 승강장 안전문 설치정보](https://www.data.go.kr/data/15071253/fileData.do) | 2026-01-01 | 승강장 안전문 표현 |

서울 열린데이터광장의 [역간 거리와 소요 시간](https://data.seoul.go.kr/dataList/OA-12034/F/1/datasetView.do) 및 [열차운행시각표](https://data.seoul.go.kr/dataList/OA-22522/F/1/datasetView.do)도 자료 대조에 참고했습니다.

## 1호선 추가 제작 자료

- 외부 전동차는 311000호대를 참고한 자체 제작 모델입니다. 차체 길이와 출입문 위치는 기존 엔진에 맞췄습니다.
- [구일역 구조](https://k-raildex.com/stations/stn-guil/)와 [상하층 승강장 배치](https://m.namu.moe/w/구일역)를 참고했습니다. 선로 전환 경사와 교각, 계단탑은 게임용 모형입니다.
- [개봉 현대홈타운 2단지](https://www.openstreetmap.org/way/565082140)의 건물 위치·높이와 부대시설은 아래 OpenStreetMap 자료를 사용했습니다. 최신 외벽 도색과 측벽 문구는 사용자가 제공한 211동 사진을 참고해 모델링했습니다. 원본 사진은 포함하지 않았습니다. 단지명과 병원명은 가독성을 위해 옥상에도 표시합니다.
- [우리아이들병원 위치](https://www.woorisoa.co.kr/location.view), [삼전솔하임 외관](https://hogangnono.com/apt/1aMe1), [OpenStreetMap 건물 윤곽](https://www.openstreetmap.org/way/468404266)을 참고했습니다. 외부 사진은 게임에 포함하지 않았습니다.
- [1호선 안내방송 27개](assets/drive/speech/line-one.json)는 Supertonic 3의 한국어 F1과 영어 M1로 합성한 창작 방송입니다. 공식 방송이나 특정 성우의 복제 음성이 아닙니다. [생성 스크립트](scripts/generate-line-one-pa.py)는 아래와 같은 도구를 사용합니다.
- 열차, 구일역 철교, 한강철교, 주요 랜드마크와 병원의 장면 바로 가기 이미지는 게임에서 직접 캡처했습니다.

## 지도와 지형

- 1호선 [기존 선형](drive/data/gyeongin.json), [확장 선형](drive/data/extensions.json)과 [서남권 도시 자료](drive/data/west.json)는 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)의 [Geofabrik 한국 추출본](https://download.geofabrik.de/asia/south-korea.html) 중 2026-12-14 21:21:21 UTC 기준 자료를 가공했습니다. 경인선·경부선 경로는 [관계 16851104](https://www.openstreetmap.org/relation/16851104)와 [관계 8692830](https://www.openstreetmap.org/relation/8692830)에서 가져왔습니다. OSM 파생 데이터베이스에는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 적용합니다. 서남권 원경에는 아래 Copernicus DEM GLO-30의 N37 E126 타일을 사용했습니다.

### 기존 2호선과 공통 자료

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). 대한민국 추출본은 [Geofabrik](https://download.geofabrik.de/asia/south-korea.html)에서 받았습니다. 저장한 데이터의 기준 시각은 2026년 12월 12일 21시 21분 21초 UTC입니다.
- OpenStreetMap에서 가져온 선로, 도로, 수변, 건물 윤곽과 그 파생 데이터베이스는 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공합니다. 가공 자료는 [본선과 지선](drive/data/network.json), [강변 구간](drive/data/route.json), [지도](drive/data/streets.json), [도시](drive/data/city.json), [주변 권역](drive/data/districts.json)에서 내려받을 수 있습니다. 이 저작자 표시와 데이터베이스 라이선스를 유지해 주세요.
- 국토교통부 [브이월드](https://www.vworld.kr/dev/v4dv_2ddataguide2_s002.do?svcIde=spbd&apiVer=2)와 행정안전부 [도로명주소 건물 자료](https://www.data.go.kr/data/15050424/fileData.do)를 건물 배치와 층수 추정에 사용했습니다. 게임용으로 가공한 건물은 실제 높이와 다를 수 있습니다.
- 지형은 [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/)을 사용했습니다. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA&#59; all rights reserved.

## 모델, 이미지, 소리

| 제작 도구 또는 출처 | 게임에 사용한 결과 |
| --- | --- |
| Blender와 자체 메시 변환 도구 | 운전실, 차량과 객실, 텍스처와 웹용 바이너리 |
| [Tripo Studio](https://www.tripo3d.ai/terms) | 토트백 · 배낭 · 휴대폰 승객의 원형 3종. 게임에서 거리별 메시와 흔들림을 적용 |
| [Poly Haven](https://polyhaven.com/license) | [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), [Gravel Stones](https://polyhaven.com/a/gravel_stones) · CC0 |
| [ambientCG](https://ambientcg.com/index.php) | [Concrete046](https://ambientcg.com/view?id=Concrete046), [Metal032](https://ambientcg.com/view?id=Metal032) · CC0 |
| OpenAI ImageGen | 로딩 화면, 노선별 결과 이미지와 앨범 재킷 |
| [Gemini 음악 생성](https://support.google.com/gemini/answer/16901237?hl=ko) | [겨울 연주곡 10곡](drive/data/music.json). 첫 곡은 영상에도 사용 |
| [Supertone Supertonic 3](https://huggingface.co/Supertone/supertonic-3) | 이 소스에서 재생하는 [한국어 안내 54개](assets/drive/speech/announcements.json)를 기본 음성 F3로 합성 |
| Web Audio API | 주행 · 교행 · 제동 · 출입문 · 와이퍼 · 안내 차임과 공간 잔향 |

이 소스의 방송 제작 과정은 [합성 스크립트](scripts/generate-pa.py)와 [모델 이용 조건](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE)을 참고하세요. 게임에는 미리 합성한 MP3를 사용합니다. 모델 가중치와 합성 프로그램은 게임 실행에 필요하지 않습니다. 재합성할 때에는 `supertonic==1.3.1`과 FFmpeg를 준비하고 별도 작업 사본에서 실행합니다. 기존의 정상 파일은 건너뜁니다. 다시 만든 경우 음량, 발음, 방송 길이를 확인하고 `npm run build`와 `npm test`를 실행하세요.

## 겨울 주행 편의 화면과 소리

[겨울 저녁, 서울을 달리다](https://freeboxwork.github.io/seoul-line-2/trailer.html?v=firstsnow)는 PC판에서 촬영한 주행 장면을 Remotion 4.0.549로 편집한 영상입니다. 타이틀의 손글씨와 엔딩 · 포스터의 한강 원화는 내장 ImageGen으로 만들었습니다. 안내 문구에는 고운바탕과 Noto Sans KR을 사용했습니다.

웹 플레이 버전과 영상은 Fish Audio의 강희선 지하철 안내방송 모델로 합성한 음성을 사용합니다. 성우가 이 게임을 위해 녹음한 음성이나 교통기관의 공식 방송은 포함하지 않습니다. 공유용 소스에는 Supertonic 3의 F3 안내방송이 들어 있으며, 영상은 위 링크에서 볼 수 있습니다.

## 서체와 라이브러리

- [Noto Sans CJK KR](https://github.com/notofonts/noto-cjk)에서 게임에 쓰는 문자만 추출한 RailKR 서체를 사용합니다. [SIL Open Font License 1.1](assets/OFL.txt)을 포함합니다.
- 행렬과 벡터 계산은 [gl-matrix](https://github.com/toji/gl-matrix)를 사용합니다. [MIT 라이선스](assets/gl-matrix-LICENSE.md)를 포함합니다.
- 빌드는 esbuild, 브라우저 검증은 Playwright Core, 영상 인코딩은 FFmpeg와 H.264 · AAC를 사용했습니다.

자료마다 이용 조건이 다릅니다. 공개된 코드와 게임을 살펴보실 수 있으며, 개별 자료를 추출하거나 다른 프로젝트에 사용할 때는 원 출처의 조건을 확인해 주세요.
