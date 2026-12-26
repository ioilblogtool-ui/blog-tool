// "테스트·게임" 메뉴의 작품 목록. 목록 페이지(/play/), 모바일 메뉴, 사이트 검색이 함께 쓴다.
// 새 작품은 맨 앞에 추가하고 public/sitemap.xml 에도 넣는다.
import { MP_META } from "./moneyPersonality.ts";
import { RC_META } from "./raiseChildTo20.ts";
import { RT_META } from "./retire30Years.ts";
import { SQ_META } from "./salaryQuiz.ts";

export type PlayGame = {
  slug: string;
  name: string;
  hook: string;
  time: string;
  description: string;
  image: string;
  category: string;
  keywords: string;
  isNew?: boolean;
};

export const PLAY_GAMES: PlayGame[] = [
  {
    slug: RT_META.slug,
    name: RT_META.h1,
    hook: "9억원으로 은퇴했습니다. 실제 시장 30년을 버틸 수 있을까요?",
    time: "3분",
    description: RT_META.description,
    image: RT_META.ogImage,
    category: "투자·재테크",
    keywords: "은퇴 파이어족 조기은퇴 노후 자금 4% 규칙 시뮬레이션 게임",
    isNew: true,
  },
  {
    slug: SQ_META.slug,
    name: SQ_META.h1,
    hook: "둘 중 누가 더 많이 벌까요? 틀리면 끝, 20연속에 도전하세요.",
    time: "2분",
    description: SQ_META.description,
    image: SQ_META.ogImage,
    category: "급여·직군",
    keywords: "직업 연봉 순위 평균 연봉 퀴즈 게임",
    isNew: true,
  },
  {
    slug: MP_META.slug,
    name: MP_META.h1,
    hook: "둘 중 하나만 12번. 내 지갑은 어떤 캐릭터일까요?",
    time: "1분",
    description: MP_META.description,
    image: MP_META.ogImage,
    category: "소비·저축",
    keywords: "소비 유형 소비 성향 저축 성향 심리테스트 성격테스트 돈 궁합 게임",
    isNew: true,
  },
  {
    slug: RC_META.slug,
    name: RC_META.h1,
    hook: "분유부터 대학까지 고르고 20년 육아비를 확인하세요.",
    time: "3분",
    description: RC_META.description,
    image: RC_META.ogImage,
    category: "육아·출산",
    keywords: "육아비 양육비 시뮬레이션 게임",
    isNew: true,
  },
];

export const playHref = (slug: string) => `/play/${slug}/`;
