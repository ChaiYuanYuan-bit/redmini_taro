import React from 'react'
import {View,Text,Image} from '@tarojs/components'
import fireIcon from '../../assets/images/fire1.svg'
import './Rate.scss'

export default function Rate({rate=0,style={},className=''}) {
  return (
    // <View className={`rate ${className}`} style={style}>
       
    //   <Text>{rate}</Text>
    // </View>
    <>
    <View className={`rate ${className}`} style={style}>
        <Image className='fire-pic' src={fireIcon} mode='scaleToFill'/>
        <Text className='rate-number'>{rate}</Text>
    </View>
    </>
  )
}
