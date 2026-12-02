/**
 * mock 运行时状态：购物车 / 用户 / 订单
 * 用 localStorage 持久化，刷新页面数据不丢；想恢复初始状态执行 window.__sphReset()
 */
import { historyOrders } from './data'

const KEY = 'sph_mock_db_v1'

const initialState = () => ({
  cart: [],
  user: null,
  orders: JSON.parse(JSON.stringify(historyOrders)),
  payCounter: {},
})

const load = () => {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw)
    // 结构兜底，避免旧数据缺字段导致页面报错
    return Object.assign(initialState(), parsed)
  } catch (e) {
    return initialState()
  }
}

let db = load()

export const save = () => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db))
  } catch (e) {
    /* 隐私模式下忽略 */
  }
}

export const getDb = () => db

export const reset = () => {
  db = initialState()
  save()
  return db
}

if (typeof window !== 'undefined') {
  window.__sphReset = () => {
    reset()
    console.info('[mock] 数据已重置，刷新页面生效')
  }
}

export default {
  getDb,
  save,
  reset,
}
