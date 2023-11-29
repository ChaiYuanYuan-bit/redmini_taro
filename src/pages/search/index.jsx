import React, { useEffect, useRef, useState } from "react";
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { View, Image, ScrollView, Text,Input } from "@tarojs/components";
import { DEFAULT_PARAMS, REQUEST_STATUS,ALL_AREA, lorem_long } from "../../constants";
import { searchHotels } from "../../services/hotel";
import { queryString, handleParams, formatParams, dateFomatter_line,debounce } from "../../utils/util";
import localSearch from "../../utils/history/search";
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

const hotel_data = ["希尔顿", "万豪", "洲际", "凯悦", "温德姆", "香格里拉", "康莱德", "万怡", "全季", "威斯汀", "华美达"];
const city_data = ["北京","上海","广州","深圳","厦门","香港","澳门","长沙","成都","哈尔滨", "吉林", "张家界", "丽江","九寨沟", "澳门","西安","青岛"]

export default function index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [searchHistory, setSearchHistory] = useState([]);
  const [searchFlag, setSearchFlag] = useState(false);
  const [needUpdate, setNeedUpdate] = useState(false);
  const [onGoHotel,setOnGoHotel] = useState(false);
  const [timerNav, setTimerNav] = useState(null);
  const [searchInput,setSearchInput] = useState('')
  const  input = useRef(null);

  useLoad(() => {
    let params = Taro.getCurrentInstance().router.params;
    loadSearchHistory();
    setSearchParams(handleParams(params, searchParams));
    setSearchFlag(true);
    input.current.focus();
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
  //   // if (searchFlag) {
  //   //   if (timerLoad) {
  //   //     clearTimeout(timerLoad);
  //   //   }
  //   //   setTimerLoad(
  //   //     setTimeout(() => {
  //   //       clearTimeout(timerLoad);
  //   //       setTimerLoad(null);
  //   //       loadHotelList(pageStatus, setPageStatus);
  //   //     }, 500)
  //   //   )
  //   //   setSearchFlag(false);
  //   // }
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

  useEffect(()=>{
    if(onGoHotel)
    {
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
  },[onGoHotel])
  
  const loadSearchHistory = ()=>{
    let history = localSearch.getAll();
    setSearchHistory(history);
  }

  const onDeleteAll = ()=>{
    localSearch.clear();
    loadSearchHistory();
  }

  const onDeleteItem = (item)=>{
    localSearch.remove(item)
    loadSearchHistory();
  }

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

  const handleSearchInput = (event) => {
    setSearchInput(event.target.value.trim());
  }

  const handleItemTap = (key,value)=>{
    if(value){
      localSearch.add(value)
    }
    setSearchParams({...searchParams,[key]:value});
    setNeedUpdate(true);
    setOnGoHotel(true);
  }

  const goToHotels = () => {
    let pages = Taro.getCurrentPages();
    let lastPage = pages[pages.length - 2]; // 获取上一个页面
   if(lastPage && lastPage.route==="pages/hotels/index")
   {
    Taro.navigateBack({delta:1})
   }
   else{
    Taro.redirectTo({ url: "/pages/hotels/index" + queryString(searchParams)});
   }
  };

  return (
    <Container>
      <Navbar btnStyle={{ width:'auto', marginRight:'20rpx'}}>
          <View className='search-area'>
            <Input 
            type="text"
            controlled={true}
            className="input"
            placeholder='关键字/位置/品牌/酒店名'
            onInput={handleSearchInput}
            onConfirm={()=>{handleItemTap('search_text',searchInput)}}
            ref={input}
            placeholderClass='place-holder' />
            {/* <View className='pic_cancel_wrap' style={{visibility:hotelName?'visible':'hidden'}}><Image className='pic_cancel' src={cancelIcon} mode='scaleToFill' /></View> */}
            <View className="pic_search_wrap" onTap={()=>{handleItemTap('search_text',searchInput)}}><Image className='pic' src={searchIcon} mode='scaleToFill' ></Image></View>
          </View>
      </Navbar>
      <Content className="content-area">
          {searchHistory.length?
          <SearchCard
          title='历史记录' 
          showDelete={true} 
          data={searchHistory} 
          titleIcon={searchHistoryIcon} 
          onItemTap={(value)=>{handleItemTap('search_text',value)}}
          onDeleteItem={onDeleteItem}
          onDeleteAll={onDeleteAll}
          />:<></>}
          <SearchCard title='热门城市' data={city_data} titleIcon={hotActionIcon} onItemTap={(value)=>{handleItemTap('city_name',value)}}/>
          <SearchCard title='酒店品牌' data={hotel_data} titleIcon={brandIcon} onItemTap={(value)=>{handleItemTap('search_text',value)}}/>
      </Content>
    </Container>
  )
}
