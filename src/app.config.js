export default defineAppConfig({
  pages: [
    // 'pages/commit/index',
    // 'pages/orders/index',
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
    "selectedColor": "#797FC8",
    "backgroundColor": "#ffffff",
    "borderStyle": "white",
    "position": "bottom",
    "list":[
      {
        "selectedIconPath": "./assets/images/selected-index.png",
        "iconPath": "./assets/images/index.png",
         "pagePath": "pages/index/index",
        // "pagePath":'pages/orders/index',
        "text": "预订"
      },
      {
        "selectedIconPath": "./assets/images/selected-orders.png",
        "iconPath": "./assets/images/orders.png",
        "pagePath": "pages/orders/index",
        "text": "订单"
      },
      {
        "selectedIconPath": "./assets/images/selected-my.png",
        "iconPath": "./assets/images/my.png",
        "pagePath": "pages/my/index",
        "text": "我的"
      }
    ]
  },
})
