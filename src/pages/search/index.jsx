import React, { useEffect, useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Image, ScrollView, Text,Input } from "@tarojs/components";
import { DEFAULT_PARAMS, REQUEST_STATUS,ALL_AREA, lorem_long } from "../../constants";
import { searchHotels } from "../../services/hotel";
import { queryString, handleParams, formatParams, dateFomatter_line,debounce } from "../../utils/util";
import SearchCard from '../../components/SearchCard/SearchCard'
import Divider from "../../components/Divider/Divider";
import LoadingPage from '../../components/LoadingPage/LoadingPage'
import Container from "../../components/Layout/Container/Container";
import Navbar from "../../components/Layout/Navbar/Navbar";
import Content from "../../components/Layout/Content/Content";
import searchIcon from '../../assets/images/search.svg'
import searchHistoryIcon from '../../assets/images/search-history.svg'
import hotActionIcon from '../../assets/images/hot-action.svg'
import brandIcon from '../../assets/images/brand.svg'
import cancelIcon from '../../assets/images/cancel.svg'
import "./index.scss";

export default function index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [searchFlag, setSearchFlag] = useState(false);
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate, setNeedUpdate] = useState(false);

  useLoad(() => {
    let params = Taro.getCurrentInstance().router.params;
    setSearchParams(handleParams(params, searchParams));
    setSearchFlag(true);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    if (update) {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      setSearchFlag(true);
      currPage.setData({ update: false });
    }
  });

  // useEffect(() => {
  //   if (searchFlag) {
  //     if (timerLoad) {
  //       clearTimeout(timerLoad);
  //     }
  //     setTimerLoad(
  //       setTimeout(() => {
  //         clearTimeout(timerLoad);
  //         setTimerLoad(null);
  //         loadHotelList(pageStatus, setPageStatus);
  //       }, 500)
  //     )
  //     setSearchFlag(false);
  //   }
  // }, [searchFlag])

  useEffect(() => {
    let pages = Taro.getCurrentPages();
    if (needUpdate) {
      if(pages.length >1)
      {
        let prevPage = pages[pages.length - 2]; //  获取上一页面
        prevPage.setData({
          update: true,
          city_name: searchParams.city_name,
          search_text:searchParams.search_text,
          new_rooms: searchParams.rooms,
          new_adult: searchParams.adult,
          new_child: searchParams.child,
          new_inDate: searchParams.inDate,
          new_outDate: searchParams.outDate,
        });
      }
      setNeedUpdate(false);
    }    
  }, [needUpdate]);

  const SearchHotels = async (status,setStatus) => {
    try {
      if(status === REQUEST_STATUS.LOADING)return;
      setStatus(REQUEST_STATUS.LOADING);
      let { city_name, inDate, outDate,search_text } = searchParams;
      let data = {
        checkin: dateFomatter_line(inDate),
        checkout: dateFomatter_line(outDate),
        hotel_name: search_text,
      }
      if (city_name) {
        data['city_name'] = city_name;
      }
      let res = await searchHotels(data) || [];
      let { data: hotel_list } = res;
      setSearchList(hotel_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
    }
  }


  const handleSelectHotel = (event, search_text) => {
    event.stopPropagation();
    setSearchParams({...searchParams,search_text});
    setInputFocus(false);
    setTimeout(()=>{
      setSearchFlag(true);
      setNeedUpdate(true);
    },200)
  }

  const createLoadMoreInfo = () => {
    switch (loadMoreStatus) {
      case REQUEST_STATUS.INIT: return (<></>);
      case REQUEST_STATUS.OK: return (<></>);
      case REQUEST_STATUS.LOADING: return (<><Text style={{ marginRight: '20rpx' }}>加载中</Text><Loading size="30rpx" /></>);
      case REQUEST_STATUS.NOMORE: return (<Text>没有更多酒店啦 🤐</Text>);
      case REQUEST_STATUS.ERROR: return (<Text>网络错误 🥵</Text>);
    }
  }

  return (
    <Container>
      <Navbar btnStyle={{ width:'auto', marginRight:'20rpx'}}>
          <View className='search-area'>
            <Input 
            type="text"
            controlled={true}
            className="input"
            placeholder='关键字/位置/品牌/酒店名/'
            placeholderClass='place-holder' />
            {/* <View className='pic_cancel_wrap' style={{visibility:hotelName?'visible':'hidden'}}><Image className='pic_cancel' src={cancelIcon} mode='scaleToFill' /></View> */}
            <View className="pic_search_wrap"><Image className='pic' src={searchIcon} mode='scaleToFill' ></Image></View>
          </View>
      </Navbar>
      <Content className="content-area">
        <View className="content-inner">
          <SearchCard title='历史记录' data={new Array(10).fill(lorem_long(1))} titleIcon={searchHistoryIcon}/>
          <SearchCard title='热门酒店' data={new Array(2).fill(lorem_long(1))} titleIcon={hotActionIcon}/>
          <SearchCard title='品牌' data={new Array(12).fill(lorem_long(1))} titleIcon={brandIcon}/>
        </View>
      </Content>
    </Container>
  )
}
