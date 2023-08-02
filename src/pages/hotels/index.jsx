import React, { useEffect, useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Image, ScrollView, Text } from "@tarojs/components";
import { DEFAULT_PARAMS, REQUEST_STATUS } from "../../constants";
import { getHotelsList } from "../../services/hotel";
import { queryString, handleParams, formatParams,dateFomatter_line } from "../../utils/util";
import HotelCard from "../../components/HotelCard/HotelCard";
import Divider from "../../components/Divider/Divider";
import Loading from '../../components/ICON/Loading/Loading'
import LoadingPage from '../../components/LoadingPage/LoadingPage'

import "./index.scss";

export default function index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [searchFlag, setSearchFlag] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate, setNeedUpdate] = useState(false);

  useLoad(() => {
    let params = Taro.getCurrentInstance().router.params;
    setSearchParams(handleParams(params, searchParams));
    setSearchFlag(true);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    if (update) {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      setSearchFlag(true);
      currPage.setData({update:false});
    }
  });

  useEffect(() => {
    if (searchFlag) {
      loadHotelList(pageStatus, setPageStatus);
      setSearchFlag(false);
    }
  }, [searchFlag])

  useEffect(() => {
    let prevPage = Taro.getCurrentPages()[Taro.getCurrentPages().length-2];
    if (needUpdate) {
      prevPage.setData({
        province: searchParams.area[0],
        city: searchParams.area[1],
        new_rooms: searchParams.rooms,
        new_adult: searchParams.adult,
        new_child: searchParams.child,
        new_inDate: searchParams.inDate,
        new_outDate: searchParams.outDate,
      });
      setNeedUpdate(false);
    }
  }, [needUpdate]);

  const loadHotelList = async (status, setStatus) => {
    if (status == REQUEST_STATUS.LOADING)
      return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms
      }
      let hotel_list = (await getHotelsList(data)) || [];
      // console.log(hotel_list)
      setHotels(hotel_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error.message);
      setStatus(REQUEST_STATUS.ERROR);
    }
  }

  const createListInfo = () => {
    switch (status) {
      case REQUEST_STATUS.LOADING: return (<Divider><Text className="loading-Text" style={{ marginRight: '20rpx' }}>加载中</Text><Loading size="30rpx" /></Divider>);
      case REQUEST_STATUS.OK: return (<></>);
      case REQUEST_STATUS.ERROR: return (<Divider><Text className="loading-Text">没有更多酒店啦 🤐</Text></Divider>);
      case REQUEST_STATUS.NOMORE: return (<Divider><Text className="loading-Text">网络错误 🥵</Text></Divider>);
    }
  }

  const onLocationTap = (event, item) => {
    event.stopPropagation();
    Taro.navigateTo({
      url: '/pages/map/index' + queryString(
        {
          latitude: item.latitude,
          longitude: item.longitude,
          address: item.address,
          name: item.hotel_name
        })
    });
  }


  const goToRooms = (item) => {
    Taro.navigateTo({
      url: '/pages/hotels/detail/index' + queryString(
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
        {/* <View className="line"></View>
        <View className="room" onTap={goToRoomPicker}>
          {searchParams.rooms} 客房, {searchParams.adult + searchParams.child}{" "}
          客人
        </View> */}
      </View>
      <ScrollView
        className="list-content"
        scrollY
      >
        <View className="list-content-inner">
          {
            pageStatus === REQUEST_STATUS.LOADING ? <LoadingPage /> : (hotels.map((item, index) => (
              <HotelCard className='list-content-hotels-card' HotelInfo={item} goToRooms={goToRooms} onLocationTap={onLocationTap} key={item.hotel_id} />
            )))
          }
          {/* {createListInfo()} */}
        </View>
      </ScrollView>
    </View>
  );
}
