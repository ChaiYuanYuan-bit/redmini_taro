import { View, Text,Swiper,Image,SwiperItem } from '@tarojs/components'
import React, { useState } from 'react';
import Taro, { useLoad } from '@tarojs/taro';
import { LocationOutlined,ArrowRight } from "@taroify/icons"
import { Button, Calendar, Cell, Popup  } from "@taroify/core";
import { dateFomatter,dayFormatter,getTodayNextDay} from '../../utils/util';
import { getHotelsList } from '../../services/hotel';
import { lorem_long } from '../../constants';
// import "@taroify/icons/index.scss"
// import "@taroify/core/index.scss"
import './index.scss'


export default function Index() {
  const [showPos, setShowPos] = useState(false);
  const [showRoom, setShowRoom] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [rooms, setRooms] = useState(1);
  const [child, setChild] = useState(0);
  const [adult, setAdult] = useState(2);
  const [address, setAddress] = useState('上海');
  const [checkin, setCheckIn] = useState(getTodayNextDay()[0]);
  const [checkout, setCheckOut] = useState(getTodayNextDay()[1]);
  const [inDate, setInDate] = useState('');
  const [outDate, setOutDate] = useState('');
  const [areaList, setAreaList] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [recommend,setRecomend] = useState([]);
  const [currentSwiper, setCurrentSwiper] = useState(0);
  const [date, setDate] = useState()
  useLoad(async () => {
    try{
      const data = await getHotelsList();
      setHotels(hotels);
      if(data.length>5)
      {
        setRecomend(data.splice(0,5));
      }
      else{
        setRecomend(data);
      }
      console.log(data)
    }
    catch(error){
      console.log(error.message)
    }
  })
  
  const setCkeckInOut = (dateRange) => {
    if (dateRange.length) {
      const [start, end] = dateRange
      setCheckIn(dateFomatter(start));
      setCheckOut(dateFomatter(end));
    }
    return;
  }

  const goToHotels = () => {
    Taro.navigateTo({ url: '/pages/hotels/index' })
  }

  const handleHotelClick = (item)=>{
    console.log(item)
  }

  return (
    <>
      {/*<View className="home-container">*/}
      {/* <View className="home-content"> */}
      <View className="home-top-container">
        <View className="search-area-wrap">
          <View className="hotel-search-wrap">
            <View className="hotel-search-row">
              <View className="hotel-search-title text-city">城市</View>
              <View className="hotel-search-selected hotel-pos-filter-selected" onTap={() => { setShowPos(true) }}>
                <View className="text-pos">{address}</View>
              </View>
              <View className="hotel-pos-filter-posbtn">
                <LocationOutlined style={{ color: "#fff" }} />
                <View className="pos-text">定位</View>
              </View>

            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-date">入住日期</View>
              <View className="hotel-search-date" onTap={() => {console.log('click'); setShowDatePicker(true) }}>
                <View className="hotel-search-selected ">{checkin}</View>
                <View className="hotel-search-selected hotel-search-date-line"></View>
                <View className="hotel-search-selected ">{checkout}</View>
              </View>
            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-room">选择房间</View>
              <View className="hotel-search-room hotel-search-selected" onTap={() => { setShowRoom(true) }}>
                <View>{rooms} 客房, {adult + child} 客人</View>
              </View>
            </View>
            <View className="hotel-search-btn-wrap">
              <Button
                onClick={goToHotels}
                color="danger"
                block={true}
                shape="round"
                type="info"
                className="hotel-search-btn">
                搜索酒店
              </Button>
            </View>
          </View>
        </View>
        <View className="top-bg-area-wrap">
          <View className="top-bg-overlay" />
          <Image className="top-bg" src="https://cdn.pixabay.com/photo/2023/05/15/09/18/iceberg-7994536_1280.jpg" />
        </View>
      </View>
      <View className="home-recommend-container">
        <View className="home-recommend-container-header">
          <text className="title">为您推荐的酒店</text>
          <View className="more-wrap" hoverClass="more-wrap-hover" hoverStayTime="200" onClick="navToList">
            <text>查看更多</text>
            <text className="arrow">{'>'}</text>
          </View>
        </View>
        <Swiper 
        style="height: 420rpx;marginLeft:6%" 
        lazyRender 
        autoplay={true}
        interval={5000} 
        previousMargin="0"
        nextMargin="120rpx"
        circular
        >
          {recommend?.map((item)=>(
          <SwiperItem key={item.hotel_id} className="home-recommend-card_swiper-item" onClick={(item)=>{handleHotelClick(item)}}>
              <View className="home-recommend-card">
                <Image className="home-recommend-card_image" src={item?.main_photo?.[0]}/>
                <View className="home-recommend-card_overlay"></View>
                <View className="home-recommend-card_title">
                  <text>{item?.hotel_name}</text>
                </View>
              </View>
              </SwiperItem>))}
        </Swiper>
      </View>
      {/* </View> */}

      {/* <Popup close-on-click-overlay show="{{ showPos }}" round position="bottom" custom-style="height: 40%" bind: close="onPosClose" durition="300">
        <van-area area-list="{{ areaList }}" columns-num="{{ 2 }}" title="选择地址" bind: cancel="onPosClose" bind: confirm="onPosConfirm" />
      </Popup> */}
       <Popup style={{ height: "80%" }} open={showDatePicker} rounded placement="bottom" onClose={()=>{setShowDatePicker(false)}}>
        <Calendar
          type="range"
          value={date}
          onChange={setDate}
          formatter={dayFormatter}
          onConfirm={(newValue) => {
            setCkeckInOut(newValue);
            setShowDatePicker(false);
          }}
        >
          <Calendar.Footer>
            <Calendar.Button type="confirm">确定</Calendar.Button>
          </Calendar.Footer>
        </Calendar>
      </Popup>
      {/* <Popup close-on-click-overlay show="{{ showRoom }}" round position="bottom" custom-style="height:40%" bind: close="onRoomClose">
        <Cell.Group custom-className="roomPicker" inset title='选择客房和宾客' border="{{false}}">
          <Cell custom-className="roomPicker_cell" title="房 间">
            <van-stepper data-name='rooms' value="{{ rooms }}" bind: change="onRoomChange" />
          </Cell>
          <Cell custom-className="roomPicker_cell" title="成 人">
            <van-stepper data-name='adult' value="{{ adult }}" bind: change="onRoomChange" />
          </Cell>
          <Cell custom-className="roomPicker_cell" title="小 孩">
            <van-stepper data-name='child' value="{{ child }}" min="0" bind: change="onRoomChange" />
          </Cell>
        </Cell.Group>
      </Popup> */}

      {/* </View> */}
    </>
  )
}
