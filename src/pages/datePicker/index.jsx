import React, { useState } from 'react';
import Taro,{useLoad} from "@tarojs/taro";
import { Calendar } from '@taroify/core';
import { View,Text } from '@tarojs/components'
import { dayFormatter,getTodayNextDate,getDays } from '../../utils/util';
import './index.scss'

export default function index() {
    //获取上一页地址
    let pages = Taro.getCurrentPages(); // 获取当前的页面栈 
    let prevPage = pages[pages.length-2]; //  获取上一页面
    const [sendDate,setSendDate] = useState([]);
    const [showDate,setShowDate] = useState([]);
    const minDate = getTodayNextDate()[0];
    useLoad(()=>{
        let {inDate,outDate} = Taro.getCurrentInstance().router?.params;
        console.log(new Date(inDate),new Date(outDate))
        setSendDate([new Date(inDate),new Date(outDate)]);
        setShowDate([new Date(inDate),new Date(outDate)]);
    })
    const handleConfirm = ()=>{
        prevPage.setData({
            new_inDate:sendDate[0],
            new_outDate:sendDate[1]
        })
        Taro.navigateBack({
            delta:1
        })
    }
    const handleOnChange = (dateRange)=>{
        if (dateRange.length) {
            const [start,end] = dateRange;
            if(start==end)
            return;
            setShowDate(dateRange);
            if(!getDays(dateRange)||getDays(dateRange)<=0)
            return;
            setSendDate(dateRange);
          }
    }
  return (
    <>
    <View className='datePicker-top'>
    <Calendar
          type="range"
          title={getDays(showDate)?`${getDays(showDate)+1}天${getDays(showDate)}晚`:''}
          style={{height:"100%"}}
          value={showDate}
          min={minDate}
          onChange={handleOnChange}
          formatter={dayFormatter}
        >
          <Calendar.Footer>
    </Calendar.Footer>
    </Calendar>
    </View>
    <View className='datePicker-bottom'>
        <View className='datePicker-btn' hoverClass='datePicker-btn-hover' hoverStayTime="200" onClick={handleConfirm}>
            <Text>确定</Text>
        </View>
    </View>
    </>
  )
}
