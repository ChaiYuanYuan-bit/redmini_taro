import { View, Swiper, SwiperItem, Image, Text } from "@tarojs/components";
import React, { useState } from "react";
import { Skeleton,Empty } from "@taroify/core";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Popup  } from "@taroify/core";
import { DEFAULT_PARAMS } from "../../constants";
import { dateFomatter, getCity, queryString } from "../../utils/util";
import { getHotelsList } from "../../services/hotel";
import "./index.scss";

export default function Index() {
  const [searchParams, setSearchParams] = useState({});
  const [hotels, setHotels] = useState([]);
  const [recommend, setRecomend] = useState([]);
  const [status,setStatus] = useState('ok');
  const [currentSwiper, setCurrentSwiper] = useState(0);

  useLoad(async () => {
    setSearchParams(DEFAULT_PARAMS);
    try {
      if(status == 'loading')return;
      setStatus('loading');
      const data = (await getHotelsList()) || [];
      setHotels(data);
      // if (data.length > 5) {
      //   setRecomend(data.slice(0, 5));
      // } else {
      //   setRecomend(data);
      // }
      setRecomend(data);
      setStatus('ok');
    } catch (error) {
      setTimeout(()=>{setStatus('error');},2000)
      console.log(error);
    }
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let {
      province,
      city,
      new_inDate,
      new_outDate,
      new_rooms,
      new_adult,
      new_child,
    } = currPage.data;
    setSearchParams({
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
    });
  });

  const goToHotels = () => {
    const params = {
      // area:city,
      city: searchParams.city,
      checkIn: searchParams.checkIn,
      checkOut: searchParams.checkOut,
      adult: searchParams.adult,
      rooms: searchParams.rooms,
      child: searchParams.child,
    };
    Taro.navigateTo({ url: "/pages/hotels/index" + queryString(searchParams) });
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

  const goToRooms = (item) => {
    Taro.navigateTo({
      url:
        "/pages/details/index" +
        queryString({
          rooms: searchParams.rooms,
          adult: searchParams.adult,
          child: searchParams.child,
        }),
    });
  };
  
  const createSwiperItem = () =>{
    //swipper 中的key必须要，否则会导致swippper不切换
    switch(status)
    {
      case 'ok':return (<Swiper
        style={{height: '420rpx',marginLeft:'6%',boxSizing:'border-box',width:'100%'}}
        key={'ok'}
        lazyRender
        autoplay={true}
        interval={5000}
        previousMargin="0"
        nextMargin="120rpx"
        vertical={false}
        circular
      >
        {recommend.map((item) => (
          <SwiperItem
            key={item.hotel_id}
            className="home-recommend-card_swiper-item"
            onTap={() => {
              goToRooms(item);
            }}
          >
            <View className="home-recommend-card">
              <Image
                className="home-recommend-card_image"
                src={item?.main_photo?.[0]}
                mode="scaleToFill"
              />
              <View className="home-recommend-card_overlay"></View>
              <View className="home-recommend-card_title">
                <Text className="text">{item?.hotel_name}</Text>
              </View>
            </View>
          </SwiperItem>
        ))}
      </Swiper>);
      case 'loading':return (<Swiper
        style={{height: '420rpx',marginLeft:'6%',boxSizing:'border-box'}}
        lazyRender
        autoplay={false}
        previousMargin="0"
        nextMargin="120rpx"
        key={'loading'}
        circular
      >
        {new Array(5).fill(1).map((item, index) => (
          <SwiperItem
            key={index}
            className="home-recommend-card_swiper-item"
          >
            <View className="home-recommend-card">
              <View className="home-recommend-card_image">
                <Skeleton
                  animation="wave"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
              <View className="home-recommend-card_title">
                <Skeleton
                  animation="wave"
                  style={{ width: "35%", height: "50%" }}
                />
              </View>
            </View>
          </SwiperItem>
        ))}
      </Swiper>);
      case 'error':return (<Empty>
        <Empty.Image src="network" />
        <Empty.Description>网络错误</Empty.Description>
      </Empty>);
    }
  }

  return (
    <View>
      <Popup open>内容</Popup>
      <View className="home-top-container">
        <View className="search-area-wrap">
          <View className="hotel-search-wrap">
            <View className="hotel-search-row">
              <View className="hotel-search-title text-city">城市</View>
              <View
                className="hotel-search-selected hotel-pos-filter-selected"
                onTap={goToAreaPicker}
              >
                <View className="text-pos">{searchParams.city}</View>
              </View>
              <View className="hotel-pos-filter-posbtn">
                <Image
                  style={{ width: "20rpx", height: "20rpx" }}
                  src="../../assets/images/location_black.svg"
                ></Image>
                <View className="pos-text">定位</View>
              </View>
            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-date">入住日期</View>
              <View className="hotel-search-date" onTap={goToDatePicker}>
                <View className="hotel-search-selected ">
                  {searchParams.checkIn}
                </View>
                <View className="hotel-search-selected hotel-search-date-line"></View>
                <View className="hotel-search-selected ">
                  {searchParams.checkOut}
                </View>
              </View>
            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-room">选择房间</View>
              <View
                className="hotel-search-room hotel-search-selected"
                onTap={goToRoomPicker}
              >
                <View>
                  {searchParams.rooms} 客房,{" "}
                  {searchParams.adult + searchParams.child} 客人
                </View>
              </View>
            </View>
            <View className="hotel-search-btn-wrap">
              <View
                onClick={goToHotels}
                className="hotel-search-btn"
                hoverClass="hotel-search-btn-hover"
                hoverStayTime="200"
              >
                <Text>搜索酒店</Text>
              </View>
            </View>
          </View>
        </View>
        <View className="top-bg-area-wrap">
          <View className="top-bg-overlay" />
          <Image
            className="top-bg"
            src="https://cdn.pixabay.com/photo/2023/05/15/09/18/iceberg-7994536_1280.jpg"
          />
        </View>
      </View>
      <View className="home-recommend-container">
        <View className="home-recommend-container-header">
          <text className="title">为您推荐的酒店</text>
          <View
            className="more-wrap"
            hoverClass="more-wrap-hover"
            hoverStayTime="200"
            onTap={goToHotels}
          >
            <text>查看更多</text>
            <text className="arrow">{">"}</text>
          </View>
        </View>
        {createSwiperItem()}
        {/* <Swiper
        style={{height: '420rpx',marginLeft:'6%',boxSizing:'border-box'}}
        lazyRender
        autoplay={true}
        interval={5000}
        previousMargin="0"
        nextMargin="120rpx"
        vertical={false}
        circular
      >
        {recommend.map((item) => (
          <SwiperItem
            key={item.hotel_id}
            className="home-recommend-card_swiper-item"
            onTap={() => {
              goToRooms(item);
            }}
          >
            <View className="home-recommend-card">
              <Image
                className="home-recommend-card_image"
                src={item?.main_photo?.[0]}
              />
              <View className="home-recommend-card_overlay"></View>
              <View className="home-recommend-card_title">
                <Text className="text">{item?.city_name}{'\t\t'}{item?.hotel_name}</Text>
              </View>
            </View>
          </SwiperItem>
        ))}
      </Swiper> */}
      </View>
    </View>
  );
}
