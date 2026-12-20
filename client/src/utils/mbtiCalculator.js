// ฟังก์ชันคำนวณสถิติและประเภท MBTI
export function calculateDetailedMBTI(answers) {
  const counts = { I: 0, E: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  answers.forEach((dim) => {
    if (counts[dim] !== undefined) counts[dim]++;
  });

  const getPairData = (dim1, dim2) => {
    const total = counts[dim1] + counts[dim2] || 1;
    const pct1 = Math.round((counts[dim1] / total) * 100);
    const pct2 = 100 - pct1;
    return {
      dim1,
      dim2,
      count1: counts[dim1],
      count2: counts[dim2],
      pct1,
      pct2,
      dominant: counts[dim1] >= counts[dim2] ? dim1 : dim2
    };
  };

  const ie = getPairData('I', 'E');
  const sn = getPairData('S', 'N');
  const tf = getPairData('T', 'F');
  const jp = getPairData('J', 'P');

  const finalType = '' + ie.dominant + sn.dominant + tf.dominant + jp.dominant;

  return {
    finalType,
    pairs: [ie, sn, tf, jp]
  };
}