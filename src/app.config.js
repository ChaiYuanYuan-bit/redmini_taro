export default defineAppConfig({
  pages: [
    "pages/orders/detail/index",
    // 'pages/hotels/index',
    'pages/index/index',
    'pages/my/index',
    'pages/orders/index',
    'pages/hotels/index',
    'pages/details/index',
    'pages/areaPicker/index',
    'pages/datePicker/index',
    'pages/roomPicker/index',
    'pages/commit/index',
  ],
  window: {
    // navigationStyle: "custom"
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'WeChat',
    navigationBarTextStyle: 'black'
  },
  tabBar:{
    "color": "#515151",
    "selectedColor": "#ff2442",
    "backgroundColor": "#ffffff",
    "borderStyle": "#ffffff",
    "position": "bottom",
    "list":[
      {
        "selectedIconPath": "./assets/images/home_selected.png",
        "iconPath": "./assets/images/home.png",
         "pagePath": "pages/orders/detail/index",
        //  "pagePath": "pages/index/index",
        "text": "预订"
      },
      {
        "selectedIconPath": "./assets/images/order_selected.png",
        "iconPath": "./assets/images/order.png",
        "pagePath": "pages/orders/index",
        "text": "订单"
      },
      {
        "selectedIconPath": "./assets/images/mine_selected.png",
        "iconPath": "./assets/images/mine.png",
        "pagePath": "pages/my/index",
        "text": "我的"
      }
    ]
  },
})
