/**
 * 纯前端 mock 接口层
 * 所有方法返回 Promise<{ code, message, data }>，与原本 axios 封装的响应结构保持一致，
 * 因此 store / 页面代码几乎不需要改动，只替换 src/api/index.js 的调用来源。
 */
import nprogress from 'nprogress'
import 'nprogress/nprogress.css'

import * as D from './data'
import db from './runtime'

/* ---------------------------- 工具函数 ---------------------------- */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const ok = (data = null, message = 'success') => ({ code: 200, message, data, ok: true })
const fail = (message = '操作失败', code = 201) => ({ code, message, data: null, ok: false })

const pad = (n) => (n < 10 ? `0${n}` : `${n}`)
const now = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// 统一包装：模拟网络延迟 + 顶部进度条
const request = async (handler, delay = 160) => {
  nprogress.start()
  await sleep(delay + Math.random() * 140)
  try {
    return handler()
  } catch (e) {
    console.error('[mock] 接口异常', e)
    return fail(e.message)
  } finally {
    nprogress.done()
  }
}

const findGoods = (skuId) =>
  D.goodsList.find((g) => String(g.id) === String(skuId)) || D.goodsList[0]

/* ---------------------------- 首页 ---------------------------- */
export const getBaseCategoryList = () => request(() => ok(D.categoryList), 120)

export const getBannerList = () => request(() => ok(D.bannerList), 80)

export const getFloorList = () => request(() => ok(D.floorList), 80)

/* ---------------------------- 搜索 ---------------------------- */
export const getSearchList = (params = {}) =>
  request(() => {
    let list = D.goodsList.slice()

    // 分类筛选：页面传的是小写 category1id / category2id / category3id（来自路由 query）
    // 这里同时兼容驼峰值，避免因大小写不一致导致筛选静默失效
    const c1 = params.category1id || params.category1Id
    const c2 = params.category2id || params.category2Id
    const c3 = params.category3id || params.category3Id
    if (c1) list = list.filter((g) => String(g.category1Id) === String(c1))
    if (c2) list = list.filter((g) => String(g.category2Id) === String(c2))
    if (c3) list = list.filter((g) => String(g.category3Id) === String(c3))

    // 关键字
    const keyword = (params.keyword || '').trim()
    if (keyword) {
      const kw = keyword.toLowerCase()
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(kw) ||
          g.tmName.toLowerCase().includes(kw) ||
          g.categoryView.category3Name.includes(keyword)
      )
    }

    // 品牌：格式 "tmId:tmName"
    if (params.trademark) {
      const tmId = String(params.trademark).split(':')[0]
      list = list.filter((g) => String(g.tmId) === tmId)
    }

    // 属性：格式 "attrId:attrValue:attrName,attrId:attrValue:attrName"
    // 演示站的容错设计：属性值大多不在商品标题里，若筛完为空则忽略属性条件，
    // 避免用户随便点一个属性就得到空白页
    if (params.props) {
      const before = list
      const values = String(params.props)
        .split(',')
        .map((p) => String(p).split(':')[1])
        .filter(Boolean)
      const filtered = list.filter((g) => values.some((v) => g.title.includes(v)))
      list = filtered.length ? filtered : before
    }

    // 排序：页面默认传 "1 desc"（空格分隔），也兼容 "2:asc" 这种冒号写法
    if (params.order) {
      const parts = String(params.order).split(/[:\s]+/).filter(Boolean)
      const field = parts[0]
      const desc = parts[1] === 'desc'
      if (field === '2') {
        list.sort((a, b) => (desc ? b.price - a.price : a.price - b.price))
      } else {
        list.sort((a, b) => (desc ? b.id - a.id : a.id - b.id))
      }
    }

    const pageNo = Number(params.pageNo) || 1
    const pageSize = Number(params.pageSize) || 10
    const total = list.length
    const start = (pageNo - 1) * pageSize
    const pageList = list.slice(start, start + pageSize).map((g) => ({
      id: g.id,
      title: g.title,
      price: g.price,
      defaultImg: g.defaultImg,
    }))

    return ok({
      trademarkList: D.trademarkList,
      attrsList: D.attrsList,
      goodsList: pageList,
      total,
      pageNo,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    })
  }, 200)

