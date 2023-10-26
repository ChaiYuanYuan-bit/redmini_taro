import Taro from "@tarojs/taro"

const MAX_CONTACTS_SIZE = 5;

const addLocalContacts = (name, phone, autoFill) => {
    //检查是否存在联系人记录
    if (!Taro.getStorageSync('contacts_memo')) {
        //创建
        initLocalContacts();
    }
    //加载本地存储contacts_memo
    let contacts_memo = Taro.getStorageSync('contacts_memo');
    if (contacts_memo.length > MAX_CONTACTS_SIZE) {
        //超出删除最长时间未使用的
    }
    else {
        //若已存则更新
        let current_memo = checkLocalContacts(name, phone);
        if (current_memo !== undefined) {
            updateLocalContacts(name, phone, autoFill)
        }
        //不存在则添加
        else {
            //添加联系人
            let memo = { name, phone, autoFill: 0 }
            if (autoFill === true) {
                memo.autoFill = 1;
                contacts_memo.map(item => item.autoFill = 0)
            }
            contacts_memo.unshift(memo);
        }

        Taro.setStorageSync('contacts_memo', contacts_memo);
    }

}

const initLocalContacts = () => {
    Taro.setStorageSync('contacts_memo', [])
}

const updateLocalContacts = (name, phone, autoFill) => {
    let contacts_memo = Taro.getStorageSync('contacts_memo');
    let index = contacts_memo.findIndex(item => item.name === name && item.phone === phone);
    if (autoFill === true) {
        current_memo.autoFill = 1;
        contacts_memo.map(item => item.autoFill = 0)
    }
    contacts_memo[index] = {...current_memo,autoFill};
}

const checkLocalContacts = (name, phone) => {
    let contacts_memo = getAllLocalContacts();
    let current_memo = contacts_memo.find(item => item.name === name);
    if (current_memo) {
        if (current_memo.phone === phone) {
            return current_memo
        }
    }
    return undefined
}

const chekAutoFillContact = () => {
    let contacts_memo = getAllLocalContacts();
    let current_memo = contacts_memo.find(item => item.autoFill);
    if (current_memo) {
        return current_memo
    }
    return undefined
}

const deleteLocalContacts = () => {

}

const getAllLocalContacts = () => {
    //检查是否存在联系人记录
    if (!Taro.getStorageSync('contacts_memo')) {
        //创建
        initLocalContacts();
    }
    let contacts_memo = Taro.getStorageSync('contacts_memo');
    return contacts_memo;
}

export const localContact = {
    add: addLocalContacts,
    getAll: getAllLocalContacts,
    has: checkLocalContacts,
    hasAutoFill:chekAutoFillContact,
    delete: deleteLocalContacts
}
