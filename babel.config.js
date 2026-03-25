module.exports = {
    presets: [
      "@babel/preset-env",
      ["@babel/preset-react", { runtime: "automatic" }], // para React 17+ (no necesitas importar React)
    ],
  };