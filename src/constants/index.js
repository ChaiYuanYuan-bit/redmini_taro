import {formatTime,getCity,getTodayNextDate} from '../utils/util.js'


export const lorem_short = "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Amet ex ab provident odit numquam, illum aut officiis cumque aspernatur iste expedita eaque? Nihil reprehenderit ut quo numquam reiciendis ipsa tenetur!"
export const lorem_long = (num=1)=>{
    return new Array(num).fill(lorem_short);
}
export const MONTH_VALUE = 24*60*60*1000*30;
export const MIN_DATE = new Date();
export const MAX_DATE = new Date(MIN_DATE.valueOf()+MONTH_VALUE);
// export const USERINFO_EXPIRE_TIME = MONTH_VALUE; //用户信息过期时间
export const USERINFO_EXPIRE_TIME =  24*60*60*1000*15; //用户信息过期时间 15天

export const REQUEST_STATUS={
    INIT:'init',
    LOADING:'loading',
    OK:'ok',
    ERROR:'error',
    NOMORE:'nomore'
}
export const CREATE_ORDER_STATUS={
    INIT:'init',
    LOADING:'loading',
    OK:'ok',
    ERROR:'error'
}
export const PAY_ORDER_STATUS={
    INIT:'init',
    LOADING:'loading',
    OK:'ok',
    ERROR:'error'
}

export const PLAN_STATUS={
    INIT:'init',
    LOADING:'loading',
    OK:'ok',
    ERROR:'error'
}

export const REFUND_STATUS={
    INIT:'init',
    LOADING:'loading',
    OK:'ok',
    ERROR:'error'
}

export const ORDER_STATUS = {
    WAITING_PAY:1,
    PAYED:2,
    BOOKED:3,
    BOOKING:32,
    BOOK_FAILED:31,
    REFUNDING:4,
    REFUNDED:41,
    REFUSE_REFUND:42,
    SHIPPED:6,
    COMPLETED:7,
    CLOSED:71,
    CANCELED:998
}

// export const baseUrl = "http://10.200.41.15";
// export const baseUrl = "http://101.43.1.224:5001";
// export const baseUrl = "http://10.200.40.41";
export const baseUrl = "https://micro-redbook.eluying.com";
// export const baseUrl = "https://www.jcxl.top";
export const subUrl = "/mp";
export const MAX_TIMEOUT = 5000;
// export const OPENED_AREA = ['北京市', '三亚市', '海口市', '澳门']
// export const DEFAULT_AREA = ['310100','310100']; //上海
export const DEFAULT_ROOMS = 1
export const DEFAULT_ADULT = 2
export const DEFAULT_CHILD = 0

export const DEFAULT_PARAMS = {
    city_name: '',
    search_text:'',
    // area:DEFAULT_AREA,
    rooms: DEFAULT_ROOMS,
    adult: DEFAULT_ADULT,
    child: DEFAULT_CHILD,
    checkIn: formatTime(new Date()),
    checkOut: formatTime(new Date(new Date().valueOf() + 1000 * 60 * 60 * 24)),
    inDate:getTodayNextDate()[0],
    outDate:getTodayNextDate()[1],
    search:''
  }

export const DEFAULT_FORM = {
    rate_key:'',
    app_id:'',
    open_id:'',
    hotel_id:'',
    hotel_name:'',
    room_id:'',
    room_name:'',
    rateplan_id:'',
    rateplan_name:'',
    num:1,
    image:'',
    cost_price:'',
    order_price:'',
    price_list:[],
    name:'',
    phone:'',
    note:'',
    checkin:'',
    checkout:'',
}