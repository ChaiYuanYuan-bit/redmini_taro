import React,{useEffect, useState} from 'react'
import { View, Image, Text } from "@tarojs/components";
import { debounce } from '../../utils/util';
import arowDown from '../../assets/images/arrow-down-black.svg'
import deleteIcon from '../../assets/images/delete.svg'

import './SearchCard.scss'

export default function SearchCard({data=[],title,showDelete=true,deleteTap,titleIcon}) {
    const [open,setOpen] = useState(false);
    const [rowCount,setRowCount] = useState(1)
    useEffect(()=>{
        let rows = data.length/4;
        console.log(data)
        if(rows>=1)
        {
            setRowCount(2);
        }
    },[])
  return (
    <View className="search-card">
        <View className="header">
        <View className="title">{titleIcon?<Image className='pic' src={titleIcon} mode='scaleToFill'/>:<></>}<Text>{title}</Text></View>
        <View className="pic-area">
            {showDelete?<View className='pic-wrap' hoverClass='pic-hover' hoverStayTime={50}  onTap={deleteTap?debounce(deleteTap,350):undefined}><Image src={deleteIcon} className='pic-delete pic' mode='widthFix'/></View>:<></>}
            {rowCount>1?<View className='pic-wrap'  hoverClass='pic-hover' hoverStayTime={50}  onTap={debounce(()=>{setOpen(!open)},350)}><Image src={arowDown} className={`pic-arrow pic ${open?'open':''}`} mode='widthFix'/></View>:<></>}
        </View>
        </View>
        <View className="content" style={{gridAutoRows:open?'1fr':'0',gridTemplateRows:`repeat(${rowCount},1fr)`,rowGap:rowCount>1?'10rpx':'0'}}>
        
        {data.map((str)=>
            <View className="item" hoverClass="item-hover" hoverStayTime={50} key={str}><Text className="text">{str}</Text></View>
        )}
        </View>
  </View>
  )
}
