exports.normalizeIOC = (ioc) => ({
  ...ioc,
  value: ioc.value.trim().toLowerCase()
});
