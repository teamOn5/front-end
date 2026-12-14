/** 가입할 때 쓰는 랜덤 닉네임과, 사진이 없는 회원의 기본 프로필 색 */

const ADJECTIVES = [
  "반짝",
  "포근한",
  "신나는",
  "산뜻한",
  "용감한",
  "느긋한",
  "귀여운",
  "든든한",
  "상큼한",
  "즐거운",
];
const NOUNS = [
  "수달",
  "고래",
  "여우",
  "다람쥐",
  "판다",
  "부엉이",
  "토끼",
  "돌고래",
  "고양이",
  "펭귄",
];
const AVATAR_TONES = [
  "bg-primary text-white",
  "bg-secondary text-white",
  "bg-accent-soft text-primary",
  "bg-[#fef3c7] text-[#92400e]",
  "bg-[#e0e7ff] text-[#3730a3]",
  "bg-[#fde8e8] text-[#9b1c1c]",
];

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** 예: 포근한수달482 (백엔드 닉네임 규칙: 한글·영문·숫자·_ 2~20자) */
export function randomNickname() {
  return `${pick(ADJECTIVES)}${pick(NOUNS)}${Math.floor(Math.random() * 900) + 100}`;
}

/** 같은 닉네임은 어느 화면에서나 같은 색 */
export function avatarTone(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.codePointAt(0)!) % 100_000;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
