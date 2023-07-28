import React, { useState, useEffect } from "react";
import { View, Image, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { Skeleton } from "@taroify/core"
import { queryString } from "../../utils/util";
import { REQUEST_STATUS } from "../../constants";
import upCircle_icon from '../../assets/images/up-circle.svg';
import "./RoomCard.scss";

function RoomCard({ roomStatus, setRoomOpen, roomInfo,hotelInfo, setRoomId, searchParams,defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const [disable, setDisable] = useState(false);
  const openCard = (event) => {
    event.stopPropagation();
    setOpen(!open);
  };

  useEffect(() => {
    if (roomStatus === REQUEST_STATUS.LOADING || roomStatus === REQUEST_STATUS.INIT)
      return;
    if (!roomInfo.rate_plan_list || roomInfo.rate_plan_list.length == 0) {
      setDisable(true);
    }
  }, [roomStatus]);

  const previewRoom = (event) => {
    event.stopPropagation();
    Taro.previewImage({
      current: roomInfo.room_pic_list[0],
      urls: roomInfo.room_pic_list,
    });
  };

  const createRoomTags = () => {
    if (roomInfo.room_tags.length > 0) {
      return (
        <View className="room-card-details_features">
          {roomInfo.room_tags.map((item, index) => {
              return (
                <Text key={index}>
                  {index == roomInfo.room_tags.length - 1 ? item : item + "\t·\t"}
                </Text>
              );
          })}
        </View>
      );
    } else return <></>;
  };

  const createSubCard = () => {
    if (disable) {
      return <></>;
    } else {
      return (
        <View className={open ? "fold-area" : "fold-area fold-area-hide"}>
          {roomInfo?.rate_plan_list?.map((item, index) => (
            <View className="subCard" key={index}>
              <View className="room-card-details">
                <View className="room-card-details_title">
                  {item?.rate_plan_name_cn || ''}
                </View>
                <View className="room-card-details_features">
                  {item.breakfast * 1 > 0
                    ? item.breakfast + "份早餐"
                    : "无早餐"}
                </View>
                <View className="room-card-details_warn">
                  {/* {item.warntext} */}
                </View>
              </View>
              <View className="room-card-preprice">
                <View className="preprice">
                  <Text className="symbol">{item?.rate_plan_price_list[0]?.real_price?'￥':''}</Text>
                  <Text className="price">
                    {item?.rate_plan_price_list[0]?.real_price || ''}
                  </Text>
                </View>
                <View
                  className="room-card-order-btn-wrap"
                  onTap={() => {
                    goToCommit(item);
                  }}
                >
                  <View className="room-card-order_btn">
                    <View className="room-card-order_btn_text">订</View>
                    <View className="room-card-order_btn_pay">
                      <Text>在线付</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          ))||<></>}
        </View>
      );
    }
  };


  const createRoomCard = () => {
    switch (roomStatus) {
      case REQUEST_STATUS.LOADING:
        return (<View
          className='room-card'
        >
          <View
            className='room-card-image-wrap'
          >
            <Skeleton animation="wave" className="image" />
          </View>
          <View
            className='room-card-details'
          >
            <View className="room-card-details_title">
              <Skeleton animation="wave" style={{ width: '280rpx', height: '20rpx' }} />
            </View>
            <View className="room-card-details_bedtype">
              <Skeleton animation="wave" style={{ width: '180rpx', height: '20rpx' }} />
            </View>
            <View className="room-card-details_warn">
              <Skeleton animation="wave" style={{ width: '280rpx', height: '20rpx' }} />
            </View>
          </View>
          <View className="room-card-preprice">
            <View className="preprice">
              <Skeleton animation="wave" style={{ width: '100rpx', height: '30rpx' }} />
            </View>
            <View className="room-card-fold-btn">
              {/* <Skeleton animation="wave" className="image" /> */}
            </View>
          </View>
        </View>);
      case REQUEST_STATUS.OK: return (<>
        <View
          className={
            open ? "room-card room-card-sticky room-card-shadow" : "room-card"
          }
          onTap={() => {
            if (!disable) {
              setRoomId(roomInfo.room_id);
              setRoomOpen(true);
            }
          }}
        >
          <View
            className={`${disable
              ? "room-card-image-wrap image-disable"
              : "room-card-image-wrap"
              }`}
          >
            <Image
              className="image"
              // src={roomInfo.room_pic[0]}
              src={roomInfo.room_main_img}
              mode="scaleToFill"
              onTap={disable ? undefined : previewRoom}
            />
          </View>
          <View
            className={`${disable ? "room-card-details text-disable" : "room-card-details"
              }`}
          >
            <View className="room-card-details_title">
              {roomInfo?.room_name || ""}
            </View>
            <View className="room-card-details_bedtype">
              {roomInfo?.bed_type || ""}
            </View>
            {createRoomTags()}
            <View className="room-card-details_warn">
              {/* {roomInfo?.warntext} */}
            </View>
          </View>
          {disable ? (
            <>
              <View className="room-card-preprice icon-disable">
                <View className="preprice">
                  <text className="price">已售罄</text>
                </View>
              </View>
            </>
          ) : (
            <>
              <View className="room-card-preprice">
                <View className="preprice">
                  <text className="symbol">{"￥"}</text>
                  <text className="price">{roomInfo.min_price}</text>
                  <text className="symbol">起</text>
                </View>
                <View className="room-card-fold-btn">
                  <Image
                    className={`${!roomInfo.rate_plan_list ||
                      roomInfo.rate_plan_list.length == 0
                      ? "image icon-disable"
                      : open
                        ? "btn-rotate image"
                        : "image"
                      }`}
                    src={upCircle_icon}
                    onTap={openCard}
                  />
                </View>
              </View>
            </>
          )}
        </View>
        {createSubCard()}
      </>)
      case REQUEST_STATUS.ERROR:return(<></>);
  }
  }

  const goToCommit = (rate_plan) => {
    // console.log("rate_plan",rate_plan)
    Taro.navigateTo({
      url:
        "/pages/commit/index" +
        queryString({ 
          ...hotelInfo,
          ...searchParams,
          // room_pic:roomInfo.room_pic[0],
          // room_name:roomInfo.room_name,
          // rate_plan_name:rate_plan.rate_plan_name_cn,
          // bed_type:roomInfo.bed_type,
          // room_tags:roomInfo.room_tags,
          // real_price:
          rate_plan_id:rate_plan.rate_plan_id,
          room_id:roomInfo.room_id}),
    });
  };

  return (
    <>
      <View className="card-area">
        {createRoomCard()}
      </View>
    </>
  );
}
export default React.memo(RoomCard);
