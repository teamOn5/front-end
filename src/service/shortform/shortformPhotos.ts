/** (임시) 가짜 숏폼 썸네일. 진짜 숏폼은 서버의 thumbnail 파일을 쓴다 */
const PHOTO_IDS = [
  "1584273143981-41c073dfe8f8",
  "1628149453636-23e882b3c1fc",
  "1779400202564-ac01487e35e7",
  "1684283377169-e3dcfec7790c",
  "1441986300917-64674bd600d8",
  "1441984904996-e0b6ba687e04",
  "1758272421492-1efdb36a441f",
  "1709008517192-cdb3a9f14949",
  "1758273238952-9f9521504c7d",
];

export function mockShortformPhoto(index: number) {
  const id = PHOTO_IDS[index % PHOTO_IDS.length];
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=720&h=1280&q=80`;
}
