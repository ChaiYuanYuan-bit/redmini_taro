export default class Alert {

    static alertNetError () {
        this.alertText('网络异常！')
    }
    static alertBookingFail () {
        this.alertText('预订失败！')
    }
    static alertBookingFailandRefund() {
        this.alertText('预订失败，即将退款！')
    }
    static alertPriceUpdated() {
        this.alertText('房价已更新！', 'none')
    }
    static alertNoRoom() {
        this.alertText('客房已售罄！', 'none')
    }
    static alertPayFail() {
        this.alertText('支付失败！')
    }
    static showLoad() {
        Taro.showLoading({ title: '加载中...', mask :true })
    }
    static showLoading() {
        Taro.showLoading({ title: '加载中...', mask :true })
    }
    static showPayLoading() {
        Taro.showLoading({ title: '支付中...', mask :true })
    }
    static showLoadText(text) {
        Taro.showLoading({ title: text, mask :true })
    }
    static hideLoad() {
        Taro.hideLoading()
    }
    static hideLoading() {
        Taro.hideLoading()
    }
    static alertText(text, type='loading', duration=2000) {
        Taro.showToast({
            title: text,
            icon: type,
            duration,
            mask :true
        })
    }

    static alertActivityOffline() {
        this.alertText('活动已下线！')
    }
    static alertActivityNotStart() {
        this.alertText('活动未开始！')
    }
    static alertActivityEnd() {
        this.alertText('活动已结束！')
    }

}
