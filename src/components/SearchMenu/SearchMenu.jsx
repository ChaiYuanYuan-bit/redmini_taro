import React from 'react'
import { View, Text, Image } from '@tarojs/components'
import locationIcon from '../../assets/images/location-fill.svg'
import searchIcon from '../../assets/images/search.svg'
import './SearchMenu.scss'

export default function SearchMenu({ city, checkIn, checkOut, search, onCityTap = undefined, onDateTap = undefined, onAddrTap = undefined, className = '', ...props }) {
    return (
        <View className={`search-menu-wrapper ${className}`} {...props}>
            <View className='search-menu-city'onTap={onCityTap}>
                <Image className='pic' src={locationIcon} mode='heightFix'/>
                <Text >{city || ""}</Text>
            </View>
            <View className='line'></View>
            <View className='search-menu-check-area' onTap={onDateTap}>
                <Text>入 {checkIn || ""}</Text>
                <Text>离 {checkOut || ""}</Text>
            </View>
            <View className='line'></View>
            <View className='search-menu-search-text' onTap={onAddrTap}>
                <Text className='text'>{search?<Text>{search}</Text>:<Text className='replace'>搜索酒店</Text>}</Text>
                <Image className='pic' src={searchIcon} mode='scaleToFill'></Image>
            </View>
        </View>
    )
}
