import React, { useState, useEffect, useRef } from "react";
import Taro, { useDidShow, useLoad } from "@tarojs/taro";
import { View, ScrollView, Text, Input, Textarea, Image, Checkbox, CheckboxGroup } from "@tarojs/components";
import { Stepper, Popup, Backdrop } from "@taroify/core";
import { DEFAULT_PARAMS, DEFAULT_FORM, PLAN_STATUS, CREATE_ORDER_STATUS, PAY_ORDER_STATUS } from "../../constants";
import { handleParams, getWeek, debounce2, getDays, dateFomatter_line, getTotalPrice, debounce, queryString } from "../../utils/util";
import  localContact  from "../../utils/history/contacts";
import { checkMobile, checkName } from "../../utils/validate";
import { getRatePlan } from "../../services/hotel";
import { createOrder, payOrder } from "../../services/order";
import Card from "../../components/Card/Card";
import Divider from "../../components/Divider/Divider";
import PolicyCard from "../../components/PolicyCard/PolicyCard";
import OrderPolicyCard from "../../components/OrderPolicyCard/OrderPolicyCard";
import Loading from '../../components/ICON/Loading/Loading'
import LoadingPage from '../../components/LoadingPage/LoadingPage'
import Container from "../../components/Layout/Container/Container";
import Navbar from "../../components/Layout/Navbar/Navbar";
import Content from "../../components/Layout/Content/Content";
import arrowDown from '../../assets/images/arrow-down.svg'
import personIcon from '../../assets/images/mine.svg'
import roombed from '../../assets/images/roombed.svg'
import cancelIcon from '../../assets/images/cancel.svg'
import "./index.scss";