/* ---------------------------- 商品详情 ---------------------------- */
export const getGoodsInfo = (skuId) =>
  request(() => {
    const goods = findGoods(skuId)

    const skuInfo = {
      id: goods.id,
      spuId: goods.id + 5000,
      price: goods.price,
      skuName: goods.skuName,
      skuDesc: goods.skuDesc,
      skuDefaultImg: goods.defaultImg,
      weight: '1.00',
      tmId: goods.tmId,
      category3Id: goods.category3Id,
      isSale: 1,
      createTime: goods.createTime,
      skuImageList: goods.imgs.map((url, i) => ({
        id: goods.id * 10 + i,
        imgName: `${goods.title}-${i + 1}`,
        imgUrl: url,
        spuImgId: goods.id * 10 + i,
        isDefault: i === 0 ? '1' : '0',
      })),
    }

    const spuSaleAttrList = [
      {
        id: goods.id + 1,
        spuId: goods.id + 5000,
        baseSaleAttrId: 1,
        saleAttrName: '选择颜色',
        spuSaleAttrValueList: ['曜石黑', '冰川银', '海盐蓝'].map((name, i) => ({
          id: goods.id * 100 + i,
          spuId: goods.id + 5000,
          baseSaleAttrId: 1,
          saleAttrValueName: name,
          saleAttrName: '选择颜色',
          isChecked: i === 0 ? '1' : '0',
        })),
      },
      {
        id: goods.id + 2,
        spuId: goods.id + 5000,
        baseSaleAttrId: 2,
        saleAttrName: '选择版本',
        spuSaleAttrValueList: ['官方标配', '套装版'].map((name, i) => ({
          id: goods.id * 100 + 10 + i,
          spuId: goods.id + 5000,
          baseSaleAttrId: 2,
          saleAttrValueName: name,
          saleAttrName: '选择版本',
          isChecked: i === 0 ? '1' : '0',
        })),
      },
    ]

    return ok({
      categoryView: goods.categoryView,
      skuInfo,
      spuSaleAttrList,
    })
  }, 160)

/* ---------------------------- 购物车 ---------------------------- */
export const addToCart = (skuId, skuNum = 1) =>
  request(() => {
    const goods = findGoods(skuId)
    const num = Number(skuNum) || 1
    const cart = db.getDb().cart
    const exist = cart.find((c) => String(c.skuId) === String(goods.id))

    if (exist) {
      exist.skuNum += num
    } else {
      cart.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        skuId: goods.id,
        skuName: goods.title,
        skuPrice: goods.price,
        skuNum: num,
        isChecked: 1,
        imgUrl: goods.defaultImg,
        createTime: now(),
      })
    }
    db.save()
    return ok(null, '加入购物车成功')
  }, 140)

export const getCartList = () =>
  request(() => {
    const cart = db.getDb().cart
    return ok([
      {
        cartInfoList: cart,
        createTime: now(),
        updateTime: now(),
      },
    ])
  }, 140)

export const deleteCart = (skuId) =>
  request(() => {
    const state = db.getDb()
    state.cart = state.cart.filter((c) => String(c.skuId) !== String(skuId))
    db.save()
    return ok(null, '删除成功')
  }, 120)

export const checkCart = (skuId, isChecked) =>
  request(() => {
    const item = db.getDb().cart.find((c) => String(c.skuId) === String(skuId))
    if (item) item.isChecked = Number(isChecked)
    db.save()
    return ok(null, '状态已更新')
  }, 100)

/* ---------------------------- 用户 ---------------------------- */
export const sendCode = (phone) =>
  request(() => {
    if (!/^1\d{10}$/.test(phone)) return fail('请输入正确的手机号')
    console.info(`[mock] 手机号 ${phone} 的验证码是 123456`)
    return ok('123456', '验证码已发送（演示环境固定为 123456）')
  }, 200)

export const register = (user = {}) =>
  request(() => {
    if (!user.phone) return fail('手机号不能为空')
    if (!user.code) return fail('验证码不能为空')
    return ok(null, '注册成功')
  }, 200)

export const login = ({ phone, password } = {}) =>
  request(() => {
    if (!phone) return fail('请输入手机号')
    if (!password || String(password).length < 6) return fail('密码不能少于 6 位')
    const state = db.getDb()
    state.user = {
      name: phone,
      nickName: `演示用户${String(phone).slice(-4)}`,
      phone,
    }
    db.save()
    return ok({ token: `mock-token-${phone}-${Date.now()}` }, '登录成功')
  }, 220)

