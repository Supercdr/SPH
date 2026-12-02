/**
 * mock 数据层：分类树、商品池、品牌、销售属性、收货地址、历史订单
 * 字段严格对齐页面 / vuex 的实际取值，不要随意改名
 */
import floorJson from './floor.json'

const base = process.env.BASE_URL || '/'
export const img = (name) => `${base}images/${name}`

/* ------------------------------------------------------------------ */
/* 商品图：按品类动态生成 SVG（data URI）                                */
/* 项目自带的 public/images 只有电视/烤箱/风扇/电水壶，跨品类复用会串味，   */
/* 所以统一生成风格一致、每件商品都不一样的占位图，且不依赖任何外部请求。    */
/* ------------------------------------------------------------------ */
const PALETTE = [
  '#2563eb', '#0ea5e9', '#f97316', '#db2777', '#16a34a', '#a855f7',
  '#14b8a6', '#ef4444', '#f59e0b', '#6366f1', '#10b981', '#f43f5e',
]

const hashOf = (str) => {
  let h = 0
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

const buildSvg = (c3Name, tmName, variant) => {
  const color = PALETTE[hashOf(c3Name) % PALETTE.length]
  const layout = [
    { cx: 320, cy: 80, r: 96, o: 0.12, gy: 150 },
    { cx: 80, cy: 320, r: 110, o: 0.1, gy: 130 },
    { cx: 200, cy: 60, r: 130, o: 0.08, gy: 170 },
  ][variant % 3]
  const fontSize = c3Name.length >= 5 ? 40 : c3Name.length >= 4 ? 46 : 56
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<rect width="400" height="400" fill="#f8fafc"/>
<circle cx="${layout.cx}" cy="${layout.cy}" r="${layout.r}" fill="${color}" opacity="${layout.o}"/>
<rect x="40" y="${layout.gy}" width="320" height="140" rx="18" fill="${color}" opacity="0.06"/>
<text x="200" y="238" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="${fontSize}" font-weight="700" fill="${color}">${c3Name}</text>
<text x="200" y="286" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="24" fill="#64748b">${tmName}</text>
</svg>`
}

const svgUri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`

/* ------------------------------------------------------------------ */
/* 三级联动分类树                                                       */
/* ------------------------------------------------------------------ */
const TREE = [
  {
    name: '手机/运营商/数码',
    children: [
      { name: '手机通讯', children: ['手机', '游戏手机', '老人机'] },
      { name: '智能设备', children: ['智能手环', '智能手表'] },
      { name: '摄影摄像', children: ['数码相机', '微单相机'] },
    ],
  },
  {
    name: '电脑/办公',
    children: [
      { name: '电脑整机', children: ['笔记本', '游戏本', '平板电脑'] },
      { name: '电脑配件', children: ['显卡', '固态硬盘'] },
      { name: '办公设备', children: ['打印机', '投影仪'] },
    ],
  },
  {
    name: '家用电器',
    children: [
      { name: '大家电', children: ['电视', '冰箱', '洗衣机', '空调'] },
      { name: '厨房电器', children: ['电饭煲', '微波炉'] },
      { name: '生活电器', children: ['空气净化器', '吸尘器'] },
    ],
  },
  {
    name: '男装/女装/童装/内衣',
    children: [
      { name: '男装', children: ['夹克', '衬衫'] },
      { name: '女装', children: ['连衣裙', '针织衫'] },
      { name: '童装', children: ['儿童套装'] },
    ],
  },
  {
    name: '美妆/个护清洁/宠物',
    children: [
      { name: '面部护肤', children: ['面霜', '精华'] },
      { name: '洗发护发', children: ['洗发水'] },
      { name: '宠物生活', children: ['狗粮', '猫砂'] },
    ],
  },
  {
    name: '运动/户外/钟表',
    children: [
      { name: '运动鞋包', children: ['跑步鞋', '运动包'] },
      { name: '户外装备', children: ['帐篷'] },
      { name: '钟表', children: ['机械表', '电子表'] },
    ],
  },
  {
    name: '鞋靴/箱包/珠宝',
    children: [
      { name: '鞋靴', children: ['男鞋', '女鞋'] },
      { name: '箱包', children: ['女包', '拉杆箱'] },
      { name: '珠宝', children: ['项链'] },
    ],
  },
  {
    name: '家具/家装/厨具/家纺',
    children: [
      { name: '家具', children: ['沙发', '床垫'] },
      { name: '厨具', children: ['炒锅', '刀具'] },
      { name: '家纺', children: ['四件套', '枕头'] },
    ],
  },
  {
    name: '食品/酒类/生鲜',
    children: [
      { name: '休闲食品', children: ['坚果', '饼干'] },
      { name: '酒类', children: ['白酒', '啤酒'] },
      { name: '生鲜', children: ['水果', '牛肉'] },
    ],
  },
  {
    name: '母婴/玩具乐器',
    children: [
      { name: '奶粉', children: ['婴幼儿奶粉'] },
      { name: '玩具', children: ['积木', '遥控车'] },
      { name: '乐器', children: ['吉他', '电子琴'] },
    ],
  },
  {
    name: '图书/音像/教育',
    children: [
      { name: '图书', children: ['小说', '计算机'] },
      { name: '教育', children: ['教辅'] },
    ],
  },
  {
    name: '汽车/汽车用品',
    children: [
      { name: '车载电器', children: ['行车记录仪'] },
      { name: '汽车装饰', children: ['座垫'] },
    ],
  },
  {
    name: '医药保健/计生情趣',
    children: [{ name: '营养健康', children: ['维生素', '蛋白粉'] }],
  },
  {
    name: '礼品/鲜花/婚庆',
    children: [
      { name: '鲜花', children: ['鲜花速递'] },
      { name: '礼品', children: ['礼品卡'] },
    ],
  },
  {
    name: '宠物生活/园艺',
    children: [
      { name: '宠物用品', children: ['宠物玩具'] },
      { name: '园艺', children: ['绿植'] },
    ],
  },
  {
    name: '珠宝首饰/钟表眼镜',
    children: [
      { name: '眼镜', children: ['太阳镜'] },
      { name: '首饰', children: ['手链'] },
    ],
  },
]

// 构建 categoryList，并建立「三级分类名 -> 完整路径」索引，供商品绑定
const l3Index = {}

export const categoryList = TREE.map((c1, i) => {
  const category1Id = i + 1
  return {
    categoryId: category1Id,
    categoryName: c1.name,
    categoryChild: c1.children.map((c2, j) => {
      const category2Id = category1Id * 100 + j + 1
      return {
        categoryId: category2Id,
        categoryName: c2.name,
        categoryChild: c2.children.map((c3, k) => {
          const category3Id = category1Id * 1000 + (j + 1) * 10 + k + 1
          l3Index[c3] = {
            category1Id,
            category1Name: c1.name,
            category2Id,
            category2Name: c2.name,
            category3Id,
            category3Name: c3,
          }
          return { categoryId: category3Id, categoryName: c3 }
        }),
      }
    }),
  }
})

/* ------------------------------------------------------------------ */
/* 品牌                                                                */
/* ------------------------------------------------------------------ */
const TM_NAMES = [
  '三星', '小米', '华为', 'Apple', '美的', '格力', '海尔', '联想',
  '索尼', '戴森', '九阳', '飞利浦', '罗技', '尼康', '西门子', 'TCL',
]

const tmIdOf = (name) => TM_NAMES.indexOf(name) + 1

/* ------------------------------------------------------------------ */
/* 商品池：[标题, 价格, 三级分类名, 品牌]                                */
/* ------------------------------------------------------------------ */
const RAW_GOODS = [
  // 电视 / 冰箱 / 洗衣机 / 空调
  ['三星 65英寸 4K超高清 智能电视 UA65', 5299, '电视', '三星'],
  ['小米电视 55英寸 全面屏 液晶电视', 2199, '电视', '小米'],
  ['TCL 75英寸 量子点 高色域电视', 6899, '电视', 'TCL'],
  ['索尼 55英寸 OLED 旗舰电视', 9999, '电视', '索尼'],
  ['海尔 501升 十字对开门 变频冰箱', 4299, '冰箱', '海尔'],
  ['美的 320升 双门 风冷无霜冰箱', 2499, '冰箱', '美的'],
  ['西门子 10公斤 滚筒 变频洗衣机', 3899, '洗衣机', '西门子'],
  ['海尔 8公斤 波轮 全自动洗衣机', 1499, '洗衣机', '海尔'],
  ['格力 1.5匹 变频 冷暖挂机空调', 3199, '空调', '格力'],
  ['美的 3匹 立式 柜机空调', 6299, '空调', '美的'],

  // 厨房 / 生活电器
  ['九阳 4升 IH电磁加热 电饭煲', 599, '电饭煲', '九阳'],
  ['美的 23升 光波 微波炉', 459, '微波炉', '美的'],
  ['飞利浦 家用 除甲醛 空气净化器', 1899, '空气净化器', '飞利浦'],
  ['戴森 V12 无线手持 吸尘器', 3699, '吸尘器', '戴森'],

  // 手机 / 数码
  ['Apple iPhone 15 128GB 全网通5G手机', 5999, '手机', 'Apple'],
  ['华为 Mate 60 256GB 旗舰手机', 6499, '手机', '华为'],
  ['小米 14 12GB+256GB 徕卡影像手机', 3999, '手机', '小米'],
  ['三星 Galaxy S24 8GB+256GB 手机', 5499, '手机', '三星'],
  ['联想 拯救者 Y700 游戏手机', 3299, '游戏手机', '联想'],
  ['飞利浦 翻盖 大屏 老人机', 299, '老人机', '飞利浦'],
  ['小米 手环 8 智能运动手环', 249, '智能手环', '小米'],
  ['华为 WATCH GT4 智能手表', 1588, '智能手表', '华为'],
  ['索尼 A7C 全画幅 微单相机', 12999, '微单相机', '索尼'],
  ['尼康 Z50 微单 套机 数码相机', 6599, '数码相机', '尼康'],

  // 电脑
  ['Apple MacBook Air 13英寸 M3 笔记本', 8999, '笔记本', 'Apple'],
  ['联想 小新 Pro16 锐龙版 笔记本', 4999, '笔记本', '联想'],
  ['联想 拯救者 R9000P 游戏本', 8999, '游戏本', '联想'],
  ['Apple iPad Air 11英寸 平板电脑', 4799, '平板电脑', 'Apple'],
  ['三星 990 PRO 2TB 固态硬盘', 1199, '固态硬盘', '三星'],
  ['罗技 MX Master 3S 无线鼠标', 699, '显卡', '罗技'],
  ['惠普 彩色 无线 打印机', 1099, '打印机', '联想'],
  ['小米 投影仪 2 Pro 家用投影仪', 3299, '投影仪', '小米'],

  // 服饰
  ['男士 春秋 休闲 夹克外套', 399, '夹克', '罗技'],
  ['男士 商务 免烫 长袖衬衫', 259, '衬衫', '罗技'],
  ['女士 法式 碎花 连衣裙', 499, '连衣裙', '罗技'],
  ['女士 羊毛 混纺 针织衫', 329, '针织衫', '罗技'],
  ['儿童 纯棉 两件套 套装', 199, '儿童套装', '罗技'],

  // 美妆个护
  ['保湿 修护 面霜 50ml', 359, '面霜', '飞利浦'],
  ['烟酰胺 精华液 30ml', 269, '精华', '飞利浦'],
  ['氨基酸 控油 洗发水 500ml', 89, '洗发水', '飞利浦'],
  ['成犬 全价 狗粮 10kg', 329, '狗粮', '飞利浦'],
  ['豆腐 猫砂 除臭 10L', 69, '猫砂', '飞利浦'],

  // 运动户外
  ['轻量 缓震 跑步鞋', 599, '跑步鞋', '罗技'],
  ['大容量 训练 运动包', 259, '运动包', '罗技'],
  ['户外 3-4人 自动 帐篷', 899, '帐篷', '罗技'],
  ['自动 机械 钢带 手表', 1299, '机械表', '罗技'],

  // 家居
  ['北欧 三人位 布艺沙发', 3599, '沙发', '美的'],
  ['乳胶 独立弹簧 床垫', 2299, '床垫', '美的'],
  ['不粘 无油烟 炒锅 32cm', 299, '炒锅', '九阳'],
  ['纯棉 四件套 床品', 399, '四件套', '美的'],

  // 食品
  ['每日坚果 混合果仁 750g', 129, '坚果', '九阳'],
  ['酱香型 白酒 53度 500ml', 899, '白酒', '九阳'],
  ['新疆 阿克苏 冰糖心苹果 5kg', 89, '水果', '九阳'],

  // 母婴玩具
  ['婴幼儿 配方 奶粉 900g', 359, '婴幼儿奶粉', '飞利浦'],
  ['益智 拼装 积木 500粒', 199, '积木', '罗技'],
  ['遥控 越野 攀爬车', 259, '遥控车', '罗技'],
  ['单板 民谣 吉他 41寸', 799, '吉他', '罗技'],

  // 图书
  ['计算机 程序设计 入门 教程', 89, '计算机', '联想'],
  ['长篇 小说 文学 经典 套装', 129, '小说', '联想'],

  // 汽车
  ['4K 高清 夜视 行车记录仪', 499, '行车记录仪', '小米'],
  ['四季 通用 汽车 座垫', 399, '座垫', '小米'],

  // 保健 / 礼品 / 宠物 / 眼镜
  ['复合 维生素 片 120片', 159, '维生素', '飞利浦'],
  ['鲜花 速递 生日 花束', 199, '鲜花速递', '九阳'],
  ['宠物 逗猫 玩具 套装', 49, '宠物玩具', '飞利浦'],
  ['偏光 防紫外线 太阳镜', 299, '太阳镜', '罗技'],
]

// 生成商品对象
export const goodsList = RAW_GOODS.map((row, i) => {
  const [title, price, c3Name, tmName] = row
  const path = l3Index[c3Name] || {
    category1Id: 1,
    category1Name: TREE[0].name,
    category2Id: 101,
    category2Name: TREE[0].children[0].name,
    category3Id: 1011,
    category3Name: c3Name,
  }
  const gallery = [0, 1, 2].map((v) => svgUri(buildSvg(c3Name, tmName, v)))

  return {
    id: 100000 + i,
    title,
    price,
    defaultImg: gallery[0],
    imgUrl: gallery[0],
    imgs: gallery,
    tmId: tmIdOf(tmName),
    tmName,
    category1Id: path.category1Id,
    category2Id: path.category2Id,
    category3Id: path.category3Id,
    categoryView: path,
    skuName: title,
    skuDesc: `${tmName} ${c3Name}，官方正品，全国联保，支持 7 天无理由退换。`,
    createTime: '2026-01-01 10:00:00',
    isSale: 1,
  }
})

/* ------------------------------------------------------------------ */
/* 品牌列表（由商品池反推，保证筛选不会出现空结果）                       */
/* ------------------------------------------------------------------ */
export const trademarkList = TM_NAMES.map((tmName, i) => ({
  tmId: i + 1,
  tmName,
})).filter((tm) => goodsList.some((g) => g.tmId === tm.tmId))

/* ------------------------------------------------------------------ */
/* 搜索筛选项（属性）                                                   */
/* ------------------------------------------------------------------ */
export const attrsList = [
  { attrId: 1, attrName: '屏幕尺寸', attrValueList: ['55英寸', '65英寸', '75英寸'] },
  { attrId: 2, attrName: '内存容量', attrValueList: ['8GB', '12GB', '16GB'] },
  { attrId: 3, attrName: '机身颜色', attrValueList: ['曜石黑', '冰川银', '海盐蓝'] },
  { attrId: 4, attrName: '能效等级', attrValueList: ['一级能效', '二级能效'] },
]

/* ------------------------------------------------------------------ */
/* 收货地址                                                            */
/* ------------------------------------------------------------------ */
export const addressList = [
  {
    id: 1,
    consignee: '张三',
    phoneNum: '13800138000',
    userAddress: '浙江省杭州市萧山区北干街道',
    fullAddress: '浙江省杭州市萧山区北干街道 金城路 100 号 3 幢 801 室',
    isDefault: 1,
  },
  {
    id: 2,
    consignee: '李四',
    phoneNum: '13900139000',
    userAddress: '上海市浦东新区张江镇',
    fullAddress: '上海市浦东新区张江镇 碧波路 690 号 2 号楼 502 室',
    isDefault: 0,
  },
]

/* ------------------------------------------------------------------ */
/* 预置历史订单（让"我的订单"页面一进去就有数据）                         */
/* ------------------------------------------------------------------ */
export const historyOrders = [
  {
    id: 9001,
    outTradeNo: 'SPH202611280001',
    createTime: '2026-11-28 14:22:31',
    totalAmount: 6899,
    consignee: '张三',
    orderStatusName: '已完成',
    orderDetailList: [
      {
        id: 1,
        skuId: 100002,
        skuName: 'TCL 75英寸 量子点 高色域电视',
        skuNum: 1,
        orderPrice: 6899,
        imgUrl: svgUri(buildSvg('电视', 'TCL', 0)),
      },
    ],
  },
  {
    id: 9002,
    outTradeNo: 'SPH202611300002',
    createTime: '2026-11-30 09:15:08',
    totalAmount: 11197,
    consignee: '李四',
    orderStatusName: '已发货',
    orderDetailList: [
      {
        id: 2,
        skuId: 100003,
        skuName: '索尼 55英寸 OLED 旗舰电视',
        skuNum: 1,
        orderPrice: 9999,
        imgUrl: svgUri(buildSvg('电视', '索尼', 1)),
      },
      {
        id: 3,
        skuId: 100010,
        skuName: '九阳 4升 IH电磁加热 电饭煲',
        skuNum: 2,
        orderPrice: 599,
        imgUrl: svgUri(buildSvg('电饭煲', '九阳', 0)),
      },
    ],
  },
  {
    id: 9003,
    outTradeNo: 'SPH202612010003',
    createTime: '2026-12-01 20:08:45',
    totalAmount: 4299,
    consignee: '张三',
    orderStatusName: '待收货',
    orderDetailList: [
      {
        id: 4,
        skuId: 100004,
        skuName: '海尔 501升 十字对开门 变频冰箱',
        skuNum: 1,
        orderPrice: 4299,
        imgUrl: svgUri(buildSvg('冰箱', '海尔', 2)),
      },
    ],
  },
]

/* ------------------------------------------------------------------ */
/* 轮播 & 楼层（沿用项目原有素材，补齐 BASE_URL 前缀）                    */
/* ------------------------------------------------------------------ */
export const bannerList = [
  { id: '1', imgUrl: img('banner1.jpg') },
  { id: '2', imgUrl: img('banner2.jpg') },
  { id: '3', imgUrl: img('banner3.jpg') },
  { id: '4', imgUrl: img('banner4.jpg') },
]

// floor.json 里的图片是 "/images/xxx" 绝对路径，补上 BASE_URL，避免部署到子路径后 404
const withBase = (data) =>
  JSON.parse(JSON.stringify(data).replace(/"\/images\//g, `"${base}images/`))

export const floorList = withBase(floorJson)
