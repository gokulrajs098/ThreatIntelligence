exports.uniqueByValue = (array) => {
  const map = new Map();
  array.forEach(i => map.set(i.value, i));
  return [...map.values()];
};
