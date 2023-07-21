import React from 'react'
import {View} from '@tarojs/components'
import './Card.scss'

export default function Card({className='',style={},children,onTap}) {
  return (
    <View className={`card ${className}`} style={style} onTap={onTap}>
      {children}
    </View>
  )
}
