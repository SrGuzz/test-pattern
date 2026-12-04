// Necessário para o babel-jest transpilar os módulos ES (import/export) do projeto.
module.exports = {
    presets: [['@babel/preset-env', { targets: { node: 'current' } }]],
};
