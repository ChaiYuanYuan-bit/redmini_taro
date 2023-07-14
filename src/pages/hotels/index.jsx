import React, { useEffect, useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Image,ScrollView,Text } from "@tarojs/components";
import { dateFomatter } from "../../utils/util";
import { DEFAULT_PARAMS,REQUEST_STATUS } from "../../constants";
import { getHotelsList } from "../../services/hotel";
import { queryString, handleParams } from "../../utils/util";
import Divider from "../../components/Devider/Divider";
import Loading from '../../components/ICON/Loading/Loading'
import "./index.scss";

export default function index() {
  const params = Taro.getCurrentInstance().router.params;
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotels, setHotels] = useState([]);
  const [status,setStatus] = useState(REQUEST_STATUS.OK);
  let pages = Taro.getCurrentPages(); // 获取当前的页面栈
  let prevPage = pages[pages.length - 2]; //  获取上一页面

  useLoad(async () => {
    setSearchParams(handleParams(params, searchParams));
    // setSearchParams({
    //   area: decodeURI(params.area).split(",") || searchParams.area,
    //   city: decodeURI(params.city) || searchParams.city,
    //   adult: parseInt(params.adult) || searchParams.adult,
    //   child: parseInt(params.child) || searchParams.child,
    //   rooms: parseInt(params.rooms) || searchParams.rooms,
    //   checkIn: params.checkIn || searchParams.checkIn,
    //   checkOut: params.checkOut || searchParams.checkOut,
    //   inDate: params.inDate || searchParams.inDate,
    //   outDate: params.outDate || searchParams.outDate,
    // });
    try {
      if(status==REQUEST_STATUS.LOADING)return;
      setStatus(REQUEST_STATUS.LOADING);
      const data = (await getHotelsList()) || [];
      setHotels(data);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error.message);
      setStatus(REQUEST_STATUS.ERROR);
    }
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let { } = currPage.data;
    const new_params = formatParams(currPage.data);
    setSearchParams(new_params);
    //刷新列表
  });

  const createListInfo = ()=>{
    switch(status)
    {
      case REQUEST_STATUS.LOADING:return(<Divider><Text className="loading-Text" style={{marginRight:'20rpx'}}>加载中</Text><Loading size="30rpx"/></Divider>);
      case REQUEST_STATUS.OK:return(<></>);
      case REQUEST_STATUS.ERROR:return(<Divider><Text className="loading-Text">没有更多酒店啦 🤐</Text></Divider>);
      case REQUEST_STATUS.NOMORE:return(<Divider><Text className="loading-Text">网络错误 🥵</Text></Divider>);
    }
  }

  useEffect(() => {
    prevPage.setData({
      province: searchParams.area[0],
      city: searchParams.area[1],
      new_rooms: searchParams.rooms,
      new_adult: searchParams.adult,
      new_child: searchParams.child,
      new_inDate: searchParams.inDate,
      new_outDate: searchParams.outDate,
    });
  }, [searchParams]);

  const goToRooms = (item) => {
    Taro.navigateTo({
      url: '/pages/details/index' + queryString(
        {
          ...searchParams,
          hotel_id: item.hotel_id
        })
    });
  };

  const goToAreaPicker = () => {
    Taro.navigateTo({
      url:
        "/pages/areaPicker/index" +
        queryString({
          province: searchParams.area[0],
          city: searchParams.area[1],
        }),
    });
  };

  const goToDatePicker = () => {
    Taro.navigateTo({
      url:
        "/pages/datePicker/index" +
        queryString({
          inDate: searchParams.inDate,
          outDate: searchParams.outDate,
        }),
    });
  };

  const goToRoomPicker = () => {
    Taro.navigateTo({
      url:
        "/pages/roomPicker/index" +
        queryString({
          rooms: searchParams.rooms,
          adult: searchParams.adult,
          child: searchParams.child,
        }),
    });
  };

  const formatParams = (data) => {
    const {
      province,
      city,
      new_inDate,
      new_outDate,
      new_rooms,
      new_adult,
      new_child,
    } = data;

    const new_data = {
      area: [
        province ? province : searchParams.area[0],
        city ? city : searchParams.area[0],
      ],
      city: city ? getCity([province, city]) : searchParams.city,
      rooms:
        parseInt(new_rooms) >= 0 ? parseInt(new_rooms) : searchParams.rooms,
      adult:
        parseInt(new_adult) >= 0 ? parseInt(new_adult) : searchParams.adult,
      child:
        parseInt(new_child) >= 0 ? parseInt(new_child) : searchParams.child,
      checkIn: dateFomatter(new_inDate ? new_inDate : searchParams.inDate),
      checkOut: dateFomatter(new_outDate ? new_outDate : searchParams.outDate),
      inDate: new_inDate ? new_inDate : searchParams.inDate,
      outDate: new_outDate ? new_outDate : searchParams.outDate,
    };
    return new_data;
  };
  return (
    <View className="list-container">
      <View className="list-top-info clearfix">
        <View className="address" onTap={goToAreaPicker}>
          {searchParams.city}
        </View>
        <View className="line"></View>
        <View className="date" onTap={goToDatePicker}>
          {searchParams.checkIn} - {searchParams.checkOut}
        </View>
        <View className="line"></View>
        <View className="room" onTap={goToRoomPicker}>
          {searchParams.rooms} 客房, {searchParams.adult + searchParams.child}{" "}
          客人
        </View>
      </View>
      <ScrollView className="list-content" scrollY>
          {hotels.map((item, index) => (
            <View
              className="card"
              onTap={() => {
                goToRooms(item);
              }}
              key={item.hotel_id}
            >
              <Image src={item?.main_photo?.[0]} className="cardImg"></Image>
              <View className="cardText">
                <View className="cardTitle">{item?.hotel_name}</View>
                <View className="info">
                  <View className="addr">
                    <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src='../../assets/images/location.svg'></Image>
                    {item.city_name} ·{" "}{item.address}
                  </View>
                  <View className="score">{item.overall_score}</View>
                </View>
                <View className="cardDetail">
                  <van-icon name="comment" size="25rpx" /> "
                  {item.hotel_level ? item.hotel_level : "性价比高"}"
                </View>
              </View>
              {/* <View className="cardBtm">
               <View className="cardPrice">
                 ¥
                 {item.minPrice}
                 <text>起</text>
               </View>
             </View> */}
            </View>
          ))}
          <Divider custom-className="loadmore" contentPosition="center"> <Text className="loading-Text" style={{marginRight:'20rpx'}}>加载中</Text><Loading size="30rpx"/></Divider>
          {createListInfo()}
      </ScrollView>
    </View>
  );
}
