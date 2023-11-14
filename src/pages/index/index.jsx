import React, { useEffect, useState, useRef } from "react";
import Taro, { useLoad, useDidShow, useShareAppMessage, useShareTimeline } from "@tarojs/taro";
import { View, Swiper, SwiperItem, Image, Text, ScrollView, Input } from "@tarojs/components";
import { DEFAULT_PARAMS, REQUEST_STATUS, ALL_AREA } from "../../constants";
import { queryString, formatParams, dateFomatter_line, getDays, getWeek, dateFomatter_line_mmdd, debounce } from "../../utils/util";
import { getHotelsList, searchHotels } from "../../services/hotel";
import { checkUserInfo } from "../../services/user";
import HotelCard from "../../components/HotelCard/HotelCard"
import Card from "../../components/Card/Card";
import Diverder from '../../components/Divider/Divider'
import Loading from '../../components/ICON/Loading/Loading'
import Empty from "../../components/Empty/Empty";
import searchIcon from '../../assets/images/search.svg'
import cancelIcon from '../../assets/images/cancel.svg'
import locationIcon from '../../assets/images/location-line.svg'
import arrowRight from '../../assets/images/arrow-right.svg'
import hotelBg from '../../assets/images/hotel.jpg';
import networkIcon from '../../assets/images/network.svg'
import "./index.scss";

const MODE = 1; //1:跳转到搜索页 2：不跳转搜索页，直接展示下拉搜索结果

