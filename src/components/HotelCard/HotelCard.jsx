import React from 'react'
import { View, Image, Text } from "@tarojs/components";
import Card from '../../components/Card/Card'
import Rate from "../../components/Rate/Rate";
import landmarkIcon from '../../assets/images/landmark.svg'
import './HotelCard.scss'

export default function HotelCard({ HotelInfo, goToRooms, onLocationTap, className = '', style = {}, showRate = true, ...props }) {

    return (
        <Card className={`hotel-list-card ${className}`} style={{ ...style }} onTap={() => { goToRooms(HotelInfo); }} {...props}>
            <View className="hotel-level"><Text>{HotelInfo.hotel_level ? HotelInfo.hotel_level : "性价比高"}</Text></View>
            {/* <Image src={HotelInfo?.main_photo?.[0]} className="pic"></Image> */}
            <Image src={HotelInfo?.hotel_main_img} className="pic"></Image>
            <View className="card-info">
                <View className="title">
                    {/* <Text className='text' style={{ marginBottom: '6rpx', marginRight: '10rpx' }}>Lorem ipsum dolor sit amet consectetur adipisicing elit. Ducimus, voluptatem vitae deleniti ea reiciendis aperiam officia atque magni, corporis ex molestiae consequatur veniam quod quis nesciunt, accusamus explicabo exercitationem facere.</Text> */}
                    <Text className='text' style={{ marginBottom: '6rpx', marginRight: '10rpx' }}>{HotelInfo?.hotel_name || ''}</Text>
                    {showRate ? <Rate className='card-info-rate' rate={HotelInfo?.overall_score} /> : <></>}
                </View>
                <View className="location" onTap={(event) => { onLocationTap(event, HotelInfo) }}>
                    <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src='../../assets/images/location.svg'></Image>
                    {HotelInfo.city_name} ·{" "}{HotelInfo.address}
                </View>
                <View className='location'>
                    <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src={landmarkIcon} />
                    <Text className='text'>{HotelInfo.landmark}</Text>
                </View>
            </View>
        </Card>
    )
}
