import "./lodash.fix";
import { areaList } from "@vant/area-data";
Date.prototype.format = function (fmt) {
  var o = {
    "M+": this.getMonth() + 1,                 //月份 
    "d+": this.getDate(),                    //日 
    "h+": this.getHours(),                   //小时 
    "m+": this.getMinutes(),                 //分 
    "s+": this.getSeconds(),                 //秒 
    "q+": Math.floor((this.getMonth() + 3) / 3), //季度 
    "S": this.getMilliseconds()             //毫秒 
  };
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
  }
  for (var k in o) {
    if (new RegExp("(" + k + ")").test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
    }
  }
  return fmt;
}

const orderStatusMapping = {
  1: '待支付',
  2: '已支付',
  3: '预订成功',
  4: '退款中',
  6: '已发货',
  7: '已完成',
  31: '预订失败',
  32:'订单确认中',
  41: '已退款',
  42: '拒绝退款',
  71: '已关闭',
  998: '已取消'
}

const windowMapping = {
  0:'有窗',
  1:'部分有窗',
  2:'无窗',
  3:'未知'
}

const internetMapping = {
  0:'无法上网',
  1:'无线WIFI',
  2:'有线宽带',
  3:'无线WIFI和有线宽带',
  4:'未知'
}

// import _ from "lodash";
const _ = require("./lodash.min.js");

const weekDaysMapping = {
  1: "周一",
  2: "周二",
  3: "周三",
  4: "周四",
  5: "周五",
  6: "周六",
  0: "周日",
};

export function throttle(func, wait = 50) {
  let time_out;
  return function (...args) {
    let context = this;
    if (!time_out) {
      time_out = setTimeout(() => {
        time_out = null;
        try {
          if(func);
          func.apply(context, args);
        } catch (error) {
          // console.log(error)
        }
      }, wait);
    }
  };
}

export function debounce(func, wait = 50) {
  let timeout;
  return function (...args) {
    const context = this;
    //如果设置过定时器，先清除定时器
    if (timeout) clearTimeout(timeout);
    const callNow = !timeout;
    timeout = setTimeout(() => {
      //如果在第一次触发后就一直触发事件，定时器就一直被清除再添加，timeout一直不会等于null，callNow一直为false。
      timeout = null;
    }, wait);
    if (callNow){
      try {
        if(func);
        func.apply(context, args);
      } catch (error) {
        // console.log(error)
      }
    }
  };
}

export function debounce2(func, wait = 50) {
  let timeout;
  return function (...args) {
    const context = this;
    //如果设置过定时器，先清除定时器
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      try {
        if(func);
        func.apply(context, args);
      } catch (error) {
        // console.log(error)
      }
    }, wait);
  }
}

export const handleParams = (params, searchParams) => {
  // console.log('params',params)
  // console.log('searchParams',searchParams)
  const new_searchParams = {
    // area: params.area ? decodeURI(params.area).split(",") : searchParams.area,
    city_name: params.city_name?params.city_name:'',
    search_text:params.search_text?params.search_text:searchParams.search_text,
    adult: params.adult ? parseInt(params.adult) : searchParams.adult,
    child: params.child ? parseInt(params.child) : searchParams.child,
    rooms: params.rooms ? parseInt(params.rooms) : searchParams.rooms,
    checkIn: params?.checkIn || searchParams.checkIn,
    checkOut: params?.checkOut || searchParams.checkOut,
    inDate: params?.inDate || searchParams.inDate,
    outDate: params?.outDate || searchParams.outDate,
  };
  // return searchParams;
  return new_searchParams;
};

export const clearTitle = (lines) => {
  if (!lines || lines.length == 0) return [];
  let new_lines = [];
  lines.map((item) => {
    let temp = item;
    let index = item.indexOf("-");
    if (index < 0 || index + 1 == item.length - 1) return;
    new_lines.push(temp.slice(index + 1));
  });
  return new_lines;
};

export const getLines = (lines) => {
  if (!lines || lines.length == 0) return [];
  let new_lines = lines.split("###").filter((item) => item.length > 0);
  return new_lines;
};

