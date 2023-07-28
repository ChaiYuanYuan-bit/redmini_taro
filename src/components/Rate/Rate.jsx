import React from 'react'
import {View,Text,Image} from '@tarojs/components'
import fireIcon from '../../assets/images/fire1.svg'
import './Rate.scss'
import { useEffect } from 'react'
import { useState } from 'react'

export default function Rate({rate=0,style={},className=''}) {
  const [rateStr,setRateStr] = useState('');
  useEffect(()=>{
    if(new String(rate).length===1)
    {
      setRateStr(new String(rate)+'.0');
    }
  },[])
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
