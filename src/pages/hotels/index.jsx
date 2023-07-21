import React, { useEffect, useState } from "react";
import Taro, { useLoad, useDidShow} from "@tarojs/taro";
import { View, Image,ScrollView,Text } from "@tarojs/components";
import { DEFAULT_PARAMS,REQUEST_STATUS } from "../../constants";
import { getHotelsList } from "../../services/hotel";
import { queryString, handleParams,formatParams } from "../../utils/util";
import Card from '../../components/Card/Card'
import Divider from "../../components/Divider/Divider";
import Loading from '../../components/ICON/Loading/Loading'
import LoadingPage from '../../components/LoadingPage/LoadingPage'
import Rate from "../../components/Rate/Rate";

import "./index.scss";

export default function index() {
  let pages = Taro.getCurrentPages(); // 获取当前的页面栈
  let prevPage = pages[pages.length - 2]; //  获取上一页面
  const params = Taro.getCurrentInstance().router.params;
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [searchFlag,setSearchFlag] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [pageStatus,setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate,setNeedUpdate] = useState(false);

  useLoad(() => {
    setSearchParams(handleParams(params, searchParams));
    setSearchFlag(true);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update||false;
    console.log('needupdate',update);
    if(update)
    {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams,currPage.data);
      setSearchParams(new_params);
      setSearchFlag(true);
    }
    //刷新列表
  });

  useEffect(()=>{
    if(searchFlag)
    {
      loadHotelList(pageStatus,setPageStatus);
      setSearchFlag(false);
    }
  },[searchFlag])

  useEffect(() => {
    if(needUpdate)
    {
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

  const loadHotelList = async (status,setStatus)=>{
    console.log(searchParams)
    if(status==REQUEST_STATUS.LOADING)
      return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      const data = (await getHotelsList()) || [];
      setHotels(data);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error.message);
      setStatus(REQUEST_STATUS.ERROR);
    }
  }

  const createListInfo = ()=>{
    switch(status)
    {
      case REQUEST_STATUS.LOADING:return(<Divider><Text className="loading-Text" style={{marginRight:'20rpx'}}>加载中</Text><Loading size="30rpx"/></Divider>);
      case REQUEST_STATUS.OK:return(<></>);
      case REQUEST_STATUS.ERROR:return(<Divider><Text className="loading-Text">没有更多酒店啦 🤐</Text></Divider>);
      case REQUEST_STATUS.NOMORE:return(<Divider><Text className="loading-Text">网络错误 🥵</Text></Divider>);
    }
  }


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
      <ScrollView 
      className="list-content" 
      scrollY
      >
        <View className="list-content-inner">
        {
          pageStatus === REQUEST_STATUS.LOADING?<LoadingPage/>:(hotels.map((item, index) => (
            <Card className='hotel-list-card' key={item.hotel_id} onTap={()=>{goToRooms(item);}}>
              <View className="hotel-level"><Text>{item.hotel_level ? item.hotel_level : "性价比高"}</Text></View>
              <Image src={item?.main_photo?.[0]} className="pic"></Image>
              <View className="card-info">
                <View className="title">
                  <Text  style={{marginBottom:'6rpx',marginRight:'10rpx'}}>{item?.hotel_name||''}</Text>
                  <Rate rate={item?.overall_score}/>
                  </View>
                <View className="bottom">
                  <View className="location">
                  <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src='../../assets/images/location.svg'></Image>
                   {item.city_name} ·{" "}{item.address}
                  </View>
                  </View>
              </View>
            </Card>
            // <View
            //   className="card"
            //   onTap={() => {
            //     goToRooms(item);
            //   }}
            //   key={item.hotel_id}
            // >
            //   <Image src={item?.main_photo?.[0]} className="cardImg"></Image>
            //   <View className="cardText">
            //     <View className="cardTitle">{item?.hotel_name}</View>
            //     <View className="info">
            //       <View className="addr">
            //         <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src='../../assets/images/location.svg'></Image>
            //         {item.city_name} ·{" "}{item.address}
            //       </View>
            //       <View className="score">{item.overall_score}</View>
            //     </View>
            //     <View className="cardDetail">
            //       <van-icon name="comment" size="25rpx" /> "
            //       {item.hotel_level ? item.hotel_level : "性价比高"}"
            //     </View>
            //   </View>
            //   {/* <View className="cardBtm">
            //    <View className="cardPrice">
            //      ¥
            //      {item.minPrice}
            //      <text>起</text>
            //    </View>
            //  </View> */}
            // </View>
          )))
        }
         {/* {createListInfo()} */}
        </View>
      </ScrollView>
    </View>
  );
}