export const getFeatures = (lines) => {
  // console.log(lines)
  if (!lines || lines.length == 0) return [];
  let features = [];
  // lines.map((item) => {
  //   let index = item.indexOf("：");
  //   if (index >= 0) {
  //     let tag = item.slice(index + 1);
  //     if (tag.length <= 5) features.push(tag);
  //   }
  // });
  lines.map((item) => {
    let list = item.split("|");
    if (list.length > 0) {
      list.map(tag=>{
        if (tag.length <= 5 && tag.length>3) features.push(tag);
      })
    }
  });
  return features;
};

export const formatFeatures = (window=0,internet_way=0,usable_area='')=>{
  let list = [];
  if(window*1!==3)
    list.push(windowMapping[new Number(window)]);
  // 添加网络tag
  // if(internet_way*1!==4)
  // {
  //   list.push(internetMapping[new Number(internet_way)]);
  // }
  if( usable_area !== undefined && usable_area.length!==0)
  {
    let area = usable_area
    if(usable_area.indexOf('-')!==-1)
      area = usable_area.split('-')[1]
    list.push(area+'m²');
  }
  return list;
}

export const getPriceList = (rate_plan_list) => {
  if (!rate_plan_list || rate_plan_list.length == 0) return [];
  const list = [];
  rate_plan_list.map((item) => {
    if (!item.rate_plan_price_list || item.rate_plan_price_list.length == 0)
      return;
    item.rate_plan_price_list.map((item) => {
      if (item.price * 1 == 0) return;
      else list.push(item.price * 1);
    });
  });
  return list.sort();
};

export const getDays = (dates) => {
  if(!dates || dates.length===0)
    return '';
  let days = parseInt(Math.abs(new Date(dates[1]).valueOf() - new Date(dates[0]).valueOf()) /
  (24 * 60 * 60 * 1000));
  return days;
};

export const getTime = (time) =>{
  if(!time)
  return '00:00';

  let _s = parseInt((time)%60);
  let _m = parseInt(time/60);
  if(_s<10)
  {
    _s = `0${_s}`
  }
  if(_m<=10)
  {
    _m = `0${_m}`
  }
  // console.log(`${_m}:${_s}`)
  // return ['00',_m,_s];
  return `00:${_m}:${_s}`;
}

export const getWeek = (date) => {
  if (!date)
    return '';
  let today = new Date().format("yyyy-MM-dd");
  let nextday = new Date(new Date().valueOf()+(24 * 60 * 60 * 1000)).format("yyyy-MM-dd");
  if(new Date(date).format("yyyy-MM-dd") === today)
  {
    return '今天'
  }
  if(new Date(date).format("yyyy-MM-dd") === nextday)
  {
    return '明天'
  }
  let week = new Date(date).getDay();
  return weekDaysMapping[week];
};

export const getCity = (area) => {
  return areaList.city_list[area[1]];
};

export const getEachDay = (dates) => {
  if (!dates || dates.length !== 2) {
    return [];
  }
  let date_list = [];
  let start_date = new Date(dates[0]);
  while (Math.abs(new Date(dates[1]).valueOf() - start_date.valueOf()) /
    (24 * 60 * 60 * 1000) > 0) {
    date_list.push(dateFomatter(start_date));
    start_date = new Date(start_date.valueOf() + 24 * 60 * 60 * 1000);
  }
  return date_list;
}

