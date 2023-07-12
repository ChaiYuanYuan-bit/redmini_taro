import {get,post} from "../utils/request";
import { getImageUrls,getTagname } from "../utils/util";
import { queryString,getPriceList,getLines,getFeatures } from "../utils/util";

export const getHotelsList = async()=>{
    const url = `/hotel/list`;
    return new Promise((resolve,reject)=>{
      get(url).then((res)=>{
        const { data } = res;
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

export const getHotelDetail = async (hotel_id='')=>{
  const url = '/price/get';
  return new Promise((resolve,reject)=>{
    get(url+queryString({hotel_id})).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let detail = data.data;
        let new_detail = detail.map((item)=>({
            ...item,
            room_pic:getImageUrls(item.room_pic),
            price_list:getPriceList(item.rate_plan_list),
            room_tags:getFeatures(getLines(item.room_info)),
        }))
        resolve(new_detail);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}