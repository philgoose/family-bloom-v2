// Local-only encouragement. No requests, API keys, or personal-data transmission.
const messages = [
  "오늘 함께한 작은 순간을 한 가지 떠올려 보세요. 고마웠던 일이 있다면 서로 전해 주세요.",
  "잠깐이라도 함께 차를 마시거나 산책하며 이야기를 나눠 보세요.",
  "모든 날이 완벽할 필요는 없어요. 각자의 하루를 있는 그대로 들어주는 것도 좋은 시작이에요.",
  "가족마다 쉬는 방식이 달라요. 서로에게 필요한 시간을 존중해 주세요.",
  "작은 도움 하나를 주고받으며 오늘의 고마움을 남겨 보세요."
];
let position = 0;
export async function getFamilyAffirmation(_recentPosts: string[], _moods: unknown[]) {
  const message = messages[position % messages.length];
  position++;
  return message;
}
