/** 푸터 링크를 누르면 모달로 여는 문구 (약관, 안내 등) */
export type Policy = {
  title: string;
  sections: { heading: string; body: string }[];
};

/** 푸터 링크 한 개 = 이름 + 모달 문구 */
export type PolicyLink = {
  label: string;
  policy: Policy;
};
