import React, { useState } from 'react'
import { View, Image, Text } from '@tarojs/components'
import { animation } from '@tarojs/shared';
import Taro from '@tarojs/taro';
import './RoomCard.scss';

function RoomCard({setRoomOpen,roomInfo,setRoomId}) {
  const [open, setOpen] = useState(false);

  const openCard = (event) => {
    event.stopPropagation();
    setOpen(!open)
  }
  
  const previewRoom =(event) => {
    event.stopPropagation();
    Taro.previewImage({
      current:roomInfo.room_pic[0],
      urls:roomInfo.room_pic
    })
  }

  const createRoomTags = (tagnum = 3) => {
    if (roomInfo.room_tags.length > 0) {
      return (<View className="room-card-details_features">
        {roomInfo.room_tags.map((item, index) => {
          if (index > tagnum - 1)
            return (<></>);
          else
            return (<Text key={index}>{index == tagnum - 1 ? item : item + '\t·\t'}</Text>);
        })}
      </View>);
    }
    else
      return (<></>);
  }

  const createSubCard = () => {
    if (!roomInfo.rate_plan_list || roomInfo.rate_plan_list.length == 0) {
      return (<View className='room-card-disable'>
        <Text>已售罄</Text>
      </View>);
    }
    else {
      return (<View className={open ? 'fold-area' : 'fold-area fold-area-hide'}>
        {roomInfo.rate_plan_list.map((item, index) => (<View className="subCard" key={index}>
          <View className="room-card-details">
            <View className="room-card-details_title">
              {item.rate_plan_name_cn}
            </View>
            <View className="room-card-details_features">
              {item.breakfast * 1 > 0 ? item.breakfast + '份早餐' : '无早餐'}
            </View>
            <View className="room-card-details_warn">
              {/* {item.warntext} */}
            </View>
          </View>
          <View className="room-card-preprice">
            <View className="preprice">
              <Text className="symbol">{'￥'}</Text>
              <Text className="price">{item.rate_plan_price_list[0].price}</Text>
            </View>
            <View className="room-card-order-btn-wrap" onTap="onSubCardBtnClick">
              <View className="room-card-order_btn">
                <View className="room-card-order_btn_text">订</View>
                <View className="room-card-order_btn_pay"><Text >在线付</Text></View>
              </View>
            </View>
          </View>
        </View>))}

      </View>);
    }
  }

  return (
    <>
      <View className="card-area">
        <View className={open ? 'room-card room-card-sticky room-card-shadow' : 'room-card'}  onTap={()=>{setRoomId(roomInfo.room_id);setRoomOpen(true);}}>
          <View className="room-card-image-wrap">
            <Image className='image' src={roomInfo.room_pic[0]} mode='scaleToFill' onTap={previewRoom}/>
          </View>
          <View className="room-card-details">
            <View className="room-card-details_title">
              {roomInfo?.room_name}
            </View>
            {createRoomTags()}
            <View className="room-card-details_warn">
              {/* {roomInfo?.warntext} */}
            </View>
          </View>
          <View className="room-card-preprice">
            {roomInfo.price_list.length > 0 ? (<View className="preprice">
              <text className="symbol">{'￥'}</text>
              <text className="price">{roomInfo.price_list[0]}</text>
              <text className="symbol">起</text>
            </View>) : (<></>)}
            <View className="room-card-fold-btn">
              <Image className={open ? 'btn-rotate image' : 'image'} src='../../assets/images/up-circle.svg' onTap={openCard} />
            </View>
          </View>
        </View>
        {createSubCard()}
      </View>
    </>
  )
}
export default React.memo(RoomCard);
