import React, { useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Swiper, SwiperItem, Image, Text } from "@tarojs/components";
import { Star } from "@antmjs/vantui";
import { Tag, Rate } from "@taroify/core";
import { DEFAULT_PARAMS } from "../../constants";
import { handleParams } from "../../utils/util";
import { getHotelDetail } from "../../services/hotel";
import RoomCard from "../../components/RoomCard/RoomCard";
import '../../components/RoomCard/RoomCard.scss'
import "./index.scss";

export default function index() {
  const params = Taro.getCurrentInstance().router.params;
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotelDetail, setHotelDetail] = useState({});
  const [mainPic, setMainPic] = useState([]);
  const [tags, setTags] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [hotelId, setHotelId] = useState("");
  const [supplierHotelId, setSupplierHotelId] = useState("");
  const [currentPicId, setCurrentPicId] = useState(0);

  useLoad(async () => {
    setSearchParams(handleParams(params, searchParams));
    setHotelDetail(params);
    setHotelId(params.hotel_id);
    setSupplierHotelId(params.supplier_id);
    setMainPic(params.main_photo.split(","));
    const temp_tage = params.tag_name.split(",");
    if (temp_tage.length > 3) setTags(temp_tage.splice(0, 3));
    else setTags(temp_tage);
    try {
      const data = (await getHotelDetail(params.hotel_id)) || [];
      console.log(data)
      setRooms(data);
    } catch (error) {
      console.log(error);
    }
  });

  const previewImage = () => {
    Taro.previewImage({
      current: mainPic[currentPicId],
      urls: mainPic,
    });
  };

  const createRoomCards = () => {
    return rooms.map((item) => (
        <View className="card-wrap" key={item.id}>
          <RoomCard
            roomInfo={item}
            onSubCardBtnClick={() => {}}
            onCardClick={() => {}}
          />
        </View>
      ));
  };

  return (
    <>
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
            {currentPicId + 1}/{mainPic.length}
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
                    shape="rounded"
                    style={{ backgroundColor: "#ff2442", color: "white" }}
                  >
                    {item}
                  </Tag>
                </View>
              ))}
            </View>
          ) : (
            <></>
          )}
          <View className="addr" onTap="goToMap">
            <Image
              style={{ width: "30rpx", height: "30rpx", marginRight: "20rpx" }}
              src="../../assets/images/location.svg"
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
                src="../../assets/images/homepage_fill.svg"
              ></Image>
              <Text>创建于{hotelDetail.open_time}</Text>
            </View>
            <View
              className="hotel-features-text"
              hoverClass="hotel-features-text-hover"
              hoverStayTime="200"
            >
              酒店政策/详情 {">"}
            </View>
          </View>
        </View>
        <View className="detail-guest-info-wrap">
          <View className="detail-guest-info" onTap="onDatePickerOpen">
            <View className="checkin">
              <Image
                src="../../assets/images/time.svg"
                style={{
                  height: "30rpx",
                  width: "30rpx",
                  marginRight: "10rpx",
                  marginLeft: "-10rpx",
                }}
              />
              <Text className="small-text">入住</Text>
              {searchParams.checkIn}
            </View>
            <Image
              style={{
                height: "30rpx",
                width: "50rpx",
                marginRight: "10rpx",
                marginLeft: "-10rpx",
              }}
              src="../../assets/images/line.svg"
            />
            <View className="checkin">
              <Text className="small-text">离店</Text> {searchParams.checkOut}
            </View>
          </View>
        </View>
        <View className="detail-rooms-area">
            {createRoomCards()}
        </View>
      </View>
      {/* </View> */}

      {/* <van-popup show="{{ showRoomDetail }}" round closeable position="bottom" custom-style="height: 80%" bind:close="onCloseRoomDetail" >
    <View className="room-detail-image">
      <Swiper style="height: 100%; width: 100%;" indicator-dots autoplay interval="3000" circular>
        <block wx:for="{{roomType.roomPics}}" wx:for-item="pic" wx:for-index="picIndex" wx:key="picIndex">
          <SwiperItem>
            <image src="{{pic}}" data-index="{{picIndex}}" onTap="previewRoom"></image>
          </SwiperItem>
        </block>
      </Swiper>
    </View>
        <View className="room-detail-roomDesc">
          <View className="oneRoom">
            <text className="oneLabel">面积 </text>
            <text>{{roomType.roomArea}}</text>
          </View>
          <View className="oneRoom">
            <text className="oneLabel">最大可住 </text>
            <text>{{roomType.availPeople}}</text>
          </View>
          <View className="oneRoom">
            <text className="oneLabel">窗户 </text>
            <text>{{roomType.window}}</text>
          </View>
          <View className="oneRoom">
            <text className="oneLabel">网络 </text>
            <text>{{roomType.internet}}</text>
          </View>
          <View className="oneRoom">
            <text className="oneLabel">床型 </text>
            <text>{{roomType.bedType}}</text>
          </View>
          <View className="oneRoom">
            <text className="oneLabel">楼层 </text>
            <text>{{roomType.floor}}</text>
          </View>
        </View>
        <View className="roomDetails">详情信息</View>
        <View wx:for="{{roomType.details}}" className="roomContent" wx:key="index">
          <View className="roomItem">{{item}}</View>
        </View>
  </van-popup> */}
      {/* // </View> */}
    </>
  );
}
