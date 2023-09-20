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
  scrollIntoView = undefined,
  ...props}) {
  const [startP,setStartP] = useState(null);
  const [onTop,setOnTop] = useState(false);
  const [pullDonwnHeight,setPullDonwnHeight] = useState(0);
  const [isPullDonwn,setIsPullDown] = useState(false);
  const [refreshStatus,setRefreshStatus] = useState(REFRESH_STATUS.OK);
  const [query,setQuery] = useState(Taro.createSelectorQuery());
  const [animationDelay,setAnimationDelay] = useState('0s');
  const scroll_ref = useRef(null);
  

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
  

  const handleTounchStart = (event) => {
    // console.log('touch start')
    if(refreshStatus === REFRESH_STATUS.LOADING) return;
    let scrollTop = -1;
    query.select('#scroll_view').scrollOffset()
    query.exec((res)=>{
      scrollTop = res[0].scrollTop;
      if(scrollTop === 0)
      {
        setOnTop(true);
      }
    })
    return false;
  }

  const handleTounchMove = (event) => {
    if(refreshStatus === REFRESH_STATUS.LOADING) return;
    let current_pos_Y = event.touches[0].clientY;
    let pull_threshold = 30;
    if(onTop && startP === null)
    {
      setStartP(current_pos_Y);
      return;
    }
    if(onTop && startP)
    {
      let prev_pos_Y = startP;
      if(current_pos_Y>prev_pos_Y)
      {
        let height = current_pos_Y-prev_pos_Y ;
        if(height > pull_threshold)
        {
          if(height > REFRESH_HEIGHT && pullDonwnHeight < REFRESH_HEIGHT)
          {
            setPullDonwnHeight(REFRESH_HEIGHT);
            setAnimationDelay('-1s');
          }
          else if(height <= REFRESH_HEIGHT){
            setPullDonwnHeight(height);
            setAnimationDelay((-1*Math.floor(height/REFRESH_HEIGHT*100)/100).toString()+'s');
          }
        }
      }
    }
    return false;
  }

  const handleTouchEnd = () => {
    // console.log('touch end')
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
    return false;
  }

  const resetPullDown = ()=>{
    setIsPullDown(false);
    setPullDonwnHeight(0);
    setOnTop(false);
    setStartP(null);
    setRefreshStatus(REFRESH_STATUS.INIT);
    setAnimationDelay('0s');
  }

  const handleScrollToLower = ()=>{
    if(hasMore)
    {
      setCurrentPage(currentPage+1);
    }
  }
  

  
  return (
    <ScrollView
    id='scroll_view'
    ref={scroll_ref}
    className={`xhs-layout-scroll_view 
    ${className}`}
    style={{...style}}
    enhanced={true}
    bounces={false} //关闭ios边界弹性控制
    onScroll={onScroll||undefined}
    upperThreshold={20}
    lowerThreshold={300}
    onScrollToUpper={enablePullDownRefresh?()=>{if(!onTop){setOnTop(true);}}:undefined}
    onTouchMove={enablePullDownRefresh?handleTounchMove:undefined}
    onTouchEnd={enablePullDownRefresh?handleTouchEnd:undefined}
    onTouchStart={enablePullDownRefresh?handleTounchStart:undefined}
    onScrollToLower={hasMore!==undefined?throttle(handleScrollToLower,1000):undefined}
    scrollX={scrollX}
    scrollY={scrollY}
    scrollIntoView={scrollIntoView}
    {...props}>
      {enablePullDownRefresh?
        <View 
        className={`refresh-icon-area ${refreshStatus === REFRESH_STATUS.LOADING?'refresh-icon-rotate refresh-icon-infinite':'refresh-icon-rotate'}`}
        style={{animationDelay:animationDelay}}
        >
        <Image
        className={`refresh-icon`}
        
        src={refreshIcon} 
        mode='scaleToFill'/>
        </View>
      :<></>}
      <View className={`xhs-layout-scroll_view-inner ${className} ${pullDonwnHeight>0?'hide':'show'}`} style={{...innerStyle}}>
     {children}
      </View>
    </ScrollView>
  )
}

export default Content;
