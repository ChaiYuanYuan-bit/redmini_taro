import React from 'react'
import {View,Text,Image} from '@tarojs/components'
import fireIcon from '../../assets/images/fire1.svg'
import './Rate.scss'
import { useEffect } from 'react'
import { useState } from 'react'

function Rate({rate=0,style={},className='',...props}) {
  const [rateStr,setRateStr] = useState('');
  useEffect(()=>{
    if(new String(rate).length===1)
    {
      setRateStr(new String(rate)+'.0');
    }
    else
    {
      setRateStr(rate);
    }
  },[])
  return (
    // <View className={`rate ${className}`} style={style}>
       
    //   <Text>{rate}</Text>
    // </View>
    <>
    <View className={`rate ${className}`} style={style} {...props}>
        <Image className='fire-pic' src={fireIcon} mode='scaleToFill'/>
        <Text className='rate-number'>{rateStr}</Text>
    </View>
    </>
  )
}
export default React.memo(Rate);
