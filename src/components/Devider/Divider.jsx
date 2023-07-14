import React from 'react'
import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import './Divider.scss'

export default function Divider({ children,lineColor='#dcdfe6'}) {
    return (
        <View className='divider'>
            <View className='divider-line' style={{borderTopColor:lineColor}}></View>
            <View className='divider-text'>{children}</View>
            <View className='divider-line'></View>
        </View>
    )
}
