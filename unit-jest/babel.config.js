// Babel lets Jest run the TypeScript sources copied from the HelioFi frontend:
// preset-typescript strips the types, preset-env targets the running Node version.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    '@babel/preset-typescript',
  ],
};
