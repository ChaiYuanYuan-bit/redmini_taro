import React, { useEffect, useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Image, ScrollView, Text } from "@tarojs/components";
import { DEFAULT_PARAMS, REQUEST_STATUS, ALL_AREA } from "../../constants";
import { searchHotels } from "../../services/hotel";
import { checkUserInfo } from "../../services/user";
import { queryString, handleParams, formatParams, dateFomatter_line, dateFomatter_line_mmdd, debounce } from "../../utils/util";
import HotelCard from "../../components/HotelCard/HotelCard";
import Divider from "../../components/Divider/Divider";
import Loading from '../../components/ICON/Loading/Loading'
import LoadingPage from '../../components/LoadingPage/LoadingPage'
import Container from "../../components/Layout/Container/Container";
import Navbar from "../../components/Layout/Navbar/Navbar";
import Content from "../../components/Layout/Content/Content";
import SearchMenu from "../../components/SearchMenu/SearchMenu";

import "./index.scss";
import { useRef } from "react";

const MODE = 1; //1:跳转到搜索页 2：不跳转搜索页，直接展示下拉搜索结果

export default function index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [searchFlag, setSearchFlag] = useState(false);
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [searchHotelStatus, setSearchHotelStatus] = useState(REQUEST_STATUS.OK);
  const [inputFocus, setInputFocus] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState(REQUEST_STATUS.INIT);
  const [loadMoreStatus, setLoadMoreStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate, setNeedUpdate] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [searchList, setSearchList] = useState([]);
  const [hotelTotal, setHotelTotal] = useState(-1);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [timerSearch, setTimerSearch] = useState(null);
  const [timerLoad, setTimerLoad] = useState(null);
  const prevHotelName = useRef('');

  useLoad(() => {
    //处理前一页面携带的params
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

  useEffect(() => {
    if (searchFlag) {
      if (timerLoad) {
        clearTimeout(timerLoad);
      }
      setTimerLoad(
        setTimeout(() => {
          clearTimeout(timerLoad);
          setTimerLoad(null);
          loadHotelList(pageStatus, setPageStatus);
        }, 500)
      )
      setSearchFlag(false);
    }
  }, [searchFlag])

  useEffect(() => {
    let pages = Taro.getCurrentPages();
    if (needUpdate) {
      if (pages.length > 1) {
        let prevPage = pages[pages.length - 2]; //  获取上一页面
        prevPage.setData({
          update: true,
          city_name: searchParams.city_name,
          search_text: searchParams.search_text,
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

  //检查是否有更多数据
  useEffect(() => {
    if (hotelTotal !== -1 && hotelTotal === hotels.length) {
      setHasMore(false);
      setLoadMoreStatus(REQUEST_STATUS.NOMORE);
    }
  }, [hotels])

  //加载更多
  useEffect(() => {
    if (currentPage !== 1) {
      loadMoreHotels(loadMoreStatus, setLoadMoreStatus)
    }
  }, [currentPage])

  //下拉搜索框，防抖处理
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
            SearchHotels();
            //清除定时器
            clearTimeout(timerSearch);
            setTimerSearch(null);
          }, 700)
        )
      }
      else {
        if (timerSearch) {
          clearTimeout(timerSearch);
          setTimerSearch(null);
        }
        if (!searchParams.search_text && searchList.length !== 0) {
          setSearchList([]);
        }
      }
    }
  }, [searchParams.search_text, inputFocus])

  const loadHotelList = async (status, setStatus, _finishRefresh = null) => {
    try {
      if (status === REQUEST_STATUS.LOADING || !status || !setStatus) { finishRefresh(_finishRefresh); return; }
      setStatus(REQUEST_STATUS.LOADING);
      resetSearchState();
      let data = formatSearchData(1, pageSize);
      let res = await searchHotels(data) || [];
      let { data: hotel_list, total } = res;
      setHotelTotal(total);
      setHotels(hotel_list);
      setStatus(REQUEST_STATUS.OK);
      finishRefresh(_finishRefresh);
    } catch (error) {
      console.log(error)
      finishRefresh(_finishRefresh);
      setStatus(REQUEST_STATUS.ERROR);
    }
  }

  const loadMoreHotels = async (status, setStatus) => {
    try {

      if (status == REQUEST_STATUS.LOADING) return;
      setStatus(REQUEST_STATUS.LOADING);
      let data = formatSearchData();
      let res = await searchHotels(data) || [];
      let { data: hotel_list } = res;
      setHotels([...hotels, ...hotel_list]);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
    }
  }

  const SearchHotels = async () => {
    try {
      if (searchHotelStatus === REQUEST_STATUS.LOADING) return;
      setSearchHotelStatus(REQUEST_STATUS.LOADING);
      let { city_name, inDate, outDate, search_text } = searchParams;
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
      setSearchHotelStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setSearchHotelStatus(REQUEST_STATUS.ERROR);
    }
  }

  const formatSearchData = (current, page_size) => {
    let { city_name, search_text, inDate, outDate } = searchParams;
    let data = {
      current: current || currentPage,
      page_size: page_size || pageSize,
      checkin: dateFomatter_line(inDate),
      checkout: dateFomatter_line(outDate),
    }
    if (city_name) {
      data['city_name'] = city_name;
    }
    if (search_text) {
      data['hotel_name'] = search_text;
    }
    return data;
  }

  const resetSearchState = () => {
    setHotelTotal(-1);
    setHasMore(true);
    setLoadMoreStatus(REQUEST_STATUS.INIT);
    setCurrentPage(1);
  }

  const finishRefresh = (_finishRefresh) => {
    if (_finishRefresh) {
      setTimeout(() => { _finishRefresh(); }, 500);
    }
  }

  const handleSelectHotel = (event, search_text) => {
    event.stopPropagation();
    setSearchParams({ ...searchParams, search_text });
    setInputFocus(false);
    setTimeout(() => {
      setSearchFlag(true);
      setNeedUpdate(true);
    }, 200)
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

  const goToRooms = (item) => {
    if (checkUserInfo()) {
      Taro.navigateTo({
        url: '/pages/hotels/detail/index' + queryString(
          {
            ...searchParams,
            hotel_id: item.hotel_id
          })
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

  return (
    <Container onTouchStart={() => { if (inputFocus) { setInputFocus(false); } }}>
      <Navbar>
        <Text>酒店列表页</Text>
      </Navbar>
      <SearchMenu
        mode={MODE}
        city={searchParams.city_name ? decodeURI(searchParams.city_name) : ALL_AREA}
        checkIn={dateFomatter_line_mmdd(searchParams.inDate)}
        checkOut={dateFomatter_line_mmdd(searchParams.outDate)}
        hotelName={searchParams.search_text ? searchParams.search_text : ''}
        onCityTap={debounce(goToAreaPicker, 300)}
        onDateTap={debounce(goToDatePicker, 300)}
        focus={inputFocus}
        onTap={(event) => {
          event.stopPropagation();
          if (MODE !== 1) {
            setInputFocus(true);
          } else {
            goToSearch()
          }
        }}
        onInputFocus={() => { setInputFocus(true) }}
        onInput={(event) => { setSearchParams({ ...searchParams, search_text: event.target.value.trim() }); }}
        onCancelTap={() => {
          if (MODE !== 1) {
            if (prevHotelName.current !== searchParams.search_text) {
              prevHotelName.current = searchParams.search_text;
            }
          }
          setSearchParams({ ...searchParams, search_text: '' });
          setSearchFlag(true);
          setNeedUpdate(true);
        }}
        onSearchTap={() => {
          
          if (MODE !== 1) {
            if (searchParams.search_text) {
              setSearchFlag(true);
              setNeedUpdate(true);
              if (prevHotelName.current !== searchParams.search_text) {
                prevHotelName.current = searchParams.search_text;
              }
            }
          }else{
            goToSearch();
          }
        }}
      />
      <View className="res-area-wrapper" onTouchStart={(event) => { event.stopPropagation(); }}>
        <View className="res-area" style={{ height: searchParams.search_text && inputFocus ? '' : '0' }}>
          <ScrollView className="res-area-inner" scrollY={true} scrollX={false} enhanced={true} bounces={false}>
            {
              searchHotelStatus === REQUEST_STATUS.LOADING ? <View className="res-title"><Loading /></View> :
                (
                  searchList.length ?
                    <>
                      <View className="res-title">共{searchList.length}家酒店</View>
                      {
                        searchList.map((item, index) => (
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
      <Content
        enablePullDownRefresh={pageStatus === REQUEST_STATUS.INIT || pageStatus === REQUEST_STATUS.LOADING ? false : true}
        onRefresh={loadHotelList}
        status={refreshStatus}
        setStatus={setRefreshStatus}
        hasMore={hasMore}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      >
        {
          pageStatus === REQUEST_STATUS.LOADING || pageStatus === REQUEST_STATUS.ERROR || pageStatus === REQUEST_STATUS.INIT ? <LoadingPage /> : (hotels.map((item, index) => (
            <HotelCard
              className='list-content-hotels-card'
              HotelInfo={item} goToRooms={debounce(goToRooms, 300)}
              onLocationTap={onLocationTap}
              key={item.hotel_id} />
          )))
        }
        <Divider
          className="load-more-info"
          style={{ visibility: loadMoreStatus === REQUEST_STATUS.INIT || loadMoreStatus === REQUEST_STATUS.OK ? 'hidden' : 'visible' }}>
          {createLoadMoreInfo()}
        </Divider>
      </Content>
    </Container>
  )
}
