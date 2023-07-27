import React, { useState, useEffect } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View,Swiper,SwiperItem,Image, Text, ScrollView,} from "@tarojs/components";
import { Tag, Rate, Popup } from "@taroify/core";
import { DEFAULT_PARAMS, REQUEST_STATUS } from "../../../constants";
import { handleParams, throttle, queryString, formatParams, debounce, getDays, dateFomatter_line} from "../../../utils/util";
import { getRooms, getHotelDetail } from "../../../services/hotel";
import RoomCard from "../../../components/RoomCard/RoomCard";
import LoadingPage from "../../../components/LoadingPage/LoadingPage";
import Days from '../../../components/ICON/Days/Days'
import "./index.scss";

export default function index() {
  let pages = Taro.getCurrentPages(); // 获取当前的页面栈
  let prevPage = pages[pages.length - 2]; //  获取上一页面
  const params = Taro.getCurrentInstance().router.params;
  const [hotelId,setHotelId] = useState('');
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotelDetail, setHotelDetail] = useState({});
  const [mainPic, setMainPic] = useState([]);
  const [tags, setTags] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [roomOpen, setRoomOpen] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [policyOpen, setPolicyOpen] = useState(false);
  const [currentPicId, setCurrentPicId] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [roomStatus,setRoomStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate,setNeedUpdate] = useState(false);

  const navBack = () => {
    Taro.navigateBack({
      delta: 1,
    });
  };

  useLoad(async () => {
    setSearchParams(handleParams(params, searchParams));
    setHotelId(params.hotel_id);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    console.log('needupdate', update);
    if (update) {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      currPage.setData({update:false});
    }
  });

  useEffect(()=>{
    if(hotelId!=='')
    {
      loadHotelDetail(pageStatus, setPageStatus);
      loadRooms(roomStatus,setRoomStatus);
    }
  },[hotelId])

  useEffect(()=>{
    if(needUpdate)
    {
      loadRooms(roomStatus,setRoomStatus);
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
  },[needUpdate])

  const loadHotelDetail = async(status, setStatus)=>{
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        hotel_id:hotelId,
        checkin:dateFomatter_line(searchParams.inDate),
        checkout:dateFomatter_line(searchParams.outDate),
        room_cnt:searchParams.rooms
      }
      const hotel = (await getHotelDetail(data)) || {};
      const temp_tage = hotel.tag_name;
      if (temp_tage.length > 3) setTags(temp_tage.splice(0, 3));
      else setTags(temp_tage);
      setHotelDetail(hotel);
      setMainPic(hotel.main_photo);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
    }
  }

  const loadRooms = async(status, setStatus)=>{
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      const rooms = (await getRooms(hotelId)) || [];
      setRooms(rooms);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
    }
  }

  // const loadDetails = async (status, setStatus) => {
  //   if (status === REQUEST_STATUS.LOADING) return;
  //   setStatus(REQUEST_STATUS.LOADING);
  //   try {
  //     const hotel = (await getOneHotel(hotelId)) || {};
  //     const rooms = (await getRooms(hotelId)) || [];
  //     const temp_tage = hotel.tag_name;
  //     if (temp_tage.length > 3) setTags(temp_tage.splice(0, 3));
  //     else setTags(temp_tage);
  //     setHotelDetail(hotel);
  //     setMainPic(hotel.main_photo);
  //     setRooms(rooms);
  //     setStatus(REQUEST_STATUS.OK);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const previewImage = () => {
    Taro.previewImage({
      current: mainPic[currentPicId],
      urls: mainPic,
    });
  };

  const onLocationTap = () => {
    Taro.navigateTo({
      url: '/pages/map/index' + queryString(
        {
          latitude:hotelDetail.latitude,
          longitude:hotelDetail.longitude,
          address:hotelDetail.address,
          name:hotelDetail.hotel_name
        })
    });
  }

  const goToDatePicker = () => {
    Taro.navigateTo({
      url:
        "/pages/datePicker/index" +
        queryString({
          inDate: searchParams.inDate,
          outDate: searchParams.outDate,
          hotelId: hotelId,
        }),
    });
  };

  const changeNavBarOpacity = (event) => {
    try {
      let scrollY = event.target.scrollTop * 1;
      let top_max = 200;
      let top_min = 80;
      if (scrollY >= top_max && opacity < 1) {
        setOpacity(1);
      } else if (scrollY >= top_min) {
        setOpacity(scrollY / top_max);
      } else {
        setOpacity(0);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const createNavBar = () => {
    if (pageStatus === REQUEST_STATUS.LOADING) {
      return (
        <>
          <Image
            className="back-btn"
            src="../../../assets/images/back1.svg"
            mode="scaleToFill"
            onTap={debounce(navBack, 200)}
          />
          <View className="header-wraper">
            {" "}
            <Text className="title">酒店详情</Text>
          </View>
        </>
      );
    } else {
      return (
        <>
          <Image
            className="back-btn"
            style={{ filter: `invert(${1 - opacity})` }}
            src="../../../assets/images/back1.svg"
            mode="scaleToFill"
            onTap={debounce(navBack, 200)}
          />
          <View
            className="back-btn-wraper"
            style={{ opacity: 1 - opacity }}
          ></View>
          <View className="header-wraper" style={{ opacity }}>
            {" "}
            <Text className="title">酒店详情</Text>
          </View>
        </>
      );
    }
  };

  const createRoomCards = () => {
    if(roomStatus === REQUEST_STATUS.LOADING || roomStatus === REQUEST_STATUS.INIT)
    {
      return new Array(9).fill(1).map((_,index)=>(
        <View className="card-wrap" key={index}>
        <RoomCard
            roomStatus={REQUEST_STATUS.LOADING}
          />
      </View>
      ))
    }
    else if(roomStatus === REQUEST_STATUS.OK){
      return rooms.map((item,index) => (
        <View className="card-wrap" key={item.id}>
          <RoomCard
            defaultOpen={index===0?true:false}
            hotelInfo = {hotelDetail}
            roomStatus={roomStatus}
            roomInfo={item}
            setRoomOpen={setRoomOpen}
            setRoomId={setRoomId}
            searchParams={searchParams}
          />
        </View>
      ));
    }
    
  };

  const createPolicyDetail = (lines) => {
    if (!lines || lines.length == 0) return <></>;
    return lines.map((item) => (
      <View key={item} className="policy-detail">
        <Text className="policy-dot">·</Text> {item}
      </View>
    ));
  };

  const createRoomDetail = (rooms) => {
    if (!rooms || rooms.length == 0 || roomId == "") return <></>;
    let room = rooms.find((item) => {
      return item.room_id == roomId;
    });
    if (!room) return <></>;
    if (!room.room_info || room.room_info.length == 0) return <></>;
    return room.room_info.map((item) => (
      <View key={item} className="policy-detail">
        <Text className="policy-dot">·</Text> {item}
      </View>
    ));
  };

  return (
    <>
      <View className="detail-page">
        <View className="detail-page-header">{createNavBar()}</View>
        {pageStatus === REQUEST_STATUS.INIT ||pageStatus === REQUEST_STATUS.LOADING? (
          <LoadingPage />
        ) : (
          <>
            <ScrollView
              className="detail-page-scroll-area"
              scrollY={!roomOpen}
              onScroll={throttle(changeNavBarOpacity, 50)}
            >
              <View className="detail-top-pic-area">
                <View className="detail-top-pic-wrap">
                  <Swiper
                    current={currentPicId}
                    style={{ height: "100%", width: "100%" }}
                    autoplay
                    interval={5000}
                    circular
                    onChange={(event) => {
                      setCurrentPicId(event.detail.current * 1);
                    }}
                  >
                    {mainPic.length > 0 ? (
                      mainPic.map((item) => (
                        <SwiperItem
                          className="image-wrap"
                          key={item}
                          onTap={previewImage}
                        >
                          {/* <View className="image-overlay"></View> */}
                          <Image src={item}></Image>
                        </SwiperItem>
                      ))
                    ) : (
                      <SwiperItem>
                        <View className="image-wrap">loading</View>
                      </SwiperItem>
                    )}
                  </Swiper>
                  <View className="image-total">
                    <Text>{currentPicId + 1}/{mainPic.length}</Text>
                  </View>
                </View>
              </View>
              <View className="detail-bottom-hotelinfo-area">
                <View className="detail-bottom-hotelinfo-title-area">
                  <View className="title">
                    <View>{hotelDetail?.hotel_name}</View>
                  </View>
                  {/* <View className="score-area">
              <View className="score-text">
                <Text className="score">{hotelDetail?.overall_score}</Text>
                <Text>/5</Text>
              </View>
              <Rate
                value={hotelDetail?.overall_score*1}
                style={{backgroundColor:'black'}}
                size="25rpx"
                count= {5}
                // gutter={5rpx}
                readonly
                allow-half
                onChange="onChange"
              />
            </View> */}
                  {tags.length > 0 ? (
                    <View className="tips-area" key={index}>
                      {tags.map((item) => (
                        <View className="tag-wrap">
                          <Tag
                            // shape="rounded"
                            style={{
                              backgroundColor: "#ff2442",
                              color: "white",
                            }}
                          >
                            {item}
                          </Tag>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <></>
                  )}
                  <View className="addr" onTap={onLocationTap}>
                    <Image
                      style={{
                        width: "30rpx",
                        height: "30rpx",
                        marginRight: "20rpx",
                      }}
                      src="../../../assets/images/location.svg"
                    ></Image>
                    {`${hotelDetail?.city_name} ${hotelDetail.address}`}
                  </View>
                  <View className="hotel-features">
                    <View className="opentime">
                      <Image
                        style={{
                          width: "30rpx",
                          height: "30rpx",
                          marginRight: "20rpx",
                        }}
                        src="../../../assets/images/homepage_fill.svg"
                      ></Image>
                      <Text>创建于{hotelDetail.open_time}</Text>
                    </View>
                    <View
                      className="hotel-features-text"
                      hoverClass="hotel-features-text-hover"
                      hoverStayTime={200}
                      onTap={() => {
                        setPolicyOpen(true);
                      }}
                    >
                      酒店政策/详情 {">"}
                    </View>
                  </View>
                </View>
                <View className="detail-guest-info-wrap" onTap={goToDatePicker}>
                  <View className="detail-guest-info">
                    <View className="checkin">
                      <Image
                        src="../../../assets/images/time.svg"
                        style={{
                          height: "30rpx",
                          width: "30rpx",
                          marginRight: "10rpx",
                        }}
                      />
                      <Text className="small-text">入住</Text>
                      {searchParams.checkIn}
                    </View>
                    {/* <Image
                      style={{
                        height: "30rpx",
                        width: "50rpx",
                        marginRight: "10rpx",
                        marginLeft: "-10rpx",
                      }}
                      src="../../../assets/images/line.svg"
                    /> */}
                    <Days className="days">{getDays([searchParams.inDate, searchParams.outDate])}晚</Days>
                    <View className="checkin">
                      <Text className="small-text">离店</Text>{" "}
                      {searchParams.checkOut}
                    </View>
                  </View>
                </View>
                <View className="detail-rooms-area">{createRoomCards()}</View>
              </View>
            </ScrollView>
          </>
        )}
      </View>
      <Popup
        closeable={true}
        open={roomOpen}
        placement="bottom"
        rounded
        style={{ height: "80%" }}
        onClose={setRoomOpen}
      >
        <View className="policy-container">
          <View className="policy-title">房间介绍</View>
          {createRoomDetail(rooms)}
        </View>
      </Popup>
      <Popup
        closeable={true}
        open={policyOpen}
        placement="bottom"
        rounded
        style={{ height: "80%" }}
        onClose={setPolicyOpen}
      >
        <View className="policy-container">
          <View className="policy-container">
            <View className="policy-title">酒店介绍</View>
            {createPolicyDetail(hotelDetail.hotel_intro)}
            <View className="policy-title">酒店设施</View>
            {createPolicyDetail(hotelDetail.hotel_facility)}
            <View className="policy-title">温馨提示</View>
            {createPolicyDetail(hotelDetail.hotel_notice)}
          </View>
        </View>
      </Popup>
    </>
  );
}
