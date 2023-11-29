import React, { useState, useEffect,Fragment } from "react";
import Taro, { useLoad, useDidShow,useShareAppMessage,useShareTimeline,useAddToFavorites, useUnload } from "@tarojs/taro";
import { View, Swiper, SwiperItem, Image, Text, ScrollView, } from "@tarojs/components";
import { Tag, Popup, Skeleton, } from "@taroify/core";
import { DEFAULT_PARAMS, REQUEST_STATUS } from "../../../constants";
import { handleParams, throttle, queryString, formatParams, debounce, getDays, dateFomatter_line } from "../../../utils/util";
import { getRooms, getHotelDetail } from "../../../services/hotel";
import RoomCard from "../../../components/RoomCard/RoomCard";
import Days from "../../../components/ICON/Days/Days";
import Empty from "../../../components/Empty/Empty";
import MapCard from "../../../components/MapCard/MapCard";
import homeIcon from "../../../assets/images/home-line.svg"
import hotelIcon from "../../../assets/images/hotel-icon.svg";
import bedIcon from "../../../assets/images/bed.svg";
import guideIcon from "../../../assets/images/guide.svg";
import arrowLeft from "../../../assets/images/back.svg"
import houseIcon from "../../../assets/images/house.svg";
import dotIcon from "../../../assets/images/dot.svg";
import timeIcon from "../../../assets/images/time-color.svg"
import networkIcon from '../../../assets/images/network.svg'
import homeBackIcon from '../../../assets/images/home-fill.svg'
import homeFloatIcon from '../../../assets/images/home_line_2.svg'

import "./index.scss";

