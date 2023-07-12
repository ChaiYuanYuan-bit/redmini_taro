import React, { useState } from 'react'
import { View, Image, Text } from '@tarojs/components'

export default function RoomCard(props) {
  const [open, setOpen] = useState(false);
  const { roomInfo } = props;

  const onCardClick = () => {
    if (props.onCardClick) {
      onCardClick();
    }
  }
  const createRoomTags = (tagnum = 3) => {
    if (roomInfo.room_tags.length > 0) {
      return (<View className="room-card-details_features">
        {roomInfo.room_tags.map((item, index) => {
          if (index > tagnum - 1)
            return (<></>);
          else
            return (<Text key={index}>{index == tagnum - 1 ? item : item + ' | '}</Text>);
        })}
      </View>);
    }
    else
      return (<></>);
  }

  return (
    <>
      <View className="card-area">
        <View className={open ? 'room-card room-card-sticky room-card-shadow' : 'room-card'} >
          <View className="room-card-image-wrap" onTap={onCardClick}>
            <Image className='image' src={roomInfo.room_pic[0]} mode='scaleToFill' />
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
            {roomInfo.price_list.lenght > 0 ? (<View className="preprice">
              <text className="symbol">{'￥'}</text>
              <text className="price">{roomInfo.price_list[0]}</text>
              <text className="symbol">起</text>
            </View>) : (<></>)}
            <View className="room-card-fold-btn">
              <Image className={open ? 'btn-rotate image' : 'image'} src='../../assets/images/up-circle.svg' onTap={() => { setOpen(!open) }} />
            </View>
          </View>
        </View>
        <View className={open ? 'fold-area' : 'fold-area fold-area-hide'}>
          {roomInfo.rate_plan_list.map((item,index)=>( <View className="subCard" key={index}>
            <View className="room-card-details">
              <View className="room-card-details_title">
                {item.rate_plan_name_cn}
              </View>
              <View className="room-card-details_features">
                {item.breakfast*1 > 0 ? item.breakfast + '份早餐' : '无早餐'}
              </View>
              <View className="room-card-details_warn">
                {/* {item.warntext} */}
              </View>
            </View>
            <View className="room-card-preprice">
              {/* <View className="preprice">
                <text className="symbol">{'￥'}</text>
                <text className="price">{item.roompirce}</text>
              </View> */}
              {/* <View className="room-card-order-btn-wrap" data-index="{index}" onTap="onSubCardBtnClick">
        <View className="room-card-order_btn">
        <View className="room-card-order_btn_text">订</View>
        <View className="room-card-order_btn_pay"><text>在线付</text></View>
       </View>
      </View> */}
            </View>
          </View>))}
         
        </View>
      </View>
    </>
  )
}
