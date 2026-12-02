/**
 * 接口统一出口
 *
 * 原实现基于 axios 请求真实后端（gmall-h5-api.atguigu.cn，该服务已下线）。
 * 现在全部改为本地 mock 实现，页面与 store 的调用方式完全不变。
 * 若将来要接回真实后端，只需把下面的 mock 调用换回 requests({url,method,...}) 即可。
 */
import mock from '@/mock'

// 首页：三级联动 / 轮播 / 楼层
export const reqCategory = () => mock.getBaseCategoryList()
export const reqBanner = () => mock.getBannerList()
export const reqFloor = () => mock.getFloorList()

// 搜索 / 商品详情
export const reqGetSearch = (params) => mock.getSearchList(params)
export const reqGoodsInfo = (skuId) => mock.getGoodsInfo(skuId)

// 购物车
export const reqAddOrUpdateGoods = (skuId, skuNum) => mock.addToCart(skuId, skuNum)
export const reqShopCart = () => mock.getCartList()
export const reqDeleteCart = (skuId) => mock.deleteCart(skuId)
export const reqChangeCheckCart = (skuId, isChecked) => mock.checkCart(skuId, isChecked)

// 用户
export const reqResgisterCode = (phone) => mock.sendCode(phone)
export const reqResgister = (data) => mock.register(data)
export const reqLogin = (data) => mock.login(data)
export const reqUserInfo = () => mock.getUserInfo()
export const reqLogout = () => mock.logout()

// 地址 / 结算 / 订单 / 支付
export const reqUserAddress = () => mock.findUserAddressList()
export const reqUserTrade = () => mock.getTrade()
export const reqSubmitTrade = (tradeNo, data) => mock.submitTrade(tradeNo, data)
export const reqTradeInfo = (orderId) => mock.createNative(orderId)
export const reqPayStatus = (orderId) => mock.queryPayStatus(orderId)
export const reqMyOrder = (page, limit) => mock.getMyOrder(page, limit)
