import React, { useState,useRef, useEffect } from 'react'
import Taro from '@tarojs/taro'
import {ScrollView,View,Image} from '@tarojs/components'
import {debounce,throttle} from '../../../utils/util'
import refreshIcon from '../../../assets/images/loading-red.svg'
import './Content.scss'

const REFRESH_STATUS = {
  LOADING:'loading',
  OK:'ok'
}

const REFRESH_HEIGHT = 100;
const LAPS = 1.5;
const ROTATE_STEP = 30;
const HEIGHT_STEP = REFRESH_HEIGHT / (LAPS*(360/ROTATE_STEP));

 function Content({
  className='',
  children,style={},
  innerStyle={},
  scrollX=false,
  scrollY=true,
  onScroll=undefined,
  enablePullDownRefresh=false,
  onRefresh=undefined,
  status=undefined,
  setStatus=undefined,
  hasMore=undefined,
  currentPage = undefined,
  setCurrentPage = undefined,
  ...props}) {
  const [startP,setStartP] = useState(null);
  const [onTop,setOnTop] = useState(false);
  const [opacity,setOpacity] = useState(0.5);
  const [pullDonwnHeight,setPullDonwnHeight] = useState(0);
  const prevHeight = useRef(pullDonwnHeight);
  const [pullDownDeg,setPullDownDeg] = useState(0);
  const [isPullDonwn,setIsPullDown] = useState(false);
  const [refreshStatus,setRefreshStatus] = useState(REFRESH_STATUS.OK);
  const [query,setQuery] = useState(Taro.createSelectorQuery())
  const [requestFrame,setRequestFrame] = useState(null);
  // const [dragState];
  useEffect(()=>{
    if(isPullDonwn)
    {
      setRefreshStatus(REFRESH_STATUS.LOADING);
      onRefresh();
      if(onRefresh&&status&&setStatus)
      {
          setTimeout(()=>{
            onRefresh(status,setStatus,resetPullDown);
          },500)
      }
    }
  },[isPullDonwn])

  useEffect(()=>{
    // if(onTop)
    // {
    //   if(prevHeight.current!==pullDonwnHeight)
    //   {
    //     console.log('start frame',prevHeight.current,pullDonwnHeight)
    //     if(!requestFrame)
    //     {
    //       setRequestFrame(requestAnimationFrame(Test))
    //     }
    //   }
    // }
    // else{
    //   prevHeight.current = 0;
    //   if(requestFrame)
    //   {
    //     cancelAnimationFrame(requestFrame);
    //     setRequestFrame(null);
    //   }
    // }
  },[pullDonwnHeight])

  const handleTounchStart = (event) => {
    if(refreshStatus === REFRESH_STATUS.LOADING) return;
    let scrollTop = -1;
    query.select('#scroll_view').scrollOffset()
    query.exec((res)=>{
      scrollTop = res[0].scrollTop;
      if(scrollTop === 0 && !onTop)
      {
        setOnTop(true);
      }
    })
  }

  const handleTounchMove = (event) => {
    // event.stopPropagation();
    if(refreshStatus === REFRESH_STATUS.LOADING) return;
    let current_pos_Y = event.touches[0].clientY;
    let prev_pos_Y = startP;
    let pull_threshold = 30;
    if(onTop && !startP)
    {
      setStartP(current_pos_Y);
      return;
    }
    if(onTop && startP)
    {
      if(current_pos_Y>prev_pos_Y)
      {
        let height = current_pos_Y-prev_pos_Y ;
        if(height > pull_threshold)
        {
          if(height > REFRESH_HEIGHT && pullDonwnHeight < REFRESH_HEIGHT)
          {
            setPullDonwnHeight(REFRESH_HEIGHT);
            // setPullDownDeg(parseInt(REFRESH_HEIGHT/HEIGHT_STEP)*ROTATE_STEP);
            setOpacity(1);
            return;
          }
          else if(height < REFRESH_HEIGHT){
            setPullDonwnHeight(height);
            setOpacity(height/REFRESH_HEIGHT);
            // setPullDownDeg(parseInt(height/HEIGHT_STEP)*ROTATE_STEP);
            return;
          }
        }
      }
    }
  }

  const handleTouchEnd = () => {
    if(refreshStatus === REFRESH_STATUS.LOADING) return;
    if(onTop)
    {
      if(pullDonwnHeight===REFRESH_HEIGHT)
      {
        setIsPullDown(true);
      }
     else{
      resetPullDown();
     }
    }
  }

  const resetPullDown = ()=>{
    console.log('resetPullDown')
    setPullDownDeg(0);
    setOpacity(0.5);
    setIsPullDown(false);
    setPullDonwnHeight(0);
    setOnTop(false);
    setStartP(null);
    setRefreshStatus(REFRESH_STATUS.INIT);
  }

  const handleScrollToLower = ()=>{
    if(hasMore)
    {
      setCurrentPage(currentPage+1);
    }
  }


  const Test = (timestamp) => {
    console.log(prevHeight.current , pullDonwnHeight)
    if(Math.abs(prevHeight.current - pullDonwnHeight)<=10)
    {
      prevHeight.current = pullDonwnHeight;
    }

    if(prevHeight.current<pullDonwnHeight)
    {
      prevHeight.current+=10;
      requestAnimationFrame(Test);
    }
    else if(prevHeight.current>pullDonwnHeight)
    {
      prevHeight.current-=10;
      requestAnimationFrame(Test);
    }
    else{
      cancelAnimationFrame(requestFrame);
      setRequestFrame(null);
      console.log('finish frame',prevHeight.current,pullDonwnHeight)
    }
  }
  

  
  return (
    <ScrollView
    id='scroll_view'
    className={`xhs-layout-scroll_view 
    ${className}`}
    style={{...style}}
    onScroll={onScroll||undefined}
    upperThreshold={0}
    scrollWithAnimation
    onScrollToUpper={enablePullDownRefresh?()=>{if(!onTop)setOnTop(true);}:undefined}
    onTouchMove={enablePullDownRefresh?handleTounchMove:undefined}
    onTouchEnd={enablePullDownRefresh?handleTouchEnd:undefined}
    onTouchStart={enablePullDownRefresh?handleTounchStart:undefined}
    onScrollToLower={hasMore!==undefined?handleScrollToLower:undefined}
    scrollX={scrollX}
    scrollY={scrollY && !pullDonwnHeight}
    {...props}>
      {enablePullDownRefresh?
      <View className='xhs-layout-scroll_view-refresh' style={{
        height:pullDonwnHeight,
        overflow:pullDonwnHeight>0?'visible':'hidden',
        opacity:opacity
      }}>
        <View 
        className={`refresh-icon-area `}
        style={{
          // transform:`rotate(${pullDownDeg}deg)`
        }}
        >
          {
            pullDonwnHeight>0?
            <Image
            className={`refresh-icon ${refreshStatus === REFRESH_STATUS.LOADING?'refresh-icon-rotate':''}`} 
            src={refreshIcon} 
            mode='scaleToFill'/>:<></>
          }
          
        </View>
      </View>:<></>}
      <View className={`xhs-layout-scroll_view-inner ${className}`} style={{...innerStyle}}>
     {children}
      </View>
    </ScrollView>
  )
}

export default Content;
