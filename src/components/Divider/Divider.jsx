import React from 'react'
import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import './Divider.scss'

function Divider({ children,className='',style={}}) {
    return (
        <View className={`divider ${className}`} style={style}>
            <View className='divider-line'></View>
            <View className='divider-text'>{children}</View>
            <View className='divider-line'></View>
        </View>
    )
}

export default React.memo(Divider);
