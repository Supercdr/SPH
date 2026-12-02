/**
 * 兼容入口：main.js 里保留着 import '@/mock/mockServe'
 * 真正的 mock 接口实现在 ./index.js，这里只做转发，避免改动 main.js
 */
import './index'
