// วิดีโอผลลัพธ์หลังผู้เล่นเลือกคำตอบในแต่ละเหตุการณ์
//
// ชื่อไฟล์มาตรฐาน: "/videos/<เลขข้อ>-<มิติของตัวเลือก>.mp4"
// เช่น ข้อ 1 เลือก I -> /videos/1-I.mp4, เลือก E -> /videos/1-E.mp4
//       ข้อ 8 เลือก S -> /videos/8-S.mp4, เลือก N -> /videos/8-N.mp4
//       ข้อ 15 เลือก T -> /videos/15-T.mp4, เลือก F -> /videos/15-F.mp4
//       ข้อ 22 เลือก J -> /videos/22-J.mp4, เลือก P -> /videos/22-P.mp4

// ถ้าต้องการกำหนดวิดีโอเฉพาะเจาะจงเอง สามารถเพิ่มได้ที่นี่
// รูปแบบ: { [id ของเหตุการณ์]: [วิดีโอของตัวเลือกที่ 1, วิดีโอของตัวเลือกที่ 2] }
// ตัวอย่าง:
// export const resultVideos = {
//   1: ['/videos/1-I.mp4', '/videos/1-E.mp4'],
// };
export const resultVideos = {};

// วิดีโอสำรองรายมิติ ใช้เมื่อไฟล์ของข้อนั้นยังไม่มี
// (เพื่อให้คำตอบที่ต่างกันยังเห็นวิดีโอคนละไฟล์)
const dimensionFallbackVideos = {
  I: '/videos/1-I.mp4',
  E: '/videos/1-E.mp4',
  S: '/videos/8-S.mp4',
  N: '/videos/8-N.mp4',
  T: '/videos/15-T.mp4',
  F: '/videos/15-F.mp4',
  J: '/videos/22-J.mp4',
  P: '/videos/22-P.mp4',
};

export function getFallbackVideo(dimension) {
  return dimensionFallbackVideos[dimension] || null;
}

export function getResultVideo(scenarioId, choiceIndex, choice) {
  // 1. ถ้ากำหนดไว้ที่ตัวเลือกโดยตรง (scenarios.js) ให้ใช้ค่านั้นก่อน
  if (choice && choice.resultVideo) return choice.resultVideo;

  // 2. ถ้ากำหนดไว้ในตาราง resultVideos
  const byScenario = resultVideos[scenarioId];
  if (byScenario && byScenario[choiceIndex]) return byScenario[choiceIndex];

  // 3. ใช้ชื่อไฟล์มาตรฐาน <เลขข้อ>-<มิติ>.mp4
  if (choice && choice.dimension) {
    return `/videos/${scenarioId}-${choice.dimension}.mp4`;
  }

  return null;
}
