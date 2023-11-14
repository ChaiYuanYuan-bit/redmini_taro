import React from 'react'
import { View, Text, Image, Input } from '@tarojs/components'
import locationIcon from '../../assets/images/location-fill.svg'
import searchIcon from '../../assets/images/search.svg'
import cancelIcon from '../../assets/images/cancel.svg'
import './SearchMenu.scss'

export default function SearchMenu({
    mode = 1,
    city,
    checkIn,
    checkOut,
    hotelName,
    onCityTap = undefined,
    onDateTap = undefined,
    onCancelTap = undefined,
    onInput = undefined,
    onInputFocus = undefined,
    onTap = undefined,
    onSearchTap = undefined,
    className = '',
    ...props
}) {
    return (
        <View className={`search-menu-wrapper ${className}`} {...props}>
            <View className='search-menu-city' onTap={onCityTap}>
                <Image className='pic' src={locationIcon} mode='heightFix' />
                <Text className='text'>{city || ""}</Text>
            </View>
            <View className='line'></View>
            <View className='search-menu-check-area' onTap={onDateTap}>
                <Text>入 {checkIn || ""}</Text>
                <Text>离 {checkOut || ""}</Text>
                <View className='triangle'></View>
            </View>
            <View className='line'></View>
            <View className='search-menu-search-text'>
                {
                    mode === 1 ? (<Text className={hotelName ? "input" : "input place-holder"} onTap={onTap}>
                        {hotelName || '搜索酒店名称'}
                    </Text>) : <Input
                        type="text"
                        controlled={true}
                        className="input"
                        value={hotelName}
                        onClick={onClick}
                        onInput={onInput}
                        onFocus={onInputFocus}
                        placeholder='搜索酒店名称'
                        placeholderClass='place-holder' />
                }
                <View onTap={onCancelTap} className='pic_cancel_wrap' style={{ visibility: hotelName ? 'visible' : 'hidden' }}><Image className='pic_cancel' src={cancelIcon} mode='scaleToFill' /></View>
                <Image className='pic' src={searchIcon} mode='scaleToFill' onTap={onSearchTap}></Image>
            </View>
        </View>
    )
}
