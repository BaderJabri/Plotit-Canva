export const shuffleArrayByIndices = (array) => {
  const indices = Array.from({ length: array.length }, (_, i) => i);
  let currentIndex = indices.length;

  while (currentIndex) {
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [indices[currentIndex], indices[randomIndex]] = [
      indices[randomIndex],
      indices[currentIndex],
    ];
  }

  const shuffledArray = indices.map((index) => array[index]);
  return shuffledArray;
};
