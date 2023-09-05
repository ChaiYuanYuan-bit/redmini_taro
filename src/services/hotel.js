import {get,post} from "../utils/request";
import { ALL_AREA } from "../constants";
import Taro from "@tarojs/taro"
import { getImageUrls,getTagname,queryString,getLines,getFeatures,clearTitle, formatFeatures } from "../utils/util";

export const getHotelsList = async(params={})=>{
  const url = `/hotel/list`;
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
      const { data } = res;
      // console.log(data)
      if(data.code === 0)
      {
        let hotels = data.data;
        let new_hotels = hotels.map((item)=>({
            ...item,
            main_photo:getImageUrls(item.main_photo),
            tag_name:getTagname(item.tag_name)
        }))
        resolve(new_hotels);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

export const searchHotels = async(params={})=>{
  const url = `/hotel/search`;
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
      const { data } = res;
      // console.log(data)
      // console.log(data)
      if(data.code === 0)
      {
        resolve(data);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

export const getHotelDetail = async (params={})=>{
  const url = '/hotel/detail';
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let detail = data.data;
        //对房间状态排序，可使用的放在前面
        let new_detail = {
          ...detail,
          hotel_facility:clearTitle(getLines(detail.hotel_facility)),
          hotel_intro:clearTitle(getLines(detail.hotel_intro)),
          main_photo:getImageUrls(detail.main_photo),
          tag_name:getTagname(detail.tag_name),
          main_photo_list:detail.main_photo_list.length>20?detail.main_photo_list.slice(0,20):detail.main_photo_list,
          hotel_notice:clearTitle(getLines(detail.hotel_notice)),
        }
        resolve(new_detail);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

export const getPriceCalendar = async (hotel_id='')=>{
  const url = '/price/calendar';
  return new Promise((resolve,reject)=>{
    get(url+queryString({hotel_id})).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let calendar = data.data
        resolve(calendar);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

export const getRooms = async (params={})=>{
  const url = '/price/get';
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let detail = data.data;
        //对房间状态排序，可使用的放在前面
        let able_room = [];
        let disable_room = [];
        detail.map((item)=>{
          //房型计划每日价格排序
          item.rate_plan_list.map(plan=>plan.rate_plan_price_list.sort((a,b)=>a.real_price-b.real_price));
          item.rate_plan_list.sort((a,b)=>a.rate_plan_price_list[0].real_price-b.rate_plan_price_list[0].real_price)
          let temp = {
            ...item,
            // room_pic:getImageUrls(item.room_pic),
            // price_list:getPriceList(item.rate_plan_list),
            // room_info:getLines(item.room_info),
            // room_tags:getFeatures(getLines(item.room_info)),
            // room_tags:getFeatures(item.room_info_list),
            room_tags:formatFeatures(item.window,item.internet_way,item.usable_area),
            bed_type:item.bed_type.replace(/[\*]/gi,'张').replace(/[\&]/gi,' | ')
        };
          if(!item.rate_plan_list||item.rate_plan_list==0)
          {
            disable_room.push(temp);
          }
          else{
            able_room.push(temp);
          }
        })
        let new_rooms = [...able_room,...disable_room];
        resolve(new_rooms);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

export const getRatePlan = async(params={})=>{
  const url = '/price/get';
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let rate_plan = data.data[0];
        let rate_plan_list = rate_plan.rate_plan_list[0];
        let rate_plan_price_list = rate_plan_list.rate_plan_price_list;
        let rate_key = data.rate_key;
        let new_plan = {
          ...rate_plan,
          rate_key,
          rate_plan_name:rate_plan_list.rate_plan_name_cn,
          rate_plan_list,
          rate_plan_price_list,
          room_pic:getImageUrls(rate_plan.room_pic)[0],
          room_info:getLines(rate_plan.room_info),
          room_tags:getFeatures(getLines(rate_plan.room_info)),
          bed_type:rate_plan.bed_type.replace('*','张').replace('&',' | ')
        }
        resolve(new_plan);
      }
      else{
        // console.log(data.message)
        reject(data);
      }
    }).catch((error)=>{reject(error)})
  })
}

export const getCityList = async()=>{
  const url = '/hotel/city/list';
  return new Promise((resolve,reject)=>{
    get(url).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let city_list = data.data;
        Taro.setStorage({
          key:'cityList',
          data:{[ALL_AREA]:[ALL_AREA],...city_list},
          complete:()=>{resolve(city_list);}
        });
      }
      else{
        // console.log(data.message)
        reject(data);
      }
    }).catch((error)=>{reject(error)})
  })
}