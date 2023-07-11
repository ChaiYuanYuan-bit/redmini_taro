import {get,post} from "../utils/request";
import { getImageUrls,getTagname } from "../utils/util";

export const getHotelsList = async()=>{
    const url = `/hotel/list`;
    try {
      const { data } = await get(url);
      if(data.code === 0)
      {
        let hotels = data.data;
        let new_hotels = hotels.map((item)=>({
            ...item,
            main_photo:getImageUrls(item.main_photo),
            tag_name:getTagname(item.tag_name)
        }))
        return new_hotels;
      }
      return data;
    } catch (error) {
      console.log(error);
    }
}