export default function index() {
  const [hotelId, setHotelId] = useState("");
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotelDetail, setHotelDetail] = useState({});
  const [mainPic, setMainPic] = useState([]);
  const [tags, setTags] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [roomOpen, setRoomOpen] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [cancellation, setCancellation] = useState(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [cancellationOpen, setCancellationOpen] = useState(false);
  const [currentPicId, setCurrentPicId] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [hotelStatus, setHotelStatus] = useState(-1);
  const [roomStatus, setRoomStatus] = useState(REQUEST_STATUS.INIT);
  const [needUpdate, setNeedUpdate] = useState(false);
  const [canNavBack,setCanNavBack] = useState(true);//是否可以返回
  const [hideNavbar,setHideNavbar] = useState(false);//是否隐藏NavBar
  const [displayHalf,setDisplatHalf] = useState(false);//是否半屏显示
  const [showFloatBtn,setShowFloatBtn] = useState(false);
  const [timer,setTimer] = useState(null);

  useLoad(async () => {
    //处理前一页面的params
    let params = Taro.getCurrentInstance().router.params;
    let pages = Taro.getCurrentPages();
    setSearchParams(handleParams(params, searchParams));
    setHotelId(params.hotel_id);
    //判断是否可以返回
    if(pages.length <= 1)
    {
      setCanNavBack(false);
      setShowFloatBtn(true);
    }
    //检测当前是否是半屏笔记
    let displayMode  = Taro.displayHalf;
    if(displayMode)
    {
      console.log('first_show',Taro.getStorageSync('first_show'))
      setDisplatHalf(true);
      if(!showFloatBtn)setShowFloatBtn(true);
      if(Taro.getStorageSync('first_show')!==false){
        //说明不是半屏展示首页
        setHideNavbar(true);
        Taro.setStorageSync('first_show',true);
      }
    }
  });

  useUnload(()=>{
    //设置非第一次显示
    if(displayHalf && Taro.getStorageSync('first_show'))
    {
      Taro.setStorageSync('first_show',false);
    }
  })

  useDidShow(() => {
    let pages = Taro.getCurrentPages();
    let currPage = pages[pages.length - 1]; // 获取当前页面
    let update = currPage.data?.update || false;
    // console.log("needupdate", update);
    if (update) {
      setNeedUpdate(true);
      const new_params = formatParams(searchParams, currPage.data);
      setSearchParams(new_params);
      currPage.setData({ update: false });
    }
  });

  useShareAppMessage(()=>{
    return {
      title:hotelDetail?.hotel_name||'',
      path:`pages/hotels/detail/index?hotel_id=${hotelId}`,
      imageUrl:hotelDetail.hotel_main_img,
    }
  })

  useShareTimeline(()=>{
    return {
      title:hotelDetail?.hotel_name||'',
      query:`hotel_id=${hotelId}`,
      path:'pages/hotels/detail/index',
      imageUrl:hotelDetail.hotel_main_img,
    }
  })

  useAddToFavorites(() => {
    return {
      title:hotelDetail?.hotel_name||'',
      query:`hotel_id=${hotelId}`,
      imageUrl:hotelDetail.hotel_main_img,
    }
  })

  //加载酒店详情
  useEffect(() => {
    if (hotelId !== "") {
      loadHotelDetail(pageStatus, setPageStatus);
    }
  }, [hotelId]);

  //判断酒店上架状态
  useEffect(() => {
    if (hotelStatus === 1) {
      loadRooms(roomStatus, setRoomStatus);
    }
  }, [hotelStatus]);

  //更新前一页面栈的数据，同步params
  useEffect(() => {
    if (needUpdate) {
      loadRooms(roomStatus, setRoomStatus);
      if(canNavBack)
      {
        let pages = Taro.getCurrentPages();
        let prevPage = pages[pages.length - 2]; //  获取上一页面
        prevPage.setData({
          update: true,
          city_name: searchParams.city_name,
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

  const loadHotelDetail = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        hotel_id: hotelId,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms,
      };
      let hotel = await getHotelDetail(data);
      let temp_tage = hotel.tag_name;
      if (temp_tage.length > 4) setTags(temp_tage.splice(0, 4));
      else setTags(temp_tage);
      console.log(hotel)
      setHotelDetail(hotel);
      setHotelStatus(hotel.status);
      setMainPic(hotel.main_photo_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
      console.log(error);
    }
  };

  const loadRooms = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        hotel_id: hotelId,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: searchParams.rooms,
      };
      // console.log(data)
      let rooms = await getRooms(data);
      setRooms(rooms);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
      // Taro.showToast({
      //   title: "加载失败",
      //   icon: "none",
      //   duration: 1000,
      // });
      setStatus(REQUEST_STATUS.ERROR);
    }
  };

  const goToHome = ()=>{
    Taro.switchTab({url:'/pages/index/index'})
  }

  const navBack = () => {
    if(canNavBack)
    {
      Taro.navigateBack({
        delta:1
      })
    }
    else{
      goToHome();
    }
  };

  const previewImage = () => {
    Taro.previewImage({
      current: mainPic[currentPicId],
      urls: mainPic,
    });
  };

  const onLocationTap = () => {
    Taro.navigateTo({
      url:
        "/pages/map/index" +
        queryString({
          latitude: hotelDetail.latitude,
          longitude: hotelDetail.longitude,
          address: hotelDetail.address,
          name: hotelDetail.hotel_name,
        }),
    });
  };

  const goToDatePicker = () => {
    Taro.navigateTo({
      url:
        "/pages/datePicker/index" +
        queryString({
          inDate: searchParams.inDate,
          outDate: searchParams.outDate,
          hotelId: hotelId,
        }),
    });
  };

  const changeNavBarOpacity = (event) => {
    let scrollY = event.target.scrollTop * 1;
    let top_max = 200;
    let top_min = 80;
    if (scrollY >= top_max) {
      if (opacity < 1) {
        setOpacity(1);
      }
    } else if (scrollY >= top_min) {
      setOpacity(scrollY / top_max);
    } else {
      setOpacity(0);
    }
  };

  const controlFloatBtn =(state) => {
    if(state){
      //显示Float btn
      if(!showFloatBtn)
      {
        if(timer)
        {
          clearTimeout(timer);
          setTimer(null);
        }
        setTimer(
          setTimeout(()=>{
            setShowFloatBtn(true);
          },2000)
        )
      }
    }else{
      //隐藏Float btn
      if(showFloatBtn){
          if(timer)
          {
            clearTimeout(timer);
            setTimer(null);
          }
          setTimer(
            setTimeout(()=>{
              setShowFloatBtn(false);
            },200)
          )
        }
      }
  }

  const handleFloatClick = () => {
    if(showFloatBtn)
    {
      goToHome();
    }
    else{
      setShowFloatBtn(true);
    }
  }

  const createRoomCards = () => {
    if(roomStatus === REQUEST_STATUS.INIT || roomStatus === REQUEST_STATUS.LOADING)
    {
      return new Array(9).fill(1).map((_, index) => (
        <View className="card-wrap" key={index}>
          <RoomCard roomStatus={REQUEST_STATUS.LOADING} />
        </View>
      ));
    }
    else if (roomStatus === REQUEST_STATUS.OK) {
     
      return rooms.map((item, index) => {
        return(
          <View className="card-wrap" key={item.id}>
            <RoomCard
              defaultOpen={index === 0 ? true : false}
              hotelInfo={hotelDetail}
              roomStatus={roomStatus}
              roomInfo={item}
              setRoomOpen={setRoomOpen}
              setCancellation={setCancellation}
              setCancellationOpen = {setCancellationOpen}
              setRoomId={setRoomId}
              searchParams={searchParams}
            />
          </View>
        )
      });
    } else {
      return (<Empty
        src="https://img.yzcdn.cn/vant/custom-empty-image.png"
        onTap={debounce(navBack, 500)}
        description={'商品已下架，去看看别的商家🤗'} />)
    }
  };

  const createDetail =(params) => {
    if(pageStatus === pageStatus.ERROR)
    {
      return(<Empty onTap={debounce(()=>{setSearchFlag(true)},300)} src={networkIcon} description={'网络错误，点击刷新🤗'}/>);
    }
    else if(hotelStatus === 1)
    {
      return(createRoomCards());
    }
    else if(hotelStatus === 0)
    {
      return(<Empty
        src="https://img.yzcdn.cn/vant/custom-empty-image.png"
        onTap={debounce(navBack, 500)}
        description={'商品已下架，去看看别的商家🤗'} />);
    }
    else{
      return(<></>);
    }
  }

  const createPolicyDetail = (lines) => {
    if (!lines || lines.length === 0) return <></>;
    return lines.map((item) => (
      <View key={item} className="policy-detail">
        {/* <Image className="pic2" src={correctIcon}  mode ='heightFix'/> */}
        <Image className="pic2" src={dotIcon} mode="scaleToFill" />
        <Text className="text">{item}</Text>
      </View>
    ));
  };

  const createRoomDetail = (rooms) => {
    if (!rooms || rooms.length == 0 || roomId == "") return <></>;
    let room = rooms.find((item) => {
      return item.room_id == roomId;
    });
    if (!room) return <></>;
    if (!room.room_info_list || room.room_info_list.length == 0) return <></>;
    return room.room_info_list.map((item) => {
      let str;
      if (item[0] === "|") {
        str = item.slice(1);
      } else {
        str = item;
      }
      // let new_str = str.replace('\\|', '，');
      return (
        <View key={item} className="policy-detail">
          {/* <Image className="pic2" src={correctIcon}  mode ='heightFix'/> */}
          <Image className="pic2" src={dotIcon} mode="scaleToFill" />
          <Text className="text">{str}</Text>
        </View>
      );
    });
  };

  const createCancellationDetail = () => {
    if(!cancellation)return(<></>);
    return (<View className="cancellation_table">
        <View className="th">取消时间</View>
        <View className="th">手续费</View>
    {
      cancellation.map((item) => {
        const {from_date,real_amount} = item;
        // let new_str = str.replace('\\|', '，');
        return (
          <>
            {/* <View key={real_amount} className="td_content"> */}
              <View className="td">{from_date}{' 之后'}</View>
              <View className="td">￥{real_amount.toFixed(2)}</View>
            {/* </View> */}
            {/* <Image className="pic2" src={correctIcon}  mode ='heightFix'/> */}
            {/* <Image className="pic2" src={dotIcon} mode="scaleToFill" /> */}
            {/* <Text className="text">{from_date}{' '}之后：扣除{' '}￥{real_amount.toFixed(2)}</Text> */}
          </>
        );
      })
    }
    </View>);
  };

  return (
    <Fragment>
      <View className="detail-page" >
        <View
          className="detail-page-header"
          style={{
            height: displayHalf?Taro.navBarInfo.navBarHeight_Half:Taro.navBarInfo.navBarHeight,
            display:hideNavbar?'none':'block'
          }}
        >
          <View
            className="detail-page-header-inner"
            style={{
              paddingTop: displayHalf?null:Taro.navBarInfo.safeTop,
              paddingRight: displayHalf?null:Taro.navBarInfo.menuRight,
              paddingLeft: displayHalf?null:Taro.navBarInfo.menuRight,
              paddingBottom: displayHalf?null:Taro.navBarInfo.safeBottom,
            }}
          >
            <View
              className='back-btn-area'
              style={{ width:displayHalf?Taro.navBarInfo.menuWith_Half:Taro.navBarInfo.menuWith, }} onTap={debounce(navBack, 500)}>
              <View className="btn-area">
              <View className='btn-wraper' style={{ opacity: 1 - opacity, visibility: pageStatus === REQUEST_STATUS.LOADING ? 'hidden' : 'visible' }}></View>
              <Image className="btn-icon" style={{ width: '40rpx', height: '40rpx', filter: `invert(${1 - opacity})` }} src={canNavBack?arrowLeft:homeBackIcon} mode="scaleToFill" />
              </View>
            </View>

            <View className='title-area' style={{ opacity: pageStatus === REQUEST_STATUS.LOADING ? 1 - opacity : opacity }}><Text>酒店详情</Text></View>
            <View className='menu-area' style={{
              width:displayHalf?Taro.navBarInfo.menuWith_Half:Taro.navBarInfo.menuWith,
            }}></View>
          </View>
          <View className="detail-page-header-waper" style={{ opacity }}></View>
        </View>
        {/* {pageStatus === REQUEST_STATUS.INIT || pageStatus === REQUEST_STATUS.LOADING ? (<LoadingPage />) : <></>} */}
        <ScrollView
          className="detail-page-scroll-area"
          scrollY={!roomOpen}
          onTouchStart={debounce(()=>{controlFloatBtn(false)})}
          onTouchEnd={debounce(()=>{controlFloatBtn(true)})}
          onScroll={throttle((event)=>{changeNavBarOpacity(event);controlFloatBtn(false);}, 50)}
          enhanced={true} 
          bounces={false}
        >
          <View className="detail-top-pic-area">
            <View className="detail-top-pic-wrap">
              {
                pageStatus === REQUEST_STATUS.OK ? <>
                  <Swiper
                    current={currentPicId}
                    style={{ height: "100%", width: "100%" }}
                    autoplay
                    interval={5000}
                    circular
                    onChange={(event) => {
                      setCurrentPicId(event.detail.current * 1);
                    }}
                  >
                    {mainPic.length > 0 ? (
                      mainPic.map((item) => (
                        <SwiperItem
                          className="image-wrap"
                          key={item}
                          onTap={previewImage}
                        >
                          {/* <View className="image-overlay"></View> */}
                          <Image src={item}></Image>
                        </SwiperItem>
                      ))
                    ) : (
                      <SwiperItem>
                        <View className="image-wrap">loading</View>
                      </SwiperItem>
                    )}
                  </Swiper>
                </> : <Skeleton style={{ width: '100%', height: '100%' }} animation='wave' />
              }
              <View className="image-total">
                <Text>
                  {pageStatus === REQUEST_STATUS.OK ? `${currentPicId + 1}/${mainPic.length}` : `Loading`}
                </Text>
              </View>
            </View>
          </View>
          <View className="detail-bottom-hotelinfo-area">
            <View className="detail-bottom-hotelinfo-title-area">
              <View className="title">
                {
                  pageStatus === REQUEST_STATUS.OK ? <>
                    <View className="text">{hotelDetail.hotel_name}</View>
                  </> : <Skeleton style={{ width: '95%', height: 'calc(1.6rem)' }} animation='wave' />
                }
              </View>
              {
                pageStatus === REQUEST_STATUS.OK ? <>
                  {tags.length > 0 ? (
                    <View className="tags-area">
                      {tags.map((item) => (
                        <View className="tag-wrap" key={item}>
                          <Tag
                            // shape="rounded"
                            style={{
                              backgroundColor: "#fff7ec",
                              color: "#d93649",
                            }}
                          >
                            {item}
                          </Tag>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View className="tags-area">
                      {['前台热情','环境优雅'].map((item) => (
                        <View className="tag-wrap" key={item}>
                          <Tag
                            // shape="rounded"
                            style={{
                              backgroundColor: "#fff7ec",
                              color: "#d93649",
                            }}
                          >
                            {item}
                          </Tag>
                        </View>
                      ))}
                    </View>
                  )}
                </> : <Skeleton style={{ width: '80%', height: 'calc(1rem)', marginTop: '20rpx' }} animation='wave' />
              }
              <View className="hotel-features">
                <View className="opentime">
                  {
                    pageStatus === REQUEST_STATUS.OK ? <>
                      <Image className="pic" src={homeIcon} mode="scaleToFill"></Image>
                      <Text className="text">开业时间{' · '}{hotelDetail.open_time||hotelDetail.fix_time||'暂无该信息'}</Text>
                    </> : <Skeleton style={{ width: '450rpx', height: 'calc(1rem)' }} animation='wave' />
                  }
                </View>
                <View
                  className="hotel-features-text"
                  hoverClass="hotel-features-text-hover"
                  hoverStayTime={200}
                  onTap={() => {
                    setPolicyOpen(true);
                  }}
                >
                  <Text>酒店详情</Text>
                  <Text>{">"}</Text>
                </View>
              </View>
                {
                  pageStatus === REQUEST_STATUS.OK ? <>
                  <MapCard onTap={debounce(onLocationTap,500)} city={hotelDetail.city_name} address={hotelDetail.address}/>
                  </> : <Skeleton style={{ width: '100%', height: '120rpx',borderRadius:'15rpx' }} animation='wave' />
                }         
            </View>
            <View
              id='guestInfo'
              className="detail-guest-info-wrap"
              onTap={debounce(goToDatePicker, 300)}
              style={{ top: hideNavbar?0:(displayHalf?Taro.navBarInfo.navBarHeight_Half:Taro.navBarInfo.navBarHeight - 1)}}
            >
              <View className="detail-guest-info">
                <View className="checkin">
                  <Image
                    src="../../../assets/images/time.svg"
                    style={{
                      height: "30rpx",
                      width: "30rpx",
                      marginRight: "10rpx",
                    }}
                  />
                  <Text className="small-text">入住</Text>
                  {searchParams.checkIn}
                </View>
                <Days className="days">
                  {getDays([searchParams.inDate, searchParams.outDate])}晚
                </Days>
                <View className="checkin">
                  <Text className="small-text">离店</Text>{" "}
                  {searchParams.checkOut}
                </View>
              </View>
            </View>
            <View className="detail-rooms-area">
              {createDetail()}
            </View>
          </View>
        </ScrollView>
        <View className="home-float-wrap" style={{width:showFloatBtn?'110rpx':'45rpx',height:'90rpx',opacity:showFloatBtn?'1':'0.5'}}>
          <View
          className="home-float"
          hoverStayTime={300}
          onTap={debounce(handleFloatClick,500)}>
          <Image className='pic' src={homeFloatIcon} />
          </View>
        </View>
      </View>
      <Popup
        closeable={true}
        open={roomOpen}
        placement="bottom"
        rounded
        style={{ height: "80%" }}
        onClose={setRoomOpen}
      >
        <View className="policy-container">
          <View className="policy-title">
            <Text>房间介绍</Text>
            <Image className="pic1" src={houseIcon} mode="widthFix" />
          </View>
          {createRoomDetail(rooms)}
        </View>
      </Popup>
      <Popup
        closeable={true}
        open={policyOpen}
        placement="bottom"
        rounded
        style={{ height: "80%" }}
        onClose={setPolicyOpen}
      >
        <View className="policy-container">
          <View className="policy-title">
            <Text>酒店介绍</Text>
            <Image className="pic1" src={hotelIcon} mode="widthFix" />
          </View>
          {createPolicyDetail(hotelDetail.hotel_intro_list)}
          <View className="policy-title">
            <Text>酒店设施</Text>
            <Image
              style={{ marginBottom: "3px" }}
              className="pic1"
              src={bedIcon}
              mode="widthFix"
            />
          </View>
          {createPolicyDetail(hotelDetail.hotel_facility_list)}
          <View className="policy-title">
            <Text>温馨提示</Text>
            <Image className="pic1" src={guideIcon} mode="widthFix" />
          </View>
          {createPolicyDetail(hotelDetail.hotel_notice_list)}
        </View>
      </Popup>
      <Popup
        closeable={true}
        open={cancellationOpen}
        placement="bottom"
        rounded
        style={{ height: "80%" }}
        onClose={setCancellationOpen}
      >
        <View className="policy-container">
          <View className="policy-title" style={{alignItems:'center'}}>
            <Text>取消政策</Text>
            <Image className="pic1" src={timeIcon} mode="widthFix" />
          </View>
          {createCancellationDetail()}
        </View>
      </Popup>
    </Fragment>
  );
}
