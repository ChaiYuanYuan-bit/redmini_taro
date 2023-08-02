import React, { useState,useEffect } from "react";
import Taro, { useLoad } from "@tarojs/taro";
import { Calendar } from "@taroify/core";
import { getPriceCalendar } from "../../services/hotel";
import { View, Text } from "@tarojs/components";
import { REQUEST_STATUS,MIN_DATE,MAX_DATE } from "../../constants";
import LoadingPage from "../../components/LoadingPage/LoadingPage";
import {
  dayFormatter,
  getDays,
  calendarToMap,
} from "../../utils/util";
import "./index.scss";

export default function index() {
  const [prevPage,setPrevPage] = useState();//  获取上一页面
  const [sendDate, setSendDate] = useState([]);
  const [showDate, setShowDate] = useState([]);
  const [hotelId,setHotelId] = useState('');
  const [priceCalendar, setPriceCalendar] = useState(null);
  const [status, setStatus] = useState(REQUEST_STATUS.INIT);
  const [sendStatus,setSendStatus] = useState(false);

  useLoad(() => {
    let params = Taro.getCurrentInstance().router.params;
    const { inDate, outDate } = params;
    setSendDate([new Date(inDate), new Date(outDate)]);
    setShowDate([new Date(inDate), new Date(outDate)]);
    if(params.hotelId)
    {
      setHotelId(params.hotelId);
    }
  });

  useEffect(()=>{
    if (hotelId) {
      loadPriceCalendar(status,setStatus);
    } else {
      setStatus(REQUEST_STATUS.OK);
    }
  },[hotelId])

  useEffect(()=>{
    if(sendStatus)
    {
      let prevPage = Taro.getCurrentPages()[Taro.getCurrentPages().length-2];
      prevPage.setData({
        update:true,
        new_inDate: sendDate[0],
        new_outDate: sendDate[1],
      });
      Taro.navigateBack({
        delta: 1,
      });
      setSendStatus(false);
    }
  },[sendStatus])

  const loadPriceCalendar = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      const calendar = (await getPriceCalendar(hotelId)) || [];
      const new_calendar = calendarToMap(calendar);
      setPriceCalendar(new_calendar);
      setStatus(REQUEST_STATUS.OK);
      // console.log(new_calendar);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
      console.log(error);
    }
  };
  const handleConfirm = () => {
    prevPage.setData({
      update:true,
      new_inDate: sendDate[0],
      new_outDate: sendDate[1],
    });
    Taro.navigateBack({
      delta: 1,
    });
  };
  const handleOnChange = (dateRange) => {
    if (dateRange.length) {
      const [start, end] = dateRange;
      if (start == end) return;
      setShowDate(dateRange);
      if (!getDays(dateRange) || getDays(dateRange) <= 0) return;
      setSendDate(dateRange);
      setSendStatus(true);
      console.log(dateRange)
    }
  };
  return (
    <>
            {status == REQUEST_STATUS.LOADING?<LoadingPage/>:<><View className="datePicker-top">
        <Calendar
          type="range"
          title={
            getDays(showDate)
              ? `${getDays(showDate) + 1}天${getDays(showDate)}晚`
              : ""
          }
          style={{ height: "100%" }}
          className="custom-calendar"
          value={showDate}
          min={MIN_DATE}
          // max={MAX_DATE}
          onChange={handleOnChange}
          formatter={dayFormatter(priceCalendar)}
        >
          <Calendar.Footer></Calendar.Footer>
        </Calendar>
      </View>
      {/* <View className="datePicker-bottom">
        <View
          className="datePicker-btn"
          hoverClass="datePicker-btn-hover"
          hoverStayTime="200"
          // onClick={handleConfirm}
        >
          <Text>确定</Text>
        </View>
      </View> */}
      </>}
      
    </>
  );
}
