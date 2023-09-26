import React, { useEffect } from 'react'
import { View, Image, Text } from "@tarojs/components";
import { Skeleton } from '@taroify/core';
import { REQUEST_STATUS } from '../../constants';
import { debounce } from '../../utils/util';
import Card from '../../components/Card/Card'
import Rate from "../../components/Rate/Rate";
import Tag from '../Tag/Tag';
import landmarkIcon from '../../assets/images/landmark.svg'
import './HotelCard.scss'

export default function HotelCard({ status, HotelInfo, goToRooms, onLocationTap, className = '', style = {}, showRate = true, ...props }) {
    const createHotelCard = () => {
        if (status === REQUEST_STATUS.INIT || status === REQUEST_STATUS.LOADING) {
            return (
                <Card className={`hotel-list-card ${className}`}>
                    <Skeleton animation="wave" style={{ width: '100%', height: '450rpx', borderTopLeftRadius: '15rpx', borderTopRightRadius: '15rpx' }} />
                    <View className="card-info">
                        <Skeleton animation="wave" style={{ width: '80%', marginBottom: '10rpx' }} />
                        <Skeleton animation="wave" style={{ width: '50%', marginBottom: '5rpx' }} />
                        <Skeleton animation="wave" style={{ width: '50%' }} />
                    </View>
                </Card>
            );
        }
        else {
            return (
                <Card className={`hotel-list-card ${className}`} style={{ ...style }} onTap={debounce(() => { goToRooms(HotelInfo)},300)} {...props}>
                    <Tag className={'hotel-level'}><Text>{HotelInfo.hotel_level ? HotelInfo.hotel_level : "性价比高"}</Text></Tag>
                    {/* <View className="hotel-level"><Text>{HotelInfo.hotel_level ? HotelInfo.hotel_level : "性价比高"}</Text></View> */}
                    {/* <Image src={HotelInfo?.main_photo?.[0]} className="pic"></Image> */}
                    <Image src={HotelInfo?.hotel_main_img} className="pic"></Image>
                    <View className="card-info">
                        <View className="title">
                            {/* <Text className='text' >Lorem ipsum dolor sit amet consectetur adipisicing elit. Ducimus, voluptatem vitae deleniti ea reiciendis aperiam officia atque magni, corporis ex molestiae consequatur veniam quod quis nesciunt, accusamus explicabo exercitationem facere.</Text> */}
                            <Text className='text'>{HotelInfo?.hotel_name || ''}</Text>
                            {showRate ? <Rate className='card-info-rate' rate={HotelInfo?.overall_score} /> : <></>}
                        </View>
                        <View className="location" onTap={(event) => { onLocationTap(event, HotelInfo) }}>
                            <Image className='icon' src='../../assets/images/location.svg'></Image>
                            <Text className='text'>{HotelInfo.city_name} {" · "}{HotelInfo.address}</Text>
                        </View>
                        <View className='location'>
                            <Image className='icon' src={landmarkIcon} />
                            <Text className='text'>{HotelInfo.landmark}</Text>
                        </View>
                    </View>
                </Card>
            )
        }
    }
    return (
        <>
            {createHotelCard()}
        </>
    )
}