export default function index() {
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotelId, setHotelId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [ratePlanId, setRatePlanId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [roomInfo, setRoomInfo] = useState({});
  const [detailOpen, setDetailOpen] = useState(false);
  const [totalPrice, setTotalPrice] = useState({ price: 0, totalPrice: 0 });
  const [form, setForm] = useState(DEFAULT_FORM);
  const [roomChange, setRoomChange] = useState(false);
  // const [timeCount,setTimeCount] = useState(0);
  const [ratePlanStatus, setRatePlanStatus] = useState(PLAN_STATUS.INIT);
  const [refreshPlanStatus, setRefreshPlanStatus] = useState(PLAN_STATUS.INIT);
  const [checkRatePlanStatus, setCheckRatePlanStatus] = useState(PLAN_STATUS.INIT);
  const [orderStatus, setOrderStatus] = useState(CREATE_ORDER_STATUS.INIT);
  const [payStatus, setPayStatus] = useState(PAY_ORDER_STATUS.INIT);
  const [formStatus, setFormStatus] = useState({
    name: true,
    phone: true
  });
  const [showContacts, setShowContacts] = useState(false);
  // const [autoFill, setAutoFill] = useState(false);
  // const [saveCustomInfo, setSaveCustomInfo] = useState(false);
  // const timer = useRef(null);

  useLoad(() => {
    let params = Taro.getCurrentInstance().router.params;
    setSearchParams(handleParams(params, searchParams));
    // console.log(params)
    setHotelId(params.hotel_id);
    setRoomId(params.room_id);
    setRatePlanId(params.rate_plan_id);
    const current_contact = localContact.hasAutoFill();
    if (current_contact) {
      // setAutoFill(true);
      setForm({ ...form, name: current_contact.name, phone: current_contact.phone });
    }
  });

  useDidShow(() => {
    if (payStatus === PAY_ORDER_STATUS.OK) {
      goToOrder();
    }
  })

  useEffect(() => {
    if (hotelId && roomId && ratePlanId) {
      loadRatePlan(ratePlanStatus, setRatePlanStatus);
    }

  }, [hotelId, roomId, ratePlanId])

  useEffect(() => {
    if (roomChange) {
      loadRatePlan(refreshPlanStatus, setRefreshPlanStatus)
      setRoomChange(false)
    }
  }, [roomChange])

  const loadRatePlan = async (status, setStatus) => {
    if (status === PLAN_STATUS.LOADING) return;
    setStatus(PLAN_STATUS.LOADING);
    try {
      //设置表单
      let data = {
        hotel_id: hotelId,
        rateplan_id: ratePlanId,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate),
        room_cnt: form.num
      }
      let rate_plan = await getRatePlan(data);
      console.log(rate_plan)
      let total_price = getTotalPrice(rate_plan.rate_plan_price_list, form.num);
      let params = Taro.getCurrentInstance().router.params;
      setTotalPrice(total_price);
      setRoomInfo({ ...rate_plan });
      //更新表单
      setForm({
        ...form,
        rate_key: rate_plan.rate_key,
        app_id: Taro.getStorageSync('appId'),
        open_id: Taro.getStorageSync('openId'),
        hotel_id: hotelId,
        hotel_name: params.hotel_name,
        room_id: roomId,
        room_name: rate_plan.room_name,
        rateplan_id: ratePlanId,
        rateplan_name: rate_plan.rate_plan_name,
        image: rate_plan.room_main_img,
        cost_price: total_price.price,
        order_price: total_price.real_price,
        price_list: rate_plan.rate_plan_price_list,
        checkin: dateFomatter_line(searchParams.inDate),
        checkout: dateFomatter_line(searchParams.outDate)
      });
      //设置状态
      setStatus(PLAN_STATUS.OK);
    } catch (error) {
      console.log(error);
      setStatus(PLAN_STATUS.ERROR);
      if (error.code && error.code !== 60010) {
        Taro.showToast({
          title: '网络错误',
          icon: 'error',
          duration: 2000
        })
        setTimeout(() => {
          Taro.navigateBack({
            delta: 1
          })
        }, 2000)
      }
    }
  }

  /*
  useEffect(()=>{
    console.log(timeCount)
      // 1、如果当前房型计划还没请求成功，不开启定时器
      // 2、如果当前正在提交订单，关闭定时器
      // 3、如果到达十分钟，则返回上一页
    //检查当前请求房型计划的状态
    if(ratePlanStatus!==PLAN_STATUS.OK)
    {
      return;
    }
    //检查当前下订单状态
    if(orderStatus === CREATE_ORDER_STATUS.LOADING || orderStatus===CREATE_ORDER_STATUS.OK)
    {
      if(timer.current)clearTimeout(timer.current);
      timer.current = null;
      console.log('关闭定时器');
      return;
    }
    //十分钟自动返回
    if(timeCount<60)
    {
      //每分钟刷新一次时间
      timer.current = setTimeout(()=>{
        setTimeCount(timeCount+1);
      },1000);
    }
    else{
      //时间到还没提交，就返回
      Taro.showModal({
        title:'当前页面已过期，请返回上一页',
        showCancel:false,
        success:()=>{
          navBack();
        },
        fail:()=>{
          navBack();
        }
      })
    }
  },[ratePlanStatus,timeCount])
  */

  useEffect(() => {
    if (checkRatePlanStatus === PLAN_STATUS.OK) {
      createAndPayOrder();
    }
  }, [checkRatePlanStatus])

  /*
  useEffect(()=>{
    console.log('saveCustomInfo',saveCustomInfo,'autoFill',autoFill)
  },[saveCustomInfo,autoFill])
  */

  const onSubmit = async () => {
    try {
      //校验表单
      await checkForm();
      //保存联系人信息
      try {
        localContact.add(form.name, form.phone)
      } catch (error) {
        console.log(error)
      }

      //查询最新房价
      await loadRatePlan(checkRatePlanStatus, setCheckRatePlanStatus);
      /*
      try {
          if (orderStatus === CREATE_ORDER_STATUS.LOADING || orderStatus === CREATE_ORDER_STATUS.OK) return;
          setOrderStatus(CREATE_ORDER_STATUS.LOADING);
          console.log(form)
          const order_res = await createOrder(form);
          //创建订单成功
          setOrderStatus(CREATE_ORDER_STATUS.OK);
          setOrderId(order_res.order_id);
          try {
            if (payStatus === PAY_ORDER_STATUS.LOADING || payStatus === PAY_ORDER_STATUS.OK) return;
            setPayStatus(PAY_ORDER_STATUS.LOADING);
            const { xhs_order_id: orderId, pay_token: payToken, yeepay_token } = order_res;
            const orderInfo = { orderId, payToken, payMethod: 'third', yeepay_token };
            let pay_res = await payOrder(Taro, orderInfo);
            // console.log('sucess', pay_res);
            //支付成功
            setPayStatus(PAY_ORDER_STATUS.OK);
            // goToOrder();
          } catch (error) {
            //支付失败
            setPayStatus(PAY_ORDER_STATUS.ERROR);
            console.log('error', error);
            Taro.showToast({
              title: "支付失败",
              icon: 'none'
            })
            goToOrder(order_res.order_id);
          }
        } catch (error) {
          console.log(error)
          setOrderStatus(CREATE_ORDER_STATUS.ERROR);
          Taro.showToast({
            title: "创建订单失败",
            icon: 'none'
          })
        }*/
    } catch (error) {
      console.log(error)
      Taro.showToast({
        title: error,
        icon: 'none'
      })
    }
  }

  const createAndPayOrder = async () => {
    try {
      //创建订单
      if (orderStatus === CREATE_ORDER_STATUS.LOADING || orderStatus === CREATE_ORDER_STATUS.OK) return;
      setOrderStatus(CREATE_ORDER_STATUS.LOADING);
      console.log(form)
      const order_res = await createOrder(form);
      //创建订单成功
      setOrderStatus(CREATE_ORDER_STATUS.OK);
      setOrderId(order_res.order_id);
      try {
        //支付订单
        if (payStatus === PAY_ORDER_STATUS.LOADING || payStatus === PAY_ORDER_STATUS.OK) return;
        setPayStatus(PAY_ORDER_STATUS.LOADING);
        const { xhs_order_id: orderId, pay_token: payToken, yeepay_token } = order_res;
        const orderInfo = { orderId, payToken, payMethod: 'third', yeepay_token };
        let pay_res = await payOrder(Taro, orderInfo);
        // console.log('sucess', pay_res);
        //支付成功
        setPayStatus(PAY_ORDER_STATUS.OK);
        // goToOrder();
      } catch (error) {
        //支付失败
        setPayStatus(PAY_ORDER_STATUS.ERROR);
        console.log('error', error);
        Taro.showToast({
          title: "支付失败",
          icon: 'none'
        })
        goToOrder(order_res.order_id);
      }
    } catch (error) {
      console.log(error)
      setOrderStatus(CREATE_ORDER_STATUS.ERROR);
      Taro.showToast({
        title: "创建订单失败",
        icon: 'none'
      })
    }
  }

  const goToOrder = async (order_id = null) => {
    let temp_order_id;
    if (order_id)
      temp_order_id = order_id;
    else
      temp_order_id = orderId;
    Taro.setStorage({
      key: 'refresh_orders',
      data: true,
      success: () => {
        Taro.redirectTo({
          url: '/pages/orders/detail/index' + queryString({ order_id: temp_order_id }),
          fail: () => {
            Taro.switchTab('/pages/orders/index')
          }
        })
      }
    })
  }

  const navBack = () => {
    Taro.navigateBack({
      delta: 1
    })
  }

  const checkForm = () => {
    return new Promise((resolve, reject) => {
      if (!formStatus.name)
        reject('请输入正确的住客姓名');
      if (!form.name)
        reject('请填写住客姓名');
      if (!formStatus.phone)
        reject('请输入正确的联系电话');
      if (!form.phone)
        reject('请填写联系电话');
      resolve();
    })
  }

  const submitStatus = () => {
    if (orderStatus === CREATE_ORDER_STATUS.LOADING || refreshPlanStatus === PLAN_STATUS.LOADING || checkRatePlanStatus === PLAN_STATUS.LOADING) {
      return true;
    }
    else {
      return false;
    }
  }

  const submitText = () => {
    if (orderStatus === CREATE_ORDER_STATUS.LOADING) {
      return '正在创建订单';
    }
    if (checkRatePlanStatus === PLAN_STATUS.LOADING) {
      return '查询最新房价'
    }
    if (refreshPlanStatus === PLAN_STATUS.LOADING) {
      return '查询最新房价'
    }
    if (refreshPlanStatus === PLAN_STATUS.ERROR) {
      return '暂无更多房间'
    }
    return '';
  }

  const handleRoomNumChange = (value) => {
    setForm({ ...form, num: value * 1 })
    setRoomChange(true);
  }

  const handleNameFocus = (event) => {
    event.stopPropagation();
    //获取焦点同时展示本地联系人记录
    let contacts = localContact.getAll();
    if (contacts && contacts.length) {
      if (contacts.findIndex(item => item.name.startsWith(form.name)) !== -1) {
        setShowContacts(true);
      }
      else {
        setShowContacts(false);
      }
    }
  }

  const handleNameBlur = () => {
    setShowContacts(false);
  }

  const handleNameInput = (event) => {
    const name = event.detail.value;
    // console.log("name", name)
    setForm({ ...form, name })
    if (name === '') {
      setFormStatus({ ...formStatus, name: true });

      return;
    }
    checkName(name)
      .then((res) => {
        setFormStatus({ ...formStatus, name: true });
      })
      .catch(error => { console.log(error); setFormStatus({ ...formStatus, name: false }) });
  }

  const handlePhoneInput = (event) => {
    const number = event.detail.value;
    // console.log("number", number)
    setForm({ ...form, phone: number });
    if (number === '') {
      setFormStatus({ ...formStatus, phone: true });
      return;
    }
    checkMobile(number)
      .then((res) => {
        setFormStatus({ ...formStatus, phone: true });
      })
      .catch(error => { console.log(error); setFormStatus({ ...formStatus, phone: false }) });
  }

  const handleRemarkInput = (event) => {
    const value = event.detail.value;
    setForm({ ...form, note: value });
  }

  const getContactsStatus = () => {
    let contacts = localContact.getAll();
    if (contacts && contacts.length) {
      if (contacts.findIndex(item => item.name.startsWith(form.name)) !== -1) {
        return true
      }
      else {
        return false
      }
    }
  }


  const createRoomTags = (tagnum) => {
    if (tagnum == undefined) tagnum = roomInfo?.room_tags?.length;
    if (roomInfo?.room_tags?.length > 0) {
      return (
        <View className="room-tag">
          {roomInfo.room_tags.map((item, index) => {
            return (
              <Text key={index}>
                {index == roomInfo.room_tags.length - 1 ? item : item + "\t·\t"}
              </Text>
            );
          })}
        </View>
      );
    } else return <></>;
  }

  /*
  const handelCheckChange = (event) => {
    let values = event.detail.value;
    let len = values.length;
    if (len === 1) {
      if (values[0] === 'autoFill') {
        setSaveCustomInfo(true);
        setAutoFill(true);
      }
      else {
        setSaveCustomInfo(true);
        setAutoFill(false);
      }
    }
    else if (len === 2) {
      setSaveCustomInfo(true);
      setAutoFill(true);
    }
    else {
      setAutoFill(false);
      setSaveCustomInfo(false);
    };
  }*/

  /*
  const createRemember = () => {
    let show = formStatus.name && formStatus.phone && form.name && form.phone;
    if(show)
    {
      let current_memo = localContact.has(form.name,form.phone);
      if(current_memo===undefined)
      {
        return(
          <>
            <View className="card-cell card-justify">
              <Text className="sub-title remember-title">填写设置</Text>
              <CheckboxGroup onChange={handelCheckChange}>
                <Checkbox value="autoFill" checked={autoFill} />
                <Text style={{ marginRight: '15rpx' }} className={autoFill ? 'checked' : 'unchecked'}>下次自动填写</Text>
                <Checkbox disabled={autoFill} value="saveInfo" checked={saveCustomInfo} />
                <Text className={saveCustomInfo ? 'checked' : 'unchecked'}>保存联系人信息</Text>
              </CheckboxGroup>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
          </>
        )
      }
      else {
        return (
          <>
            <View className="card-cell card-justify">
              <Text className="sub-title remember-title">填写设置</Text>
              <CheckboxGroup onChange={handelCheckChange}>
                <Checkbox value="autoFill" checked={autoFill} />
                <Text style={{ marginRight: '15rpx' }} className={autoFill ? 'checked' : 'unchecked'}>下次自动填写</Text>
                <Checkbox disabled={true} value="saveInfo" checked={true} />
                <Text className={'checked'}>保存联系人信息</Text>
              </CheckboxGroup>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
          </>
        )
      } 
    }
    else {
      return (<></>);
    }
  }*/

  const createContactsList = () => {
    //获取焦点同时展示本地联系人记录
    let contacts = localContact.getAll();
    let filter = contacts.filter(item => item.name.startsWith(form.name))
    return (<>
      {
        filter.map((item, index) => (
          <View className="contact-item" key={item.name + item.number}>
            <View className="content" hoverClass="content-hover" onTap={debounce(() => {
              setForm({ ...form, name: item.name, phone: item.phone });
              setFormStatus({ name: true, phone: true });
              // setAutoFill(item.autoFill===1?true:false)
              handleNameBlur();
            }, 300)}>
              <View className="name">{item.name}</View>
              <View className="phone">{item.phone}</View>
            </View>
            {/* <View className="delete" hoverClass="delete-hover"><Image className="pic" src={deleteIcon} mode="scaleToFill"/></View> */}
          </View>))
      }
    </>)
  }

  const createCommit = () => {
    if (ratePlanStatus === PLAN_STATUS.INIT || ratePlanStatus === PLAN_STATUS.LOADING) {
      return (<LoadingPage />);
    }
    else if (ratePlanStatus === PLAN_STATUS.OK) {
      return (<>
        <Card style={{ marginBottom: "20rpx" }}>
          <View className="card-room">
            <Image
              src={roomInfo?.room_main_img || ""}
              className="pic"
              mode="scaleToFill"
            ></Image>
            <View className="room-info">
              <View className="room-name">
                <Text className="text">{roomInfo?.room_name || " "}
                  {"\t·\t"}
                  {roomInfo?.rate_plan_name || " "}</Text>
              </View>
              <View className="room-bedtype">
                <Image src={roombed} mode="heightFix" className="pic" /><Text>{roomInfo?.bed_type || '无床型介绍'}</Text>
              </View>
              {createRoomTags()}
            </View>
            <View className="total-price">
              <View className="text">
                <Text className="currency">￥</Text>
                <Text className="price">{totalPrice.real_price}</Text>
              </View>
            </View>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className="card-cell">
            <Text className="sub-title">入离日期</Text>
            <View className="check">
              <View className="check-inner">
                <Text>
                  {searchParams?.checkIn || ""}{" "}{getWeek(searchParams?.inDate)}
                </Text>
                <Divider><Text className="divider-text">至</Text></Divider>
                <Text>
                  {searchParams?.checkOut || ""}{" "}{getWeek(searchParams?.outDate)}
                </Text>
              </View>
            </View>
            <Text className="days">共{getDays([searchParams?.inDate, searchParams?.outDate]) ?? 0}晚</Text>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className="card-cell">
            <Text className="sub-title">房间数量</Text>
            <Stepper disabled shape="circular" size="18" min={1} onChange={debounce(handleRoomNumChange, 1000)} />
          </View>
        </Card>
        <Card style={{ marginBottom: "20rpx" }}>
          <View className="card-cell">
            <View className="title">
              <Image src={personIcon} className="pic" />
              <Text>联系人信息</Text>
            </View>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className="card-cell card-justify" onTap={(event) => { event.stopPropagation(); }}>
            <Text className="sub-title">住客姓名</Text>
            <View className="input_name" onTouchStart={(event)=>{event.stopPropagation()}}>
              <View className="input-inner">
                <Input
                  className="input"
                  type="text"
                  placeholder="请输入住客姓名"
                  onTap={debounce(handleNameFocus, 350)}
                  onInput={debounce2(handleNameInput, 50)}
                  onBlur={handleNameFocus}
                  value={form.name}
                ></Input>
                <View className="pic_cancel_wrap"  style={{ visibility: form.name ? 'visible' : 'hidden' }} onTap={() => { setForm({...form,name:'',phone:''});setFormStatus({...formStatus,name:true,phone:true}) }} >
                  <Image className="pic_cancel" 
                  src={cancelIcon} 
                  mode="scaleToFill" />
                </View>
                <Text style={{ display: formStatus.name ? 'none' : 'inline' }} className="invalid-text">请输入正确姓名</Text>
              </View>
              <View className="contacts" style={{ height: getContactsStatus() && showContacts ? 'auto' : '0' }} onTouchMove={(event) => { event.stopPropagation() }}>
                <View className="contacts-inner">
                  {createContactsList()}
                </View>
                <View className="contacts-overlay"></View>
              </View>
            </View>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className="card-cell card-justify">
            <Text className="sub-title">联系电话</Text>
            <Input
              className="input"
              type="text"
              placeholder="请输入电话号码"
              onInput={debounce2(handlePhoneInput, 350)}
              value={form.phone}
            ></Input>
            <Text style={{ display: formStatus.phone ? 'none' : 'inline' }} className="invalid-text">请输入正确手机号</Text>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          {/* {createRemember()} */}
          <View className="card-cell" style={{ alignItems: 'flex-start' }}>
            <View className="sub-title">
              <Text>备注</Text>
            </View>
            <Textarea
              className="input"
              style={{
                backgroundColor: "whitesmoke",
                padding: "5rpx 20rpx",
                height: "100rpx",
                borderRadius: "8rpx",
                fontSize: "23rpx",
                letterSpacing: "2rpx",
              }}
              placeholder="请输入备注"
              onInput={debounce2(handleRemarkInput, 500)}
              value={form.note}
              maxlength={50}
            ></Textarea>
          </View>
        </Card>
        <PolicyCard style={{ marginBottom: '20rpx' }} />
        {/* <OrderPolicyCard/> */}
      </>)
    }
    else {
      return (
        <Backdrop open={true} closeable={false} onTap={debounce(navBack, 500)}>
          <View className="popup-submit-content-wrapper">
            <View className="popup-submit-inner">
              该房型已售罄
            </View>
          </View>
        </Backdrop>)
    }
  }
  return (
    <Container onTap={handleNameBlur} onTouchStart = {handleNameBlur}>
      <Navbar><Text>填写订单</Text></Navbar>
      <Content>
        {createCommit()}
      </Content>
      {
        ratePlanStatus === PLAN_STATUS.OK ?
          <View className="commit-footer" style={{ paddingBottom: Taro.safeBottomArea ? Taro.safeBottomArea : '40rpx' }}>
            <View className="left" onTap={() => { setDetailOpen(!detailOpen) }}>
              <Text className="currency">￥</Text>
              <Text className="price">{totalPrice.real_price}</Text>
              <View className="detail">
                <Text className='text'>明细</Text>
                <Image className="icon" src={arrowDown} />
              </View>
            </View>
            <View
              className={"btn"} hoverClass={"btn-hover"}
              hoverStayTime={200}
              onTap={debounce(onSubmit, 500)}>
              {submitStatus() ? (<Loading />) : (<Text>提交订单</Text>)}
            </View>
          </View> : <></>
      }
      <Popup
        placement="bottom"
        open={detailOpen}
        onClose={() => { setDetailOpen(false) }}
        rounded
        style={{ height: '55%' }}>
        <View className="detail-container">
          <View className="detail-container-header">收费明细</View>
          <ScrollView className="detail-container-content" scrollY={true} enhanced={true} bounces={false}>
            {
              roomInfo?.rate_plan_price_list?.map((item, index) => (
                <View key={index}>
                  <View className="line">
                    <Text>房费{item.date}（{form.num}间）</Text>
                    <Text>￥{item.real_price}</Text>
                  </View>
                  <Divider style={{ marginBottom: "30rpx" }} />
                </View>
              )) || <></>
            }
          </ScrollView>
          <View className="detail-container-footer"><Text>合计：￥{totalPrice.real_price}</Text></View>
        </View>
      </Popup>
      <Backdrop open={submitStatus()} closeable={false}>
        <View className="popup-submit-content-wrapper">
          <View className="popup-submit-inner">
            <Loading size="80rpx" />
            <View className="text">{submitText()}</View>
          </View>
        </View>
      </Backdrop>
    </Container>
  )
}