export const formatTime = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${[year, month, day].map(formatNumber).join("-")}`;
};

const formatNumber = (n) => {
  const s = n.toString();
  return s[1] ? s : "0" + s;
};

export const formatParams = (preParams, newParams) => {
  const {
    // province,
    city_name,
    new_inDate,
    new_outDate,
    new_rooms,
    new_adult,
    new_child,
    search_text
  } = newParams;

  const new_data = {
    // area: [
    //   province ? province : preParams.area[0],
    //   city ? city : preParams.area[0],
    // ],
    // city: city ? getCity([province, city]) : preParams.city,
    city_name:city_name!==undefined?city_name:preParams.city_name,
    search_text:search_text!==undefined?search_text:preParams.search_text,
    rooms: parseInt(new_rooms) >= 0 ? parseInt(new_rooms) : preParams.rooms,
    adult: parseInt(new_adult) >= 0 ? parseInt(new_adult) : preParams.adult,
    child: parseInt(new_child) >= 0 ? parseInt(new_child) : preParams.child,
    checkIn: dateFomatter(new_inDate ? new_inDate : preParams.inDate),
    checkOut: dateFomatter(new_outDate ? new_outDate : preParams.outDate),
    inDate: new_inDate ? new_inDate : preParams.inDate,
    outDate: new_outDate ? new_outDate : preParams.outDate,
  };
  return new_data;
};

export const generateMixed = (n) => {
  let chars = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
  ];
  var res = "";
  for (var i = 0; i < n; i++) {
    var id = Math.ceil(Math.random() * 35);
    res += chars[id];
  }
  return res;
};

export function numberRange(start, end) {
  let array = [];
  for (let i = start; i <= end; i++) {
    array.push(i);
  }
  return array;
}

export function getImageUrls(images) {
  if (images == null || images.length == 0) {
    return [];
  }
  let imageUrls = images.split("###").filter((item) => item.length != 0);
  return imageUrls;
}

export function getTagname(tags) {
  if (tags == null || tags.length == 0) {
    return [];
  }
  let tagsList = tags.split(",").filter((item) => item.length != 0);
  return tagsList;
}

export function dateFomatter(date) {
  let d = new Date(date);
  let _y = d.getFullYear();
  let _m = d.getMonth() + 1
  let _d = d.getDate();
  if(_m<10)
  {
    _m = new String(`0${_m}`);
  }
  if(_d<10)
  {
    _d = new String(`0${_d}`);
  }
  return `${_y}-${_m}-${_d}`;
}

export function dateFomatter_dot(date) {
  return new Date(date).format("yyyy.MM.dd");
}

export function dateFomatter_line(date) {
  return new Date(date).format("yyyy-MM-dd");
}

export function dateFomatter_line_mmdd(date) {
  let _d = new Date(date);
  let m = _d.getMonth()+1;
  let d = _d.getDate();
  if(m<10)
  {
    m = `0${m}`;
  }
  if(d<10)
  {
    d = `0${d}`
  }
  return `${m}-${d}`
}


export function dayFormatter(price_calendar = null) {
  return (day) => {
    if (!day.value) {
      return day;
    }
    const month = day.value.getMonth() + 1;
    const date = day.value.getDate();
    if (price_calendar !== null) {
      if (price_calendar[month]) {
        if (price_calendar[month][date]) {
          let temp = price_calendar[month][date];
          let currency = getCurrency(temp.currency);
          let info;
          if(parseInt(temp.price).toString() === '0')
          {
            info = '已售罄';
          }
          else{
            info = currency + Math.round(temp.price).toString();
          }
          day.bottom = info;
        }
      }
    }
    else{
      day.bottom = '';
    }

    if (day.type === "start") {
      day.top = "入店";
    } else if (day.type === "end") {
      day.top = "离店";
    } else if (day.type === "active") {
      day.top = "入店/离店";
    }

    return day;
  };
}

export const calendarToMap = (calendar) => {
  if (!calendar || calendar.length === 0) return;
  let new_calendar = {};
  calendar.map((item) => {
    let date = new Date(item.date);
    let month = date.getMonth() + 1;
    let day = date.getDate();
    if (!new_calendar[month])
      new_calendar[month] = {
        [day]: {
          currency: item.currency,
          price: item.real_price,
          status: item.status,
        },
      };
    else {
      new_calendar[month] = {
        ...new_calendar[month],
        [day]: {
          currency: item.currency,
          price: item.real_price,
          status: item.status,
        },
      };
    }
  });
  return new_calendar;
};

export function getTodayNextDay() {
  const today = new Date();
  return [
    `${today.getMonth() + 1}月${today.getDate()}日`,
    `${today.getMonth() + 1}月${today.getDate() + 1}日`,
  ];
}

export function getTodayNextDate() {
  const today = new Date();
  return [today, new Date(today.valueOf() + 24 * 60 * 60 * 1000)];
}

export const getCurrency = (currency) => {
  switch (currency.toUpperCase() == "USD") {
    case "USD":
      return "$";
    case "CNY":
      return "￥";
    default:
      return "￥";
  }
};

export const getTotalPrice = (price_list, room_cnt) => {
  let price = 0;
  let real_price = 0;
  if (!price_list && price_list.length === 0)
    return { price, real_price };

  price_list.map(item => {
    price = accAdd(item.price, price);
    real_price = accAdd(item.real_price, real_price);
  })
  price = accMul(price, room_cnt);
  real_price = accMul(real_price, room_cnt);
  return { price, real_price };
}

export const getOrderStatus = (status = 0) => {
  if (orderStatusMapping[status] !== undefined)
    return orderStatusMapping[status];
  else return '错误状态码';
}

export const accAdd = (num1, num2) => {
  let r1, r2, m;
  try {
    r1 = num1.toString().split(".")[1].length;
  } catch (e) {
    r1 = 0;
  }
  try {
    r2 = num2.toString().split(".")[1].length;
  } catch (e) {
    r2 = 0;
  }
  m = Math.pow(10, Math.max(r1, r2));
  // return (num1*m+num2*m)/m
  return Math.round(num1 * m + num2 * m) / m;
};
// 两个浮点数相减
export const accSub = (num1, num2) => {
  let r1, r2, m, n;
  try {
    r1 = num1.toString().split(".")[1].length;
  } catch (e) {
    r1 = 0;
  }
  try {
    r2 = num2.toString().split(".")[1].length;
  } catch (e) {
    r2 = 0;
  }
  m = Math.pow(10, Math.max(r1, r2));
  n = r1 >= r2 ? r1 : r2;
  return (Math.round(num1 * m - num2 * m) / m).toFixed(n);
};
// 两数相除
export const accDiv = (num1, num2) => {
  let t1, t2, r1, r2;
  try {
    t1 = num1.toString().split(".")[1].length;
  } catch (e) {
    t1 = 0;
  }
  try {
    t2 = num2.toString().split(".")[1].length;
  } catch (e) {
    t2 = 0;
  }
  r1 = Number(num1.toString().replace(".", ""));
  r2 = Number(num2.toString().replace(".", ""));
  return (r1 / r2) * Math.pow(10, t2 - t1);
};
// 两数相乘
export const accMul = (num1, num2) => {
  let m = 0;
  let s1 = num1.toString();
  let s2 = num2.toString();
  try {
    m += s1.split(".")[1].length;
  } catch (e) { }
  try {
    m += s2.split(".")[1].length;
  } catch (e) { }
  return (
    (Number(s1.replace(".", "")) * Number(s2.replace(".", ""))) /
    Math.pow(10, m)
  );
};

export const queryString = (obj) => {
  if (!obj) {
    return "";
  }
  return (
    "?" +
    Object.keys(obj)
      .map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]);
      })
      .join("&")
  );
};

export function sum(array) {
  let total = 0;
  array.forEach((n) => {
    total = total + Number(n);
  });
  return total.toFixed(2);
}

export function roundPrice(value, n) {
  return Math.round(value * Math.pow(10, n)) / Math.pow(10, n);
}

export function getPayStatusColor(payStatus, style) {
  const showColor = {
    Paid: (style) => (style ? style.primaryColor : ""),
    NotPay: () => "#FF5F63",
    Paying: () => "#00AEFA",
    Refunded: () => "#b2b2b2",
    Refunding: () => "#00AEFA",
    RefundFailed: () => "#FF001B",
    PayFailed: () => "#FF001B",
  };

  return showColor[payStatus](style);
}

export function getCanceledColor(payStatus, status) {
  return status == "Cancelled" && payStatus == "Refunded" ? "#CCCCCC" : "";
}

export function getMealPlan(code) {
  if (code === "RO") {
    return "不含早餐";
  } else {
    return "含早";
  }
}

// export const formatPrice = (number:any) => {
//   const reg = /(\d)(?=(?:\d{3})+$)/g;
//   return number.toString().replace(reg,'$1,');
// }
