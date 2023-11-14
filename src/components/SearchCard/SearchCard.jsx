import React,{useEffect, useRef, useState} from 'react'
import { View, Image, Text } from "@tarojs/components";
import { debounce } from '../../utils/util';
import arowDown from '../../assets/images/arrow-down-black.svg'
import deleteIcon from '../../assets/images/delete.svg'
import cancelIcon from '../../assets/images/cancel.svg'

import './SearchCard.scss'

export default function SearchCard({data=[],defaultOpen=true,title,titleIcon,showDelete=false,onItemTap,onDeleteAll,onDeleteItem,mode='grid'}) {
    const [open,setOpen] = useState(defaultOpen);
    const [onDelete,setOnDelete] = useState(false);
    const [rowCount,setRowCount] = useState(1);
    const openRef = useRef(defaultOpen);
    useEffect(()=>{
        
        let rows = data.length/4;
        console.log(rows)
        if(rows>1)
        {
            setRowCount(2);
        }
    },[])

    const onDeleteTap = ()=>{
        openRef.current=open;
        setOpen(true);
        setOnDelete(true);
    }

    const cancelDelete = () => {
        setOpen(openRef.current);
        setOnDelete(false);
    }

    const handleItemTap = (item)=>{
        if(onDelete)
        {
            onDeleteItem(item);
        }else{
            onItemTap(item);
        }
    }
    
  return (
    <View className="search-card">
        <View className="header">
        <View className="title">{titleIcon?<Image className='pic' src={titleIcon} mode='scaleToFill'/>:<></>}
        <Text>{title}</Text></View>
        <View className="pic-area">
            {
                !onDelete?(<>
                {showDelete?
                <View 
                className='pic-wrap'
                 hoverClass='pic-hover' 
                 hoverStayTime={50}  
                 onTap={debounce(onDeleteTap,300)}>
                    <Image src={deleteIcon} className='pic-delete pic' mode='widthFix'/>
                </View>:<></>}
                {rowCount>1?
                <View className='pic-wrap' 
                 hoverClass='pic-hover'
                  hoverStayTime={50}  
                  onTap={debounce(()=>{openRef.current=!open;setOpen(!open)},300)}>
                    <Image src={arowDown} className={`pic-arrow pic ${open?'open':''}`} mode='widthFix'/>
                </View>
                :<></>}
                </>):(
                    <>
                        <View className='pic-wrap' onTap={debounce(onDeleteAll,300)}><Text>全部删除</Text></View>
                        <View className='pic-wrap' onTap={debounce(cancelDelete,300)}><Text>取消</Text></View>
                    </>
                )
            }
            
        </View>
        </View>
        <View className={mode==='grid'?'content':'content flex'}
        // style={{gridAutoRows:open&&rowCount>1?'1fr':'0',gridTemplateRows:`repeat(${rowCount},1fr)`,rowGap:rowCount>1?'10rpx':'0'}}
        style={{height:open&&rowCount>1?'auto':'cacl(0.9rem + 30rpx)'}}
        >
        {data.map((item)=>
            <View className="item" hoverClass="item-hover" hoverStayTime={50} key={item} onTap={debounce(()=>{handleItemTap(item)},300)}>
                <Text className="text">{item}</Text>
                <Image style={{display:onDelete?'block':'none'}} className='pic_cancel' src={cancelIcon} mode='scaleToFill' />
            </View>
        )}
        </View>
  </View>
  )
}