export const getUserInfo = () =>
  request(() => {
    const state = db.getDb()
    if (!state.user) return fail('登录状态已失效')
    return ok(state.user)
  }, 100)

export const logout = () =>
  request(() => {
    const state = db.getDb()
    state.user = null
    db.save()
    return ok(null, '退出成功')
  }, 100)

/* ---------------------------- 地址 & 结算 ---------------------------- */
export const findUserAddressList = () => request(() => ok(D.addressList), 140)

const buildTrade = () => {
  const checked = db.getDb().cart.filter((c) => Number(c.isChecked) === 1)
  const detailArrayList = checked.map((c) => ({
    id: c.id,
    skuId: c.skuId,
    skuName: c.skuName,
    orderPrice: c.skuPrice,
    skuNum: c.skuNum,
    imgUrl: c.imgUrl,
  }))
  const totalNum = detailArrayList.reduce((sum, i) => sum + i.skuNum, 0)
  const totalAmount = detailArrayList.reduce((sum, i) => sum + i.orderPrice * i.skuNum, 0)
  return {
    detailArrayList,
    totalNum,
    totalAmount,
    originalTotalAmount: totalAmount,
    tradeNo: `TN${Date.now()}`,
    userAddressList: D.addressList,
  }
}

export const getTrade = () => request(() => ok(buildTrade()), 160)

export const submitTrade = (tradeNo, payload = {}) =>
  request(() => {
    const trade = buildTrade()
    if (!trade.detailArrayList.length) return fail('购物车里没有选中的商品')

    const state = db.getDb()
    const orderId = `OD${Date.now()}`
    state.orders.unshift({
      id: Date.now(),
      outTradeNo: `SPH${Date.now()}`,
      createTime: now(),
      totalAmount: trade.totalAmount,
      consignee: payload.consignee || '张三',
      orderStatusName: '待付款',
      tradeNo,
      orderDetailList: trade.detailArrayList.map((i, idx) => ({
        id: Date.now() + idx,
        skuId: i.skuId,
        skuName: i.skuName,
        skuNum: i.skuNum,
        orderPrice: i.orderPrice,
        imgUrl: i.imgUrl,
      })),
    })
    // 清掉已结算的购物车项
    state.cart = state.cart.filter((c) => Number(c.isChecked) !== 1)
    state.payCounter[orderId] = 0
    db.save()
    return ok(orderId, '下单成功')
  }, 220)

/* ---------------------------- 支付 ---------------------------- */
export const createNative = (orderId) =>
  request(() => {
    const order = db.getDb().orders.find((o) => String(o.id) === String(orderId) || o.outTradeNo === String(orderId))
    const totalFee = order ? order.totalAmount : 0
    return ok({
      orderId,
      totalFee,
      payPlatform: 1,
      codeUrl: `weixin://wxpay/bizpayurl?pr=sphmock${orderId}`,
    })
  }, 200)

export const queryPayStatus = (orderId) =>
  request(() => {
    const state = db.getDb()
    const count = (state.payCounter[orderId] || 0) + 1
    state.payCounter[orderId] = count
    // 前 3 次返回"支付中"，第 4 次返回成功，模拟扫码后的轮询
    if (count < 4) return { code: 205, message: '支付中', data: null, ok: false }

    const order = state.orders.find((o) => String(o.id) === String(orderId) || o.outTradeNo === String(orderId))
    if (order) order.orderStatusName = '已付款'
    db.save()
    return ok(2, '支付成功')
  }, 80)

/* ---------------------------- 我的订单 ---------------------------- */
export const getMyOrder = (page = 1, limit = 3) =>
  request(() => {
    const orders = db.getDb().orders
    const p = Number(page) || 1
    const size = Number(limit) || 3
    const start = (p - 1) * size
    return ok({
      records: orders.slice(start, start + size),
      total: orders.length,
      size,
      current: p,
      pages: Math.ceil(orders.length / size) || 1,
    })
  }, 180)

export default {
  getBaseCategoryList,
  getBannerList,
  getFloorList,
  getSearchList,
  getGoodsInfo,
  addToCart,
  getCartList,
  deleteCart,
  checkCart,
  sendCode,
  register,
  login,
  getUserInfo,
  logout,
  findUserAddressList,
  getTrade,
  submitTrade,
  createNative,
  queryPayStatus,
  getMyOrder,
}
