import { View,Swiper,SwiperItem,Image,Text } from '@tarojs/components'
import React, {useState } from 'react';
import Taro, { useLoad,useDidShow } from '@tarojs/taro';
import { LocationOutlined } from "@taroify/icons"
import { DEFAULT_PARAMS } from '../../constants';
import { dateFomatter,getTodayNextDate,getCity, getDays,queryString} from '../../utils/util';
import { getHotelsList } from '../../services/hotel';
// import "@taroify/icons/index.scss"
// import "@taroify/core/index.scss"
import './index.scss'

export default function Index() {
  const [searchParams,setSearchParams] = useState({})
  const [hotels, setHotels] = useState([]);
  const [recommend,setRecomend] = useState([]);
  const [currentSwiper, setCurrentSwiper] = useState(0);

  useLoad(async () => {
    setSearchParams(DEFAULT_PARAMS);
    try{
      const data = await getHotelsList()||[];
      setHotels(data);
      if(data.length>5)
      {
        setRecomend(data.slice(0,5));
      }
      else{
        setRecomend(data);
      }
    }
    catch(error){
      console.log(error.message)
    }
  })

  useDidShow(()=>{
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let {province,city,new_inDate,new_outDate,new_rooms,new_adult,new_child} = currPage.data;
    setSearchParams({
      area:[province?province:searchParams.area[0],city?city:searchParams.area[0]],
      city:city?getCity([province,city]):searchParams.city,
      rooms:parseInt(new_rooms)>=0?parseInt(new_rooms):searchParams.rooms,
      adult:parseInt(new_adult)>=0?parseInt(new_adult):searchParams.adult,
      child:parseInt(new_child)>=0?parseInt(new_child):searchParams.child,
      checkIn:dateFomatter(new_inDate?new_inDate:searchParams.inDate),
      checkOut:dateFomatter(new_outDate?new_outDate:searchParams.outDate),
      inDate:new_inDate?new_inDate:searchParams.inDate,
      outDate:new_outDate?new_outDate:searchParams.outDate
    })
  })

  const goToHotels = () => {
    const params = {
      // area:city,
      city:searchParams.city,
      checkIn:searchParams.checkIn,
      checkOut:searchParams.checkOut,
      adult:searchParams.adult,
      rooms:searchParams.rooms,
      child:searchParams.child
    };
    Taro.navigateTo({ url: '/pages/hotels/index'+ queryString(searchParams)})
  }

  const goToAreaPicker = ()=>{
    Taro.navigateTo({url:'/pages/areaPicker/index'+queryString({province:searchParams.area[0],city:searchParams.area[1]})})
  }

  const goToDatePicker = ()=>{
    Taro.navigateTo({url:'/pages/datePicker/index'+queryString({inDate:searchParams.inDate,outDate:searchParams.outDate})})
  }

  const goToRoomPicker = () => {
    Taro.navigateTo({url:'/pages/roomPicker/index'+queryString({rooms:searchParams.rooms,adult:searchParams.adult,child:searchParams.child})})
  }
  
  const goToRooms = (item)=>{
    Taro.navigateTo({url:'/pages/details/index'+queryString({rooms:searchParams.rooms,adult:searchParams.adult,child:searchParams.child})})
  }


  return (
    <View>
      <View className="home-top-container">
        <View className="search-area-wrap">
          <View className="hotel-search-wrap">
            <View className="hotel-search-row">
              <View className="hotel-search-title text-city">城市</View>
              <View className="hotel-search-selected hotel-pos-filter-selected" 
              onTap={goToAreaPicker}>
                <View className="text-pos">{searchParams.city}</View>
              </View>
              <View className="hotel-pos-filter-posbtn">
                <LocationOutlined />
                <View className="pos-text">定位</View>
              </View>

            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-date">入住日期</View>
              <View className="hotel-search-date" onTap={goToDatePicker}>
                <View className="hotel-search-selected ">{searchParams.checkIn}</View>
                <View className="hotel-search-selected hotel-search-date-line"></View>
                <View className="hotel-search-selected ">{searchParams.checkOut}</View>
              </View>
            </View>
            <View className="hotel-search-row">
              <View className="hotel-search-title text-room">选择房间</View>
              <View className="hotel-search-room hotel-search-selected" onTap={goToRoomPicker}>
                <View>{searchParams.rooms} 客房, {searchParams.adult + searchParams.child} 客人</View>
              </View>
            </View>
            <View className="hotel-search-btn-wrap">
              <View
                onClick={goToHotels}
                className="hotel-search-btn"
                hoverClass='hotel-search-btn-hover' 
                hoverStayTime="200">
                <Text>搜索酒店</Text>
              </View>
            </View>
          </View>
        </View>
        <View className="top-bg-area-wrap">
          <View className="top-bg-overlay" />
          <Image
          className='top-bg'
              src="https://cdn.pixabay.com/photo/2023/05/15/09/18/iceberg-7994536_1280.jpg"
            />
        </View>
      </View>
      {recommend.length>0?( <View className="home-recommend-container">
        <View className="home-recommend-container-header">
          <text className="title">为您推荐的酒店</text>
          <View className="more-wrap" hoverClass="more-wrap-hover" hoverStayTime="200" onTap={goToHotels}>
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
          <SwiperItem key={item.hotel_id} className="home-recommend-card_swiper-item" onTap={()=>{goToRooms(item)}}>
              <View className="home-recommend-card">
                <Image className="home-recommend-card_image" src={item?.main_photo?.[0]} />
                <View className="home-recommend-card_overlay"></View>
                <View className="home-recommend-card_title">
                  <text>{item?.hotel_name}</text>
                </View>
              </View>
              </SwiperItem>))}
        </Swiper>
      </View>):(<></>)}
     
      {/* </View> */}

      {/* <Popup open={showPos} rounded placement="bottom" onClose={()=>{setShowPos(false)}}>
        <AreaPicker depth={2} onConfirm={(value)=>{handleConfirmAddress(value);setShowPos(false);}}>
          <AreaPicker.Toolbar>
            <AreaPicker.Button>取消</AreaPicker.Button>
            <AreaPicker.Title>标题</AreaPicker.Title>
            <AreaPicker.Button>确认</AreaPicker.Button>
          </AreaPicker.Toolbar>
          <AreaPicker.Columns children={areaList} />
        </AreaPicker>
      </Popup>

       <Popup style={{ height: "80%" }} open={showDatePicker} rounded placement="bottom" onClose={()=>{setShowDatePicker(false)}}>
        <Calendar
          type="range"
          value={date}
          onChange={setDate}
          formatter={dayFormatter}
          onConfirm={(newValue) => {
            setCheckInOut(newValue);
            setShowDatePicker(false);
          }}
        >
          <Calendar.Footer>
            <Calendar.Button type="confirm">确定</Calendar.Button>
          </Calendar.Footer>
        </Calendar>
      </Popup>

      <Popup rounded placement="bottom" style={{ height: "32%" }} open={showRoom} onClose={() => { setShowRoom(false) }}>
        <Cell.Group  inset title='选择客房和宾客' bordered={false}>
          <Cell title="房 间">
            <Stepper shape="circular" size="22" min={1} value={ rooms } onChange={(value)=>{setRooms(value)}} />
          </Cell>
          <Cell  title="成 人">
            <Stepper shape="circular" size="22" min={1} value={adult } onChange={(value)=>{setAdult(value)}}  />
          </Cell>
          <Cell  title="小 孩">
            <Stepper shape="circular" size="22" min={0} onChange={(value)=>{setChild(value)}} />
          </Cell>
        </Cell.Group>
      </Popup> */}

      {/* </View> */}
    </View>
  )
}
