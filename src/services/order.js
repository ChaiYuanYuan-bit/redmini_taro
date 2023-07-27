import { post } from "../utils/request";
import Taro from "@tarojs/taro";

const MAX_TIMEOUT = 10000;

export const createOrder = async (data = {}) => {
    const url = '/trade/order/create';
    return new Promise((resolve, reject) => {
        post(url, data,MAX_TIMEOUT).then((res) => {
            console.log(res)
            const { data } = res;
            if (data.code === 0) {
                let order = data.data;
                resolve(order);
            }
            else {
                // console.log(data.message)
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}


export const payOrder = (taro=Taro,data = {}) => {
    return new Promise((resolve, reject) => {
        const { payToken, yeepay_token, orderId, payMethod } = data;
        if (!payToken || !yeepay_token || !orderId || !payMethod)
            reject(`订单参数错误:${JSON.stringify(data)}`);
        let zfbUrl = `alipays://platformapi/startapp?saId=10000007&clientVersion=3.7.0.0718&qrcode=${yeepay_token}?_s=web-other`
        let orderInfo = {
            orderId,
            payToken,
            payMethod,
            zfbUrl:yeepay_token
        }
        Taro.requestOrderPayment(
            {
                orderInfo,
                success: (res) => {
                    resolve(res);
                },
                fail: (res) => {
                    reject(res);
                }
            }
        )
    })
}

export const refundOrder = async (data = {}) => {
    const url = '/trade/refund/create';
    return new Promise((resolve, reject) => {
        post(url, data,MAX_TIMEOUT).then((res) => {
            console.log(res)
            const { data } = res;
            if (data.code === 0) {
                let order = data.data;
                resolve(order);
            }
            else {
                // console.log(data.message)
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}

export const getOrderList = async (data = {}) => {
    const url = '/trade/order/list';
    return new Promise((resolve, reject) => {
        post(url, data).then((res) => {
            const { data } = res;
            if (data.code === 0) {
                let orders = data.data;
                resolve(orders);
            }
            else {
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}

export const getOrderDetail = async (data = {}) => {
    const url = '/trade/order/detail';
    return new Promise((resolve, reject) => {
        post(url, data).then((res) => {
            const { data } = res;
            if (data.code === 0) {
                let detail = data.data;
                resolve(detail);
            }
            else {
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}

export const cancleOrder = async(data ={})=>{
    const url = '/trade/order/cancel';
    return new Promise((resolve, reject) => {
        post(url, data).then((res) => {
            const { data } = res;
            if (data.code === 0) {
                let detail = data.data;
                resolve(detail);
            }
            else {
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}