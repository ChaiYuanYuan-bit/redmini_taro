import React from 'react'
import { View, Image, Text } from "@tarojs/components";
import Card from '../../components/Card/Card'
import Rate from "../../components/Rate/Rate";
import './HotelCard.scss'

export default function HotelCard({ HotelInfo, goToRooms, onLocationTap,className='',style={} }) {

    return (
        <Card className={`hotel-list-card ${className}`} style={{...style}} onTap={() => { goToRooms(HotelInfo); }}>
            <View className="hotel-level"><Text>{HotelInfo.hotel_level ? HotelInfo.hotel_level : "性价比高"}</Text></View>
            <Image src={HotelInfo?.main_photo?.[0]} className="pic"></Image>
            <View className="card-info">
                <View className="title">
                    <Text style={{ marginBottom: '6rpx', marginRight: '10rpx' }}>{HotelInfo?.hotel_name || ''}</Text>
                    <Rate rate={HotelInfo?.overall_score} />
                </View>
                <View className="bottom">
                    <View className="location" onTap={(event) => { onLocationTap(event, HotelInfo) }}>
                        <Image style={{ width: '20rpx', height: '20rpx', marginRight: '10rpx' }} src='../../assets/images/location.svg'></Image>
                        {HotelInfo.city_name} ·{" "}{HotelInfo.address}
                    </View>
                </View>
            </View>
        </Card>
    )
}
