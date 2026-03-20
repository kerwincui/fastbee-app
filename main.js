import Vue from 'vue';
import uView from '@/uni_modules/uview-ui';
import VueI18n from 'vue-i18n';

import App from './App';
import store from '@/store';
import mqttTool from '@/common/mqttTool.js';
import bus from '@/common/bus.js';
import messages from '@/locale';
import httpInterceptor from '@/apis/http.interceptor.js'; // http拦截器
import httpApi from '@/apis/http.api.js'; // http接口API集中管理引入部分
import tools from '@/common/tools.js';
import '@/common/extend.js'; // 引入扩展方法
import * as filters from '@/common/filters.js';

Vue.prototype.$mqttTool = mqttTool;
Vue.prototype.$bus = bus;

// 注入全局过滤器
Object.keys(filters).forEach((key) => {
	Vue.filter(key, filters[key]);
});

// 全局引入vuex
let vuexStore = require('@/store/$u.mixin.js');
Vue.mixin(vuexStore);

Vue.config.productionTip = false;
App.mpType = 'app';

Vue.use(uView); // 引入uview
Vue.use(VueI18n);

const i18n = new VueI18n({
	locale: wx.getStorageSync('language') || 'zh-CN',
	messages, // 设置语言环境信息
	silentFallbackWarn: true,
});
Vue.prototype.$tt = Vue.prototype.$t; //设置别名，因为$t已经在项目中有使用
const app = new Vue({
	store,
	i18n,
	...App,
});

Vue.use(httpInterceptor, app); // 将此部分放在new Vue()和app.$mount()之间，才能App.vue中正常使用
Vue.use(httpApi, app);
Vue.use(tools, app);

app.$mount();
