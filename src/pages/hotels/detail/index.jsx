import React, { useState, useEffect } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Swiper, SwiperItem, Image, Text, ScrollView, } from "@tarojs/components";
import { Tag, Popup } from "@taroify/core";
import { DEFAULT_PARAMS, REQUEST_STATUS } from "../../../constants";
import { handleParams, throttle, queryString, formatParams, debounce, getDays, dateFomatter_line } from "../../../utils/util";
import { getRooms, getHotelDetail } from "../../../services/hotel";
import RoomCard from "../../../components/RoomCard/RoomCard";
import LoadingPage from "../../../components/LoadingPage/LoadingPage";
import Days from "../../../components/ICON/Days/Days";
import hotelIcon from "../../../assets/images/hotel-icon.svg";
import bedIcon from "../../../assets/images/bed.svg";
import guideIcon from "../../../assets/images/guide.svg";
import arrowLeft from "../../../assets/images/back.svg"
import houseIcon from "../../../assets/images/house.svg";
import dotIcon from "../../../assets/images/dot.svg";

import "./index.scss";

export default function index() {
  const [hotelId, setHotelId] = useState("");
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
  const [roomStatus, setRoomStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate, setNeedUpdate] = useState(false);

  useLoad(async () => {
    let params = Taro.getCurrentInstance().router.params;
    setSearchParams(handleParams(params, searchParams));
    setHotelId(params.hotel_id);
  });

  useDidShow(() => {
    console.log("show");
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    console.log("needupdate", update);
    if (update) {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      currPage.setData({ update: false });
    }
  });

  useEffect(() => {
    if (hotelId !== "") {
      loadHotelDetail(pageStatus, setPageStatus);
      loadRooms(roomStatus, setRoomStatus);
    }
  }, [hotelId]);

  useEffect(() => {
    let pages = Taro.getCurrentPages(); // 获取当前的页面栈
    let prevPage = pages[pages.length - 2]; //  获取上一页面
    if (needUpdate) {
      loadRooms(roomStatus, setRoomStatus);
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

  const loadHotelDetail = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        hotel_id: hotelId,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms,
      };
      let hotel = await getHotelDetail(data);
      let temp_tage = hotel.tag_name;
      if (temp_tage.length > 3) setTags(temp_tage.splice(0, 3));
      else setTags(temp_tage);
      setHotelDetail(hotel);
      // setMainPic(hotel.main_photo);
      setMainPic(hotel.main_photo_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
      console.log(error);
    }
  };

  const loadRooms = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        hotel_id: hotelId,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms,
      };
      // console.log(data)
      let rooms = await getRooms(data);
      setRooms(rooms);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
      Taro.showToast({
        title: "加载失败",
        icon: "error",
        duration: 1000,
      });
      setStatus(REQUEST_STATUS.ERROR);
    }
  };

  const navBack = () => {
    Taro.navigateBack({
      delta: 1,
    });
  };

  const previewImage = () => {
    Taro.previewImage({
      current: mainPic[currentPicId],
      urls: mainPic,
    });
  };

  const onLocationTap = () => {
    Taro.navigateTo({
      url:
        "/pages/map/index" +
        queryString({
          latitude: hotelDetail.latitude,
          longitude: hotelDetail.longitude,
          address: hotelDetail.address,
          name: hotelDetail.hotel_name,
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
          hotelId: hotelId,
        }),
    });
  };

  const changeNavBarOpacity = (event) => {
    let scrollY = event.target.scrollTop * 1;
    let top_max = 200;
    let top_min = 80;
    if (scrollY >= top_max) {
      if (opacity < 1) {
        setOpacity(1);
      }
    } else if (scrollY >= top_min) {
      setOpacity(scrollY / top_max);
    } else {
      setOpacity(0);
    }
  };

  const createNavBar = () => {
    if (pageStatus === REQUEST_STATUS.LOADING) {
      return (
        <>
          <Image
            className="back-btn"
            src={arrowLeft}
            mode="scaleToFill"
            onTap={debounce(navBack, 200)}
          />
          <View className="header-title">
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
            style={{
              filter: `invert(${1 - opacity})`,
              left: Taro.navBarInfo.menuRight,
              width: Taro.navBarInfo.menuHeight * 0.55,
              height: Taro.navBarInfo.menuHeight * 0.55,
            }}
            src={arrowLeft}
            mode="scaleToFill"
            onTap={debounce(navBack, 200)}
          />
          <View
            className="back-btn-wraper"
            style={{
              opacity: 1 - opacity,
              left: Taro.navBarInfo.menuRight,
              width: (Taro.navBarInfo.menuHeight + 10) * 0.55,
              height: (Taro.navBarInfo.menuHeight + 10) * 0.55,
            }}
          ></View>
          <View className="header-title" style={{ opacity }}>
            {" "}
            <Text className="title">酒店详情</Text>
          </View>
        </>
      );
    }
  };

  const createRoomCards = () => {
    if (roomStatus === REQUEST_STATUS.OK) {
      return rooms.map((item, index) => (
        <View className="card-wrap" key={item.id}>
          <RoomCard
            defaultOpen={index === 0 ? true : false}
            hotelInfo={hotelDetail}
            roomStatus={roomStatus}
            roomInfo={item}
            setRoomOpen={setRoomOpen}
            setRoomId={setRoomId}
            searchParams={searchParams}
          />
        </View>
      ));
    } else {
      return new Array(9).fill(1).map((_, index) => (
        <View className="card-wrap" key={index}>
          <RoomCard roomStatus={REQUEST_STATUS.LOADING} />
        </View>
      ));
    }
  };

  const createPolicyDetail = (lines) => {
    if (!lines || lines.length === 0) return <></>;
    return lines.map((item) => (
      <View key={item} className="policy-detail">
        {/* <Image className="pic2" src={correctIcon}  mode ='heightFix'/> */}
        <Image className="pic2" src={dotIcon} mode="scaleToFill" />
        <Text className="text">{item}</Text>
      </View>
    ));
  };

  const createRoomDetail = (rooms) => {
    if (!rooms || rooms.length == 0 || roomId == "") return <></>;
    let room = rooms.find((item) => {
      return item.room_id == roomId;
    });
    if (!room) return <></>;
    if (!room.room_info_list || room.room_info_list.length == 0) return <></>;
    return room.room_info_list.map((item) => {
      let str;
      if (item[0] === "|") {
        str = item.slice(1);
      } else {
        str = item;
      }
      // let new_str = str.replace('\\|', '，');
      return (
        <View key={item} className="policy-detail">
          {/* <Image className="pic2" src={correctIcon}  mode ='heightFix'/> */}
          <Image className="pic2" src={dotIcon} mode="scaleToFill" />
          <Text className="text">{str}</Text>
        </View>
      );
    });
  };

  return (
    <>
      <View className="detail-page">
        <View
          className="detail-page-header"
          style={{
            height: Taro.navBarInfo.navBarHeight
              ? Taro.navBarInfo.navBarHeight
              : null,
            paddingTop: Taro.safeTopArea ? Taro.safeTopArea : null,
            // paddingRight:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:null,
            paddingBottom: Taro.navBarInfo.menuBotton
              ? Taro.navBarInfo.menuBotton
              : null,
          }}
        >
          <View
            className="detail-page-header-inner"
            style={{
              height: Taro.navBarInfo.menuHeight
                ? Taro.navBarInfo.menuHeight
                : null,
            }}
          >
            {createNavBar()}
          </View>
          <View className="header-wraper" style={{ opacity }}></View>
        </View>
        {pageStatus === REQUEST_STATUS.INIT ||
          pageStatus === REQUEST_STATUS.LOADING ? (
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
                    <Text>
                      {currentPicId + 1}/{mainPic.length}
                    </Text>
                  </View>
                </View>
              </View>
              <View className="detail-bottom-hotelinfo-area">
                <View className="detail-bottom-hotelinfo-title-area">
                  <View className="title">
                    <View className="text">{hotelDetail.hotel_name}</View>
                  </View>
                  {/* <View className="score-area">
              <View className="score-text">
                <Text className="score">{hotelDetail.overall_score}</Text>
                <Text>/5</Text>
              </View>
              <Rate
                value={hotelDetail.overall_score*1}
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
                    <View className="tags-area" key={index}>
                      {tags.map((item) => (
                        <View className="tag-wrap">
                          <Tag
                            // shape="rounded"
                            style={{
                              backgroundColor: "#ffedecf2",
                              color: "#d93649",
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
                    <Image style={{ width: "30rpx", height: "30rpx",  marginRight: "20rpx"}} src="../../../assets/images/location.svg"/>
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
                      <Text>酒店政策/详情</Text>
                      <Text>{">"}</Text>
                    </View>
                  </View>
                </View>
                <View
                  className="detail-guest-info-wrap"
                  onTap={goToDatePicker}
                  style={{ top: Taro.navBarInfo.navBarHeight - 1 }}
                >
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
                    <Days className="days">
                      {getDays([searchParams.inDate, searchParams.outDate])}晚
                    </Days>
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
          <View className="policy-title">
            <Text>房间介绍</Text>
            <Image className="pic1" src={houseIcon} mode="widthFix" />
          </View>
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
          <View className="policy-title">
            <Text>酒店介绍</Text>
            <Image className="pic1" src={hotelIcon} mode="widthFix" />
          </View>
          {createPolicyDetail(hotelDetail.hotel_intro_list)}
          <View className="policy-title">
            <Text>酒店设施</Text>
            <Image
              style={{ marginBottom: "3px" }}
              className="pic1"
              src={bedIcon}
              mode="widthFix"
            />
          </View>
          {createPolicyDetail(hotelDetail.hotel_facility_list)}
          <View className="policy-title">
            <Text>温馨提示</Text>
            <Image className="pic1" src={guideIcon} mode="widthFix" />
          </View>
          {createPolicyDetail(hotelDetail.hotel_notice_list)}
        </View>
      </Popup>
    </>
  );
}
