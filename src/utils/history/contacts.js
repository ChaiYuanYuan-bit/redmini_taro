import Taro from "@tarojs/taro"


class LocalContacts {
    constructor() {
        this.MAX_CONTACTS_SIZE = 5;
    }

    init = () => {
        Taro.setStorageSync('contacts_memo', [])
    }

    add = (name, phone) => {
        //检查是否存在联系人记录
        if (!Taro.getStorageSync('contacts_memo')) {
            //创建
            this.init();
        }
        //加载本地存储contacts_memo
        let contacts_memo = Taro.getStorageSync('contacts_memo');
        //若已存则更新
        let current_memo = this.has(name, phone);
        if (current_memo !== undefined) {
            this.update(name, phone)
        }
        //不存在则添加
        else {
            if (contacts_memo.length === this.MAX_CONTACTS_SIZE) {
                //超出删除最长时间未使用的
                contacts_memo.pop();
            }
            //添加联系人
            let memo = { name, phone, autoFill: 1 }
            contacts_memo.map(item => item.autoFill = 0)
            contacts_memo.unshift(memo);
            Taro.setStorageSync('contacts_memo', contacts_memo);
        }

    }

    update = (name, phone) => {
        let contacts_memo = Taro.getStorageSync('contacts_memo');
        let index = contacts_memo.findIndex(item => item.name === name && item.phone === phone);
        let current_contact = contacts_memo.splice(index, 1)[0];
        current_contact.autoFill = 1;
        contacts_memo.map(item => item.autoFill = 0)
        contacts_memo.unshift(current_contact);
        Taro.setStorageSync('contacts_memo', contacts_memo);
    }

    has = (name, phone) => {
        let contacts_memo = this.getAll();
        let current_memo = contacts_memo.find(item => item.name === name);
        if (current_memo) {
            if (current_memo.phone === phone) {
                return current_memo
            }
        }
        return undefined
    }

    hasAutoFill = () => {
        let contacts_memo = this.getAll();
        let current_memo = contacts_memo.find(item => item.autoFill);
        if (current_memo) {
            return current_memo
        }
        return undefined;
    }


    getAll = () => {
        //检查是否存在联系人记录
        if (!Taro.getStorageSync('contacts_memo')) {
            //创建
            this.init();
        }
        let contacts_memo = Taro.getStorageSync('contacts_memo');
        return contacts_memo;
    }
}

const localContact = new LocalContacts();

export default localContact;