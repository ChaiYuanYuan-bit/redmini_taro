import React from 'react'
import {View,Text} from '@tarojs/components';
import './Tag.scss'

export default function Tag({children,className,style,onTap}) {
  return (
    <View className={`tag ${className}`} style={{...style}} onTap={onTap||undefined}>
        {children}
    </View>
  )
}
