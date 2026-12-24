/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "스틸스톤",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스파 정보를 따른다. */
  wordmark: "Still Stone",
  title: "스틸스톤 Still Stone | 헤드스파 예약",
  description: "30분, 60분, 90분, 120분. 쉬고 싶은 시간을 고르면 그 안에 하는 일이 순서대로 나와요. 그 길이가 통째로 비는 시각에 바로 예약하세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
