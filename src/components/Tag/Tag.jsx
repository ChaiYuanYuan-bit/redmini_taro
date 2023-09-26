import React from 'react'
import {View,Text} from '@tarojs/components';
import './Tag.scss'

export default function Tag({children,className,style}) {
  return (
    <View className={`tag ${className}`} style={{...style}}>
        {children}
    </View>
  )
}
