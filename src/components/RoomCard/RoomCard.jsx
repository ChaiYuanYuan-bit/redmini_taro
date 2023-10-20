import React, { useState, useEffect } from "react";
import { View, Image, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { Skeleton } from "@taroify/core"
import { checkUserInfo } from "../../services/user";
import { queryString,debounce, throttle, getDays } from "../../utils/util";
import { REQUEST_STATUS } from "../../constants";
import Tag from "../Tag/Tag";
import upCircle_icon from '../../assets/images/up-circle.svg';
import arrowDown from '../../assets/images/arrow-down-white.svg';
import flash from '../../assets/images/flash.svg';
import roombed from '../../assets/images/roombed.svg'
import shiled from '../../assets/images/shield.svg'
import alarm from '../../assets/images/alarm.svg'
import forbidden from '../../assets/images/forbidden_line.svg'
import knife_fork from '../../assets/images/knife_fork.svg'
import check from '../../assets/images/check_line.svg'
import "./RoomCard.scss";

function RoomCard({ roomStatus, setRoomOpen, roomInfo=undefined,hotelInfo, setRoomId, searchParams,defaultOpen=false,setCancellation,setCancellationOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const [disable, setDisable] = useState(false);
  const [ratePlanList,setRatePlanList] = useState({data:[],hasMore:false});
  const [openMore,setOpenMore] = useState(false);
  const [getListFlag,setGetListFlag] = useState(true);
  const [getMorFlag,setGetMoreFlag] = useState(true);
  const [firstShow,setFirstShow] = useState(true);
  const openCard = (event) => {
    event.stopPropagation();
    setOpen(!open);
    if(firstShow)setFirstShow(false);
  };

  useEffect(() => {
    if (roomStatus === REQUEST_STATUS.LOADING || roomStatus === REQUEST_STATUS.INIT)
      return;
    if (!roomInfo.rate_plan_list || roomInfo.rate_plan_list.length == 0) {
      setDisable(true);
    }
  }, [roomStatus]);

  useEffect(()=>{
    if(roomInfo && ratePlanList.data.length===0 && getListFlag)
    {
      let list = roomInfo.rate_plan_list;
      if(list)
      {
        let first_show_length = 3;
        if(list && list.length){
          if(list.length>first_show_length)
          {
            setRatePlanList({data:list.slice(0,first_show_length),hasMore:true});
          }
          else{
            setRatePlanList({data:list,hasMore:false});
          }
        }
      }
      setGetListFlag(false);
    }
  },[roomInfo,getListFlag])

  useEffect(()=>{
    if(ratePlanList.hasMore && getMorFlag)
    {
      let list = roomInfo.rate_plan_list;
      let first_show_length = 3;
      if(openMore)
      {
        if(roomInfo)
          {
            setRatePlanList({data:list,hasMore:true});
          }
      }
      else{
        setRatePlanList({data:list.slice(0,first_show_length),hasMore:true});
      }
      setGetMoreFlag(false);
    }
  },[openMore,getMorFlag])

  const showMore = () => {
    setOpenMore(!openMore);
    setGetMoreFlag(true);
  }
  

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

  const createCancelConditionTag = (item) => {
    let cancel_able = item.cancellation_penalties.length?true:false; 
    if(cancel_able)
    {
      return (
        <View className="feature condition"><Image src={check} className='pic' mode="scaleToFill"/>条件取消</View>
      )
    }
    else{
      return (
        <View className="feature">
          <Image src={forbidden} className='pic' mode="scaleToFill"/>不可取消</View>
      )
    }
  }
  

  const createRoomRemainTag= (item)=>{
    let room_cnt = item?.rate_plan_price_list[0]?.room_count;
    let text
    if(room_cnt === undefined || room_cnt === 0)
    {
      return (<></>);
    }
    else if(room_cnt<=3)
    {
      text = `仅剩${room_cnt}间`;
    }
    else{
      text = `剩余${room_cnt}间`;
    }
    return (
      <Tag  className={'room-card-details_tag red'}>
        <View className="pic-wrap"><Image src={alarm} mode="heightFix" className="pic"/></View>
        <Text className="text">{text}</Text>
      </Tag>
    )
  }

  const createSubCard = () => {
    if (disable) {
      return <></>;
    } else {
      return (
        <View className={open ? "fold-area" : "fold-area fold-area-hide"}>
          {ratePlanList.data.map((item, index) => {
            // console.log(item)
            return (
              <View className="subCard" key={item.rate_plan_id}  
              // onTap={debounce(()=>{
              //   if (!disable && item.cancellation_penalties.length) {
              //     setCancellation(item.cancellation_penalties);
              //     setCancellationOpen(true);
              //   }
              //  },300)}
               >
              <View className="room-card-details">
                <View className="room-card-details_title">
                  {item?.rate_plan_name_cn || ''}
                </View>
                <View className="room-card-details_features">
                  <View className="feature">
                    <Image src={knife_fork} className='pic_meal' mode="scaleToFill"/>
                    {item.breakfast * 1 > 0
                    ? item.breakfast + "份早餐"
                    : "无早餐"}
                  </View>
                  {/* {createCancelConditionTag(item)} */}
                </View>
                <View className="room-card-details_warn">
                  {createRoomRemainTag(item)}
                  {/* <Tag  className={'room-card-details_tag green'}>
                    <View className="pic-wrap"><Image src={shiled} mode="heightFix" className="pic"/></View>
                    <View className="text">平台保障</View>
                  </Tag> */}
                  {/* <Tag  className={'room-card-details_tag orange'}>
                    <View className="pic-wrap"><Image src={flash} mode="heightFix" className="pic"/></View>
                    <View className="text">极速确认</View>
                  </Tag> */}
                   {/* <Tag  className={item.cancellation_penalties.length?'room-card-details_tag orange':'room-card-details_tag gray'} onTap={debounce(()=>{
                    if (!disable && item.cancellation_penalties.length) {
                      setCancellation(item.cancellation_penalties);
                      setCancellationOpen(true);
                    }
                   },300)}>
                    <View className="pic-wrap"><Image src={item.cancellation_penalties.length?flash:forbidden} mode="heightFix" className="pic"/></View>
                    <Text className="text">{item.cancellation_penalties.length?'条件取消':'不可取消'}</Text>
                  </Tag> */}
                  {/* <span style={{margin:'0 2rpx',fontWeight:'bold',color:'white',transform:'rotate(-10deg) scale(0.85)'}}>🗲</span> */}
                </View>
              </View>
              <View className="room-card-preprice" onTap={debounce((event)=>{goToCommit(event,item)},500)}>
                <View className="preprice">
                  <Text className="symbol">{item?.rate_plan_price_list[0]?.real_price?'￥':''}</Text>
                  <Text className="price">
                    {item?.rate_plan_price_list[0]?.real_price || ''}
                  </Text>
                </View>
                <View
                  className="room-card-order-btn-wrap"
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
            )
          })}
            {ratePlanList.hasMore?<View className="get-more" onClick={showMore}>
              <Text>{openMore?'收起':'查看全部'}</Text>
              <Image src={arrowDown} className={`icon ${openMore?'rotate':''}`} mode="scaleToFill"></Image></View>:<></>}
        </View>
      );
    }
  };

  const createRoomCard = () => {
    switch (roomStatus) {
      case REQUEST_STATUS.LOADING:
        return (<View className='room-card'>
          <View className='room-card-image-wrap'>
            <Skeleton animation="wave" className="image" />
          </View>
          <View className='room-card-details'>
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
            open ? `room-card room-card-shadow` : "room-card"
          }
          onTap={debounce(() => {
            if (!disable) {
              setRoomId(roomInfo.room_id);
              setRoomOpen(true);
            }
          },300)}
        >
          <View
            className={`${disable
              ? "image-disable image-wrap"
              : "image-wrap"
              }`}
          >
            <Image
              className="image"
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
            <Image src={roombed} mode="heightFix" className={`${disable ? "pic icon-disable" : "pic"
              }`}/><Text>{roomInfo?.bed_type||'无床型介绍'}</Text>
            </View>
            {createRoomTags()}
            {/* <View className="room-card-details_warn">
              {roomInfo?.warntext}
            </View> */}
          </View>
          {disable ? (
            <>
              <View className="room-card-preprice icon-disable">
                <View className="preprice">
                  <Text className="price">已售罄</Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <View className="room-card-preprice" onTap={openCard}>
                <View className="preprice">
                  <Text className="symbol">{"￥"}</Text>
                  <Text className="price">{roomInfo.min_price}</Text>
                  <Text className="symbol">起</Text>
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
                  />
                </View>
              </View>
            </>
          )}
        </View>
        {open||!firstShow?(createSubCard()):<></>}
      </>)
      case REQUEST_STATUS.ERROR:return(<></>);
  }
  }

  const goToCommit = (event,rate_plan) => {
    event.stopPropagation();
    if(checkUserInfo())
    {
        if(getDays([searchParams.inDate,searchParams.outDate])<rate_plan.continuous_days)
        {
          Taro.showToast({
            title:`连住天数少于${rate_plan.continuous_days}天无法预订`,
            icon:'none',
            duration:2000
          })
        }
      else{
        Taro.navigateTo({
          url:
            "/pages/commit/index"+
            queryString({ 
              hotel_id:hotelInfo.hotel_id,
              ...searchParams,
              hotel_name:hotelInfo.hotel_name,
              // room_pic:roomInfo.room_pic[0],
              // room_name:roomInfo.room_name,
              // rate_plan_name:rate_plan.rate_plan_name_cn,
              // bed_type:roomInfo.bed_type,
              // room_tags:roomInfo.room_tags,
              // real_price:
              rate_plan_id:rate_plan.rate_plan_id,
              room_id:roomInfo.room_id}),
        });
      }
    }
    else{
      Taro.navigateTo({
        url: '/pages/login/index'
      });
    }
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
