import {get,post} from "../utils/request";
import { getImageUrls,getTagname } from "../utils/util";
import { queryString,getPriceList,getLines,getFeatures,clearTitle } from "../utils/util";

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

export const getHotelDetail = async (data={})=>{
  const url = '/hotel/detail';
  return new Promise((resolve,reject)=>{
    post(url,data).then((res)=>{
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
          hotel_notice:clearTitle(getLines(detail.hotel_notice)),
        }
        resolve(new_detail);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}

// export const getHotelDetail = async (hotel_id='')=>{
//   const url = '/hotel/detail';
//   return new Promise((resolve,reject)=>{
//     get(url+queryString({hotel_id})).then((res)=>{
//       const { data } = res;
//       if(data.code === 0)
//       {
//         let detail = data.data;
//         //对房间状态排序，可使用的放在前面
//         let new_detail = {
//           ...detail,
//           hotel_facility:clearTitle(getLines(detail.hotel_facility)),
//           hotel_intro:clearTitle(getLines(detail.hotel_intro)),
//           main_photo:getImageUrls(detail.main_photo),
//           tag_name:getTagname(detail.tag_name),
//           hotel_notice:clearTitle(getLines(detail.hotel_notice)),
//         }
//         resolve(new_detail);
//       }
//       reject(data);
//     }).catch((error)=>{reject(error)})
//   })
// }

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

export const getRooms = async (hotel_id='')=>{
  const url = '/price/get';
  return new Promise((resolve,reject)=>{
    get(url+queryString({hotel_id})).then((res)=>{
      const { data } = res;
      if(data.code === 0)
      {
        let detail = data.data;
        //对房间状态排序，可使用的放在前面
        let able_room = [];
        let disable_room = [];
        detail.map((item)=>{
          let temp = {
            ...item,
            room_pic:getImageUrls(item.room_pic),
            price_list:getPriceList(item.rate_plan_list),
            room_info:getLines(item.room_info),
            room_tags:getFeatures(getLines(item.room_info)),
            bed_type:item.bed_type.replace('*','张')
        };
          if(!item.rate_plan_list||item.rate_plan_list==0)
          {
            disable_room.push(temp);
          }
          else{
            able_room.push(temp);
          }
        })
        let new_detail = [...able_room,...disable_room];
        resolve(new_detail);
      }
      reject(data);
    }).catch((error)=>{reject(error)})
  })
}