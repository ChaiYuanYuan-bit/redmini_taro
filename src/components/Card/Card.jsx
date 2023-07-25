import React from 'react'
import {View} from '@tarojs/components'
import './Card.scss'

export default function Card({id=null,className='',style={},children,onTap}) {
  return (
    <View id={id} className={`card ${className}`} style={{...style}} onTap={onTap}>
      {children}
    </View>
  )
}
