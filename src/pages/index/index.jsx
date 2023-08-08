import { View, Swiper, SwiperItem, Image, Text,ScrollView } from "@tarojs/components";
import React, { useEffect, useState } from "react";
import { Empty } from "@taroify/core";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { DEFAULT_PARAMS,REQUEST_STATUS,lorem_long } from "../../constants";
import { queryString,formatParams,dateFomatter_line, getDays, getWeek, dateFomatter_line_mmdd } from "../../utils/util";
import { getHotelsList } from "../../services/hotel";
import HotelCard from "../../components/HotelCard/HotelCard"
import Card from "../../components/Card/Card";
import Diverder from '../../components/Divider/Divider'
import searchIcon from '../../assets/images/search.svg'
import locationIcon from '../../assets/images/location-line.svg'
import arrowRight from '../../assets/images/arrow-right.svg'
import hotelBg from '../../assets/images/hotel.jpg';
import "./index.scss";

export default function Index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [recommend, setRecomend] = useState([]);
  const [status,setStatus] = useState(REQUEST_STATUS.INIT);
  const [searchFlag,setSearchFlag] = useState(false);

  useLoad(async () => {
    setSearchFlag(true);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    if (update) {
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      setSearchFlag(true);
      currPage.setData({update:false});
    }
  });

  useEffect(()=>{
    if(searchFlag)
    {
      loadRecommendHotel(status,setStatus);
      setSearchFlag(false);
    }
  },[searchFlag])

  const loadRecommendHotel = async (status,setStatus) => {
    try {
      if(!status||!setStatus)return;
      if(status===REQUEST_STATUS.LOADING) return;
      setStatus(REQUEST_STATUS.LOADING);
      if(status == 'loading')return;
      let data = {
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms
      }
      let hotel_list = (await getHotelsList(data)) || [];
      setRecomend(hotel_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setTimeout(()=>{setStatus(REQUEST_STATUS.ERROR);},2000)
      console.log(error);
    }
  }
  

  const goToHotels = () => {
    Taro.navigateTo({ url: "/pages/hotels/index" + queryString(searchParams) });
  };

  const goToAreaPicker = () => {
    Taro.navigateTo({
      url:
        "/pages/areaPicker/index"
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

  const goToRooms = (item) => {
    Taro.navigateTo({
      url:
        "/pages/hotels/detail/index" +
        queryString({
          hotel_id:item.hotel_id,
          ...searchParams
        }),
    });
  };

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
  
  const createSwiperItem = () =>{
    //swipper 中的key必须要，否则会导致swippper不切换
    if(status === REQUEST_STATUS.OK)
    {
      return (<Swiper
        style={{height: '680rpx',marginLeft:'20rpx',boxSizing:'border-box',width:'100%'}}
        key={'ok'}
        lazyRender
        autoplay={true}
        interval={5000}
        previousMargin="0"
        nextMargin="50rpx"
        vertical={false}
        circular
      >
        {recommend.map((item) => (
          <SwiperItem
            key={item.hotel_id}
            className="home-recommend-card_swiper-item"
          >
            <HotelCard className="home-recommend-card" HotelInfo={item} goToRooms={goToRooms} onLocationTap={onLocationTap} key={item.hotel_id} />
          </SwiperItem>
        ))}
      </Swiper>);
    }
    else if(status === REQUEST_STATUS.INIT || status === REQUEST_STATUS.LOADING){
      return (<Swiper
        style={{height: '680rpx',marginLeft:'20rpx',boxSizing:'border-box',width:'100%'}}
        lazyRender
        autoplay={false}
        previousMargin="0"
        nextMargin="50rpx"
        key={'loading'}
        circular
      >
        {new Array(5).fill(1).map((item, index) => (
          <SwiperItem
            key={index}
            className="home-recommend-card_swiper-item"
          >
            <HotelCard status={status}/>
          </SwiperItem>
        ))}
      </Swiper>);
    }
    else
      {
        return (<Empty>
          <Empty.Image src="network" />
          <Empty.Description>网络错误</Empty.Description>
        </Empty>);
      }
  }
  return (
    <View className="home-container">
      <ScrollView className="home-content" scrollY={true}>
        <View className="home-content-inner">
        <View className="home-top-container">
        <Card className="search-area-wrap">
          <View className="hotel-search-wrap">
            <View className="hotel-search-row">
              <View className="city-wrap"onTap={goToAreaPicker}>
                <Image className="pic" src={locationIcon} mode="scaleToFill"/>
                {searchParams.city_name?decodeURI(searchParams.city_name):'全部'}
              </View>
              <View className="line"></View>
              <View className="hotel-search-selected hotel-pos-filter-selected">
                  <Text className="text">{searchParams.search?<Text>{addr}</Text>:<Text className='replace'>搜索酒店</Text>}</Text>
                  <Image className="pic" src={searchIcon} mode="scaleToFill"/>
              </View>
            </View>
            <Diverder style={{marginBottom:'30rpx'}}/>
            <View className="hotel-search-row">
              <View className="date-area" onTap={goToDatePicker}>
                <View className="check-text">
                  <Text className="date">{dateFomatter_line_mmdd(searchParams.inDate)}</Text>
                  <Text className="desp">{getWeek(searchParams.inDate)}</Text>
                </View>
                <View className="days">共{getDays([searchParams.outDate,searchParams.inDate])}晚</View>
                <View className="check-text">
                  <Text className="date">{dateFomatter_line_mmdd(searchParams.outDate)}</Text>
                  <Text className="desp">{getWeek(searchParams.outDate)}</Text>
                </View>
              </View>
            </View>
            <Diverder style={{marginBottom:'30rpx'}}/>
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
        </Card>
        <View className="top-bg-area-wrap">
          <View className="top-bg-overlay" />
          <Image
            className="top-bg"
            src={hotelBg}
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
            <Text>查看更多</Text>
            <Image src={arrowRight} className="arrow"/>
          </View>
        </View>
        {createSwiperItem()}
      </View>
        </View>
      </ScrollView>
    </View>
  );
}
