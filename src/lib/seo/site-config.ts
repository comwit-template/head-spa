/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "스틸스톤",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스파 정보를 따른다. */
  wordmark: "Still Stone",
  title: "스틸스톤 Still Stone | 헤드스파 예약",
  description: "30분부터 120분까지 헤드스파 코스별 관리 순서와 가격을 비교하고 관리사별 예약 가능 시간을 확인할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
