# 尚品汇 SPH（纯前端演示版）

Vue 2 + Element UI 的电商前台项目，已改造为**纯前端演示站**：所有接口由本地 mock 提供，不依赖任何后端服务，可直接部署到 GitHub Pages。

在线预览：https://supercdr.github.io/SPH/

---

## 快速开始

```bash
npm install
npm run serve     # 本地开发 http://localhost:8080
npm run build     # 生产构建，产物在 dist/
```

## 演示站说明

原项目的后端 `gmall-h5-api.atguigu.cn` 已下线，因此把所有接口换成了本地 mock（见 `src/mock/`），页面与 store 的调用方式保持不变。

| 能力 | 状态 |
|---|---|
| 首页三级联动分类 / 轮播 / 楼层 | ✅ |
| 搜索（关键字 + 分类 + 品牌 + 属性 + 分页） | ✅ |
| 商品详情（图集、规格选择、加入购物车） | ✅ |
| 购物车（增删改、全选、数量增减、结算） | ✅ |
| 订单结算（地址选择、商品清单、金额计算） | ✅ |
| 支付（二维码 + 状态轮询，约 4 秒自动成功） | ✅ |
| 我的订单（分页列表） | ✅ |
| 登录 / 注册 | ✅ 任意手机号 + 6 位以上密码即可登录；验证码固定 `123456` |

**数据持久化**：购物车、登录态、订单存在 `localStorage`（key: `sph_mock_db_v1`）里，刷新不丢。
想恢复初始状态，浏览器控制台执行 `window.__sphReset()` 后刷新。

**商品图片**：项目自带的图片素材只有电视/烤箱/风扇/水壶几种，跨品类复用会串味，因此商品图改为按品类动态生成的 SVG（data URI），风格统一、每件商品都不同、不依赖任何外部请求。

## 目录结构

```
src/
├── api/index.js          # 接口统一出口（现在指向本地 mock）
├── mock/
│   ├── index.js          # 20 个接口的 mock 实现（延迟、分页、筛选、下单、支付轮询）
│   ├── data.js           # 分类树、65 件商品、品牌、属性、地址、历史订单
│   ├── runtime.js        # localStorage 持久化的运行时状态
│   └── floor.json        # 楼层数据
├── store/                # vuex（未改动）
└── pages/                # 页面组件（未改动）
```

## 部署

`.github/workflows/deploy-pages.yml` 已配置好：推送 `master` 自动构建并发布到 GitHub Pages。

`vue.config.js` 里 `publicPath` 生产环境取 `/SPH/`（由 workflow 通过 `PUBLIC_PATH` 传入仓库名），如果仓库改名无需修改配置。

## 接回真实后端

把 `src/api/index.js` 里的 `mock.xxx()` 换回 `requests({ url, method })` 即可，`src/mock/` 可整体删除。
