import React from 'react'
import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import './Divider.scss'

function Divider({ children,className='',style={},lineColor='#dcdfe6'}) {
    return (
        <View className={`divider ${className}`} style={style}>
            <View className='divider-line' style={{borderTopColor:lineColor}}></View>
            <View className='divider-text'>{children}</View>
            <View className='divider-line'></View>
        </View>
    )
}

export default React.memo(Divider);
