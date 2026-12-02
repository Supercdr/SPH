import Mock from 'mockjs'

import banner from './banner.json'
import floor from './floor.json'

// 关键：mock 数据里的图片写的是 "/images/xxx.jpg" 绝对路径，
// 部署到 GitHub Pages 子路径(/SPH/)下会全部 404，这里统一补上 BASE_URL 前缀。
// 用序列化替换可以覆盖任意层级的 imgUrl / bigImg / carouselList[].imgUrl 等字段。
const base = process.env.BASE_URL || '/'
const withBase = (data) =>
  JSON.parse(JSON.stringify(data).replace(/"\/images\//g, `"${base}images/`))

// mock数据 第一个参数：参数请求地址 第二个参数：请求数据
Mock.mock('/mock/banner', { code: 200, data: withBase(banner) })
Mock.mock('/mock/floor', { code: 200, data: withBase(floor) })
