import React from 'react'
import {View,Text,Image} from '@tarojs/components'
import './MapCard.scss'
import roadIcon from '../../assets/images/road.svg'

export default function MapCard({onTap,city,address,phone}) {
  return (
    <View className="map-card" onTap={onTap}>
        <View className="map-card-wrap"></View>
        <View className="map-card-inner">
        <View className="pic-wrap"><Image className="pic" src={roadIcon} mode="scaleToFill" /></View>
        <View className="text"><Text className="text-city">{`${city||''}`}</Text></View>
        <View className="text"><Text className="text-addr">{`${address||''}`}</Text></View>
        <View className="text"><Text className="text-phone">{`${phone||''}`}</Text></View>
        </View>
    </View>
  )
}
