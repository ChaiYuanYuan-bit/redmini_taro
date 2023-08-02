import { View, Swiper, SwiperItem, Image, Text,ScrollView } from "@tarojs/components";
import React, { useEffect, useState } from "react";
import { Skeleton,Empty } from "@taroify/core";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { DEFAULT_PARAMS,REQUEST_STATUS,lorem_long } from "../../constants";
import { queryString,formatParams,dateFomatter_line } from "../../utils/util";
import { getHotelsList } from "../../services/hotel";
import Card from "../../components/Card/Card";
import HotelCard from "../../components/HotelCard/HotelCard"
import Diverder from '../../components/Divider/Divider'
import arrowRight from '../../assets/images/arrow-right.svg'
import hotelBg from '../../assets/images/hotel.jpg';
import Container from '../../components/Layout/Container/Container'
import Navbar from '../../components/Layout/Navbar/Navbar'
import Content from '../../components/Layout/Content/Content'
import Footer from '../../components/Layout/Footer/Footer'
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
    if(status===REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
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
            {/* <View className="home-recommend-card">
              <Image
                className="home-recommend-card_image"
                src={item?.main_photo?.[0]}
                mode="scaleToFill"
              />
              <View className="home-recommend-card_overlay"></View>
              <View className="home-recommend-card_title">
                <Text className="text">{item?.hotel_name}</Text>
              </View>
            </View> */}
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
    <Container>
      <Navbar>标题栏</Navbar>
    </Container>
  );
  // return (
  //   <View className="home-container">
  //     <ScrollView className="home-content" scrollY={true}>
  //       <View className="home-content-inner">
  //       <View className="home-top-container">
  //       <Card className="search-area-wrap">
  //         <View className="hotel-search-wrap">
  //           <View className="hotel-search-row">
  //             <View className="hotel-search-title text-city">城市</View>
  //             <View
  //               className="hotel-search-selected hotel-pos-filter-selected"
  //               onTap={goToAreaPicker}
  //             >
  //               <View className="text-pos">{searchParams.city}</View>
  //             </View>
  //             <View className="hotel-pos-filter-posbtn">
  //               <Image
  //                 style={{ width: "20rpx", height: "20rpx" }}
  //                 src="../../assets/images/location_black.svg"
  //               ></Image>
  //               <View className="pos-text">定位</View>
  //             </View>
  //           </View>
  //           <Diverder style={{marginBottom:'30rpx'}}/>
  //           <View className="hotel-search-row">
  //             <View className="hotel-search-title text-date">入住日期</View>
  //             <View className="hotel-search-date" onTap={goToDatePicker}>
  //               <View className="hotel-search-selected ">
  //                 {searchParams.checkIn}
  //               </View>
  //               <View className="hotel-search-selected hotel-search-date-line"></View>
  //               <View className="hotel-search-selected ">
  //                 {searchParams.checkOut}
  //               </View>
  //             </View>
  //           </View>
  //           <Diverder style={{marginBottom:'30rpx'}}/>
  //           <View className="hotel-search-btn-wrap">
  //             <View
  //               onClick={goToHotels}
  //               className="hotel-search-btn"
  //               hoverClass="hotel-search-btn-hover"
  //               hoverStayTime="200"
  //             >
  //               <Text>搜索酒店</Text>
  //             </View>
  //           </View>
  //         </View>
  //       </Card>
  //       {/* <View className="search-area-wrap">
  //         <View className="hotel-search-wrap">
  //           <View className="hotel-search-row">
  //             <View className="hotel-search-title text-city">城市</View>
  //             <View
  //               className="hotel-search-selected hotel-pos-filter-selected"
  //               onTap={goToAreaPicker}
  //             >
  //               <View className="text-pos">{searchParams.city}</View>
  //             </View>
  //             <View className="hotel-pos-filter-posbtn">
  //               <Image
  //                 style={{ width: "20rpx", height: "20rpx" }}
  //                 src="../../assets/images/location_black.svg"
  //               ></Image>
  //               <View className="pos-text">定位</View>
  //             </View>
  //           </View>
  //           <View className="hotel-search-row">
  //             <View className="hotel-search-title text-date">入住日期</View>
  //             <View className="hotel-search-date" onTap={goToDatePicker}>
  //               <View className="hotel-search-selected ">
  //                 {searchParams.checkIn}
  //               </View>
  //               <View className="hotel-search-selected hotel-search-date-line"></View>
  //               <View className="hotel-search-selected ">
  //                 {searchParams.checkOut}
  //               </View>
  //             </View>
  //           </View>
  //           <View className="hotel-search-row">
  //             <View className="hotel-search-title text-room">选择房间</View>
  //             <View
  //               className="hotel-search-room hotel-search-selected"
  //               onTap={goToRoomPicker}
  //             >
  //               <View>
  //                 {searchParams.rooms} 客房,{" "}
  //                 {searchParams.adult + searchParams.child} 客人
  //               </View>
  //             </View>
  //           </View>
  //           <View className="hotel-search-btn-wrap">
  //             <View
  //               onClick={goToHotels}
  //               className="hotel-search-btn"
  //               hoverClass="hotel-search-btn-hover"
  //               hoverStayTime="200"
  //             >
  //               <Text>搜索酒店</Text>
  //             </View>
  //           </View>
  //         </View>
  //       </View> */}
  //       <View className="top-bg-area-wrap">
  //         <View className="top-bg-overlay" />
  //         <Image
  //           className="top-bg"
  //           src={hotelBg}
  //         />
  //       </View>
  //     </View>
  //     <View className="home-recommend-container">
  //       <View className="home-recommend-container-header">
  //         <text className="title">为您推荐的酒店</text>
  //         <View
  //           className="more-wrap"
  //           hoverClass="more-wrap-hover"
  //           hoverStayTime="200"
  //           onTap={goToHotels}
  //         >
  //           <Text>查看更多</Text>
  //           <Image src={arrowRight} className="arrow"/>
  //         </View>
  //       </View>
  //       {createSwiperItem()}
  //     </View>
  //       </View>
  //     </ScrollView>
  //   </View>
  // );
}
