import type { KboFaSource, KboFaTeamId } from "./kboFaContracts";

export type KboFaGrade = "A" | "B" | "C";

export interface KboFaApprovedPlayer {
  readonly playerId: string;
  readonly name: string;
  readonly originalTeamId: KboFaTeamId;
  readonly grade: KboFaGrade;
  readonly officialExit?: {
    readonly reason: "은퇴" | "권리 포기" | "기타";
    readonly source: KboFaSource;
  };
}

export const KBO_FA_2027 = {
  season: 2027,
  eligibleCount: 28,
  approvalNoticeOn: "2026-11-16",
  negotiationsOpenOn: "2026-11-17",
  contractsCheckedOn: "2026-12-06",
  eligibleNoticeUrl: "https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=12242",
  approvalNoticeUrl: "https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=12243",
  gradeSourceUrl: "https://www.koreabaseball.com/Common/FileDownload.ashx?file=notice%2Ffiles%2F2026%2F11%2F%EB%B3%84%EC%B2%A8.+2027%EB%85%84+FA+%EC%8A%B9%EC%9D%B8+%EC%84%A0%EC%88%98+%EB%AA%85%EB%8B%A8.docx",
} as const;

// KBO 승인 공시 본문의 순서를 따른다.
export const KBO_FA_2027_APPROVED: readonly KboFaApprovedPlayer[] = [
  { playerId: "won-tae-in", name: "원태인", originalTeamId: "samsung", grade: "A" },
  { playerId: "jeon-byeong-woo", name: "전병우", originalTeamId: "samsung", grade: "C" },
  { playerId: "koo-ja-wook", name: "구자욱", originalTeamId: "samsung", grade: "A" },
  { playerId: "kim-min-su-kt", name: "김민수", originalTeamId: "kt", grade: "B" },
  { playerId: "han-seung-hyeok", name: "한승혁", originalTeamId: "kt", grade: "B" },
  { playerId: "kim-sang-su-kt", name: "김상수", originalTeamId: "kt", grade: "C" },
  { playerId: "oh-yun-seok", name: "오윤석", originalTeamId: "kt", grade: "B" },
  { playerId: "kim-min-hyeok-kt", name: "김민혁", originalTeamId: "kt", grade: "A" },
  { playerId: "bae-jeong-dae", name: "배정대", originalTeamId: "kt", grade: "A" },
  { playerId: "kim-tae-gun", name: "김태군", originalTeamId: "kia", grade: "B" },
  { playerId: "kim-ho-ryeong", name: "김호령", originalTeamId: "kia", grade: "C" },
  { playerId: "park-dong-won", name: "박동원", originalTeamId: "lg", grade: "B" },
  { playerId: "hong-chang-ki", name: "홍창기", originalTeamId: "lg", grade: "A" },
  { playerId: "park-chi-guk", name: "박치국", originalTeamId: "doosan", grade: "B" },
  { playerId: "yang-eui-ji", name: "양의지", originalTeamId: "doosan", grade: "C" },
  { playerId: "jung-soo-bin", name: "정수빈", originalTeamId: "doosan", grade: "B" },
  { playerId: "moon-seung-won", name: "문승원", originalTeamId: "ssg", grade: "C" },
  { playerId: "oh-tae-gon", name: "오태곤", originalTeamId: "ssg", grade: "C" },
  { playerId: "choi-ji-hoon", name: "최지훈", originalTeamId: "ssg", grade: "B" },
  { playerId: "kwon-hui-dong", name: "권희동", originalTeamId: "nc", grade: "B" },
  { playerId: "park-sang-won", name: "박상원", originalTeamId: "hanwha", grade: "A" },
  { playerId: "choi-jae-hoon", name: "최재훈", originalTeamId: "hanwha", grade: "B" },
];
