// Prefer this project's installation; keep compatibility with the original workspace.
module.exports = name => {
  try { return require(name); }
  catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    return require('../../../otgalpi/node_modules/' + name);
  }
};