export default function Index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotels, setHotels] = useState([]);
  const [searchHotelStatus, setSearchHotelStatus] = useState(REQUEST_STATUS.OK);
  const [inputFocus, setInputFocus] = useState(false);
  const [recommend, setRecomend] = useState([]);
  const [status, setStatus] = useState(REQUEST_STATUS.INIT);
  const [searchFlag, setSearchFlag] = useState(false);
  const [onGoHotel, setOnGoHotel] = useState(false);
  const [timerSearch, setTimerSearch] = useState(null);
  const [timerNav, setTimerNav] = useState(null);
  const prevHotelName = useRef('');

  useLoad(async () => {
    setSearchFlag(true);
  });

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    if (update) {
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      setSearchFlag(true);
      currPage.setData({ update: false });
    }
  });

  useShareAppMessage(() => {
    return {
      title: hotelDetail?.hotel_name || '',
      path: `pages/hotels/detail/index?hotel_id=${hotelId}`,
      imageUrl: hotelDetail.hotel_main_img,
    }
  })

  useShareTimeline(() => {
    return {
      title: hotelDetail?.hotel_name || '',
      query: `hotel_id=${hotelId}`,
      path: 'pages/hotels/detail/index',
      imageUrl: hotelDetail.hotel_main_img,
    }
  })

  useEffect(() => {
    if (searchFlag) {
      loadRecommendHotel(status, setStatus);
      setSearchFlag(false);
    }
  }, [searchFlag])

  useEffect(() => {
    if (prevHotelName.current !== searchParams.search_text) {
      if (searchParams.search_text && inputFocus) {
        prevHotelName.current = searchParams.search_text;
        if (timerSearch) {
          clearTimeout(timerSearch);
        }
        setTimerSearch(
          setTimeout(() => {
            //搜索酒店
            searchHotelList();
            //清除定时器
            clearTimeout(timerSearch);
            setTimerSearch(null);
          }, 300)
        )
      }
      else {
        if (timerSearch) {
          clearTimeout(timerSearch);
          setTimerSearch(null);
        }
        if (!searchParams.search_text && hotels.length !== 0) {
          setHotels([]);
        }
      }
    }
  }, [searchParams.search_text, inputFocus])

  useEffect(() => {
    if (onGoHotel) {
      if (timerNav) {
        clearTimeout(timerNav);
      }
      setTimerNav(
        setTimeout(() => {
          //搜索酒店
          goToHotels();
          //清除定时器
          clearTimeout(timerNav);
          setTimerSearch(null);
        }, 300)
      )
      setOnGoHotel(false);
    }
  }, [onGoHotel])

  const loadRecommendHotel = async (status, setStatus) => {
    try {
      if (!status || !setStatus) return;
      if (status === REQUEST_STATUS.LOADING) return;
      setStatus(REQUEST_STATUS.LOADING);
      if (status == 'loading') return;
      let data = {
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms
      }
      let hotel_list = (await getHotelsList(data)) || [];
      setRecomend(hotel_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setTimeout(() => { setStatus(REQUEST_STATUS.ERROR); }, 2000)
      console.log(error);
    }
  }

  const searchHotelList = async () => {
    try {
      setSearchHotelStatus(REQUEST_STATUS.LOADING);
      let data = formatSearchData();
      let res = await searchHotels(data) || [];
      console.log(data)
      let { data: hotel_list } = res;
      setHotels(hotel_list);
      setSearchHotelStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
    }
  }

  const formatSearchData = () => {
    let { city_name, inDate, outDate, search_text } = searchParams;
    let data = {
      checkin: dateFomatter_line(inDate),
      checkout: dateFomatter_line(outDate),
      hotel_name: search_text,
    }
    if (city_name) {
      data['city_name'] = city_name;
    }
    return data;
  }

  const handleSearchInput = (event) => {
    setSearchParams({ ...searchParams, search_text: event.target.value.trim() })
  }

  const handleSelectHotel = (event, search_text) => {
    event.stopPropagation();
    setSearchParams({ ...searchParams, search_text });
    setInputFocus(false);
    setOnGoHotel(true);
  }

  const goToHotels = () => {
    Taro.navigateTo({ url: "/pages/hotels/index" + queryString(searchParams) });
  };

  const goToAreaPicker = () => {
    Taro.navigateTo({
      url:
        "/pages/areaPicker/index" + queryString({ city_name: searchParams.city_name })
    });
  };

  const goToDatePicker = () => {
    Taro.navigateTo({
      url:
        "/pages/datePicker/index" +
        queryString({
          inDate: searchParams.inDate,
          outDate: searchParams.outDate,
        }),
    });
  };

  const goToRooms = (item) => {
    if (checkUserInfo()) {
      Taro.navigateTo({
        url:
          "/pages/hotels/detail/index" +
          queryString({
            hotel_id: item.hotel_id,
            ...searchParams
          }),
      });
    }
    else {
      Taro.navigateTo({
        url: '/pages/login/index'
      });
    }
  };

  const goToSearch = (item) => {
    Taro.navigateTo({
      url: '/pages/search/index' + queryString(searchParams)
    });
  };

  const onLocationTap = (event, item) => {
    event.stopPropagation();
    Taro.navigateTo({
      url: '/pages/map/index' + queryString(
        {
          latitude: item.latitude,
          longitude: item.longitude,
          address: item.address,
          name: item.hotel_name
        })
    });
  }

  const createSwiperItem = () => {
    //swipper 中的key必须要，否则会导致swippper不切换
    if (status === REQUEST_STATUS.OK) {
      return (<Swiper
        style={{ height: '680rpx', marginLeft: '20rpx', boxSizing: 'border-box', width: '100%' }}
        key={'ok'}
        lazyRender
        autoplay={true}
        interval={5000}
        previousMargin="0"
        nextMargin="50rpx"
        vertical={false}
        circular
      >
        {recommend.map((item) => (
          <SwiperItem
            key={item.hotel_id}
            className="home-recommend-card_swiper-item"
          >
            <HotelCard className="home-recommend-card" HotelInfo={item} goToRooms={debounce(goToRooms, 300)} onLocationTap={onLocationTap} key={item.hotel_id} />
          </SwiperItem>
        ))}
      </Swiper>);
    }
    else if (status === REQUEST_STATUS.INIT || status === REQUEST_STATUS.LOADING) {
      return (<Swiper
        style={{ height: '680rpx', marginLeft: '20rpx', boxSizing: 'border-box', width: '100%' }}
        lazyRender
        autoplay={false}
        previousMargin="0"
        nextMargin="50rpx"
        key={'loading'}
        circular
      >
        {new Array(5).fill(1).map((item, index) => (
          <SwiperItem
            key={index}
            className="home-recommend-card_swiper-item"
          >
            <HotelCard status={status} />
          </SwiperItem>
        ))}
      </Swiper>);
    }
    else {
      return (<Empty onTap={debounce(() => { setSearchFlag(true) }, 300)} src={networkIcon} description={'网络错误，点击刷新🤗'} />);
    }
  }
  return (
    <View className="home-container">
      <ScrollView className="home-content" scrollY={true} enhanced={true} bounces={false}>
        <View className="home-content-inner" onTouchStart={() => { if (inputFocus) { setInputFocus(false) } }}>
          <View className="home-top-container">
            <Card className="search-area-wrap">
              <View className="hotel-search-wrap">
                <View className="hotel-search-row">
                  <View className="city-wrap" onTap={debounce(goToAreaPicker, 300)}>
                    <Image className="pic" src={locationIcon} mode="scaleToFill" />
                    <Text className="text">{searchParams.city_name ? decodeURI(searchParams.city_name) : ALL_AREA}</Text>
                  </View>
                  <View className="line"></View>
                  <View className="hotel-pos-filter-selected">
                    <View className="input-wrapper">
                      {MODE === 1 ?
                        <Text className={searchParams.search_text ? "input" : "input place-holder"} onClick={(event) => {
                          event.stopPropagation();
                          goToSearch();
                        }}>
                          {searchParams.search_text || '搜索酒店名称'}
                        </Text> :
                        <Input type="text"
                          controlled={true}
                          className="input"
                          value={searchParams.search_text}
                          onClick={(event) => {
                            event.stopPropagation();
                            setInputFocus(true);//打开本行注释，注释掉下面一行即打开本页的搜索功能
                          }}
                          onInput={handleSearchInput}
                          onFocus={() => { setInputFocus(true) }}
                          focus={inputFocus}
                          placeholder='搜索酒店名称或关键字'
                          placeholderClass='place-holder' />}
                      <View className="pic_cancel_wrap" style={{ visibility: searchParams.search_text ? 'visible' : 'hidden' }}><Image className="pic_cancel" onTap={() => { setSearchParams({ ...searchParams, search_text: '' }) }} src={cancelIcon} mode="scaleToFill" /></View>
                      <Image className="pic" src={searchIcon} mode="scaleToFill" onTap={() => {
                        if (MODE !== 1) {
                          if (searchParams.search_text){
                            setOnGoHotel(true);
                          }
                        }
                        else {
                          goToSearch();
                        }
                      }} />
                    </View>
                    <View className="res-area" style={{ height: searchParams.search_text && inputFocus ? '' : '0' }} onTouchStart={(event) => { event.stopPropagation(); }}>
                      <ScrollView className="res-area-inner" scrollY={true} scrollX={false} enhanced={true} bounces={false}>
                        {
                          searchHotelStatus === REQUEST_STATUS.LOADING ? <View className="res-title"><Loading /></View> :
                            (
                              hotels.length ?
                                <>
                                  <View className="res-title">共{hotels.length}家酒店</View>
                                  {
                                    hotels.map((item, index) => (
                                      <View className="res-row" hoverClass="res-row-hover" key={item.hotel_id} onTap={(event) => { handleSelectHotel(event, item.hotel_name) }}>
                                        <Text className="text">{index + 1}{'. '}{item.hotel_name}</Text>
                                      </View>
                                    ))
                                  }
                                </> : <View className="res-title">无搜索结果</View>
                            )
                        }
                      </ScrollView>
                      <View className="res-area-overlay"></View>
                    </View>
                    <View className="clearfix"></View>
                  </View>
                </View>
                <Diverder style={{ marginBottom: '30rpx' }} />
                <View className="hotel-search-row">
                  <View className="date-area" onTap={debounce(goToDatePicker, 300)}>
                    <View className="check-text">
                      <Text className="date">{dateFomatter_line_mmdd(searchParams.inDate)}</Text>
                      <Text className="desp">{getWeek(searchParams.inDate)}</Text>
                    </View>
                    <View className="days">共{getDays([searchParams.outDate, searchParams.inDate])}晚</View>
                    <View className="check-text">
                      <Text className="date">{dateFomatter_line_mmdd(searchParams.outDate)}</Text>
                      <Text className="desp">{getWeek(searchParams.outDate)}</Text>
                    </View>
                  </View>
                </View>
                <Diverder style={{ marginBottom: '30rpx' }} />
                <View className="hotel-search-btn-wrap">
                  <View
                    onTap={() => {
                      setOnGoHotel(true);
                      // goToSearch();
                    }}
                    className="hotel-search-btn"
                    hoverClass="hotel-search-btn-hover"
                    hoverStayTime="200"
                  >
                    <Text>搜索酒店</Text>
                  </View>
                </View>
              </View>
            </Card>
            <View className="top-bg-area-wrap">
              <View className="top-bg-overlay" />
              <Image
                className="top-bg"
                src={Taro.getStorageSync('appInfo')?.image ? Taro.getStorageSync('appInfo').image : hotelBg}
              />
            </View>
          </View>
          <View className="home-recommend-container">
            <View className="home-recommend-container-header">
              <text className="title">为您推荐的酒店</text>
              <View
                className="more-wrap"
                hoverClass="more-wrap-hover"
                hoverStayTime="200"
                onTap={debounce(goToHotels, 300)}
              >
                <Text>查看更多</Text>
                <Image src={arrowRight} className="arrow" />
              </View>
            </View>
            {createSwiperItem()}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
