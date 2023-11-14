import Taro from "@tarojs/taro"


class LocalSearch {
    constructor() {
        this.MAX_CONTACTS_SIZE = 10;
    }

    init = () => {
        Taro.setStorageSync('search_memo', [])
    }

    add = (searchText) => {
        //检查是否存在联系人记录
        if (!Taro.getStorageSync('search_memo')) {
            //创建
            this.init();
        }
        //加载本地存储search_memo
        let search_memo = Taro.getStorageSync('search_memo');
        //若已存则更新
        let current_memo = this.has(searchText);
        if (current_memo !== undefined) {
            this.update(searchText)
        }
        //不存在则添加
        else {
            if (search_memo.length === this.MAX_CONTACTS_SIZE) {
                //超出删除最长时间未使用的
                search_memo.pop();
            }
            //添加联系人
            let memo = searchText;
            search_memo.unshift(memo);
            Taro.setStorageSync('search_memo', search_memo);
        }

    }

    update = (searchText) => {
        let search_memo = Taro.getStorageSync('search_memo');
        let index = search_memo.findIndex(item => item === searchText);
        let current_search = search_memo.splice(index, 1)[0];
        search_memo.unshift(current_search);
        Taro.setStorageSync('search_memo', search_memo);
    }

    has = (searchText) => {
        let search_memo = this.getAll();
        let current_memo = search_memo.find(item => item === searchText);
        if (current_memo) {
            return current_memo
        }
        return undefined
    }

    getAll = () => {
        //检查是否存在联系人记录
        if (!Taro.getStorageSync('search_memo')) {
            //创建
            this.init();
        }
        let search_memo = Taro.getStorageSync('search_memo');
        return search_memo;
    }

    remove = (searchText)=>{
        let search_memo = Taro.getStorageSync('search_memo');
        let index = search_memo.findIndex(item => item === searchText);
        if(index!==-1)
        {
            search_memo.splice(index, 1);
            Taro.setStorageSync('search_memo', search_memo);
        }
    }

    clear = ()=>{
        Taro.removeStorageSync('search_memo');
    }
}

const localSearch = new LocalSearch();

export default localSearch;