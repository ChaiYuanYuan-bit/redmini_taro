import {get,post} from "../utils/request";
import { getImageUrls,getTagname,queryString,getPriceList,getLines,getFeatures,clearTitle, formatFeatures } from "../utils/util";

// export const getHotelsList = async()=>{
//     const url = `/hotel/list`;
//     return new Promise((resolve,reject)=>{
//       get(url).then((res)=>{
//         const { data } = res;
//         if(data.code === 0)
//         {
//           let hotels = data.data;
//           let new_hotels = hotels.map((item)=>({
//               ...item,
//               main_photo:getImageUrls(item.main_photo),
//               tag_name:getTagname(item.tag_name)
//           }))
//           resolve(new_hotels);
//         }
//         reject(data);
//       }).catch((error)=>{reject(error)})
//     })
// }

export const getHotelsList = async(params={})=>{
  const url = `/hotel/list`;
  return new Promise((resolve,reject)=>{
    post(url,params).then((res)=>{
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
          let temp = {
            ...item,
            // room_pic:getImageUrls(item.room_pic),
            // price_list:getPriceList(item.rate_plan_list),
            // room_info:getLines(item.room_info),
            // room_tags:getFeatures(getLines(item.room_info)),
            // room_tags:getFeatures(item.room_info_list),
            room_tags:formatFeatures(item.window,item.internet_way,item.usable_area),
            bed_type:item.bed_type.replace('*','张').replace('&',' | ')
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

// export const getRooms = async (hotel_id='')=>{
//   const url = '/price/get';
//   return new Promise((resolve,reject)=>{
//     get(url+queryString({hotel_id})).then((res)=>{
//       const { data } = res;
//       if(data.code === 0)
//       {
//         let detail = data.data;
//         //对房间状态排序，可使用的放在前面
//         let able_room = [];
//         let disable_room = [];
//         detail.map((item)=>{
//           let temp = {
//             ...item,
//             // room_pic:getImageUrls(item.room_pic),
//             // price_list:getPriceList(item.rate_plan_list),
//             // room_info:getLines(item.room_info),
//             // room_tags:getFeatures(getLines(item.room_info)),
//             // room_tags:getFeatures(item.room_info_list),
//             room_tags:formatFeatures(item.window,item.internet_way,item.usable_area),
//             bed_type:item.bed_type.replace('*','张').replace('&',' | ')
//         };
//           if(!item.rate_plan_list||item.rate_plan_list==0)
//           {
//             disable_room.push(temp);
//           }
//           else{
//             able_room.push(temp);
//           }
//         })
//         let new_rooms = [...able_room,...disable_room];
//         resolve(new_rooms);
//       }
//       reject(data);
//     }).catch((error)=>{reject(error)})
//   })
// }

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
