const { defineConfig } = require('@vue/cli-service')

// GitHub Pages 项目站点地址形如 https://<用户名>.github.io/<仓库名>/
// 仓库名不是 SPH 时改这里；如果是 <用户名>.github.io 用户站点仓库，改成 '/'
const PUBLIC_PATH = process.env.PUBLIC_PATH || '/SPH/'

module.exports = defineConfig({
  // 关键：生产环境必须带仓库名前缀，否则 js/css/图片 全部 404
  publicPath: process.env.NODE_ENV === 'production' ? PUBLIC_PATH : '/',
  outputDir: 'dist',
  productionSourceMap: false,
  transpileDependencies: true,
  lintOnSave: false,
  devServer: {
    proxy: {
      '/api': {
        target: 'http://gmall-h5-api.atguigu.cn',
      },
    },
  },
})
