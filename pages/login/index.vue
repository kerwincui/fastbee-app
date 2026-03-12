<template>
	<view class="login-wrap">
		<view class="top-wrap">
			<u--image src="/static/logo-1.png" width="200" height="60" customStyle="margin:0 auto;"></u--image>
		</view>

		<view class="main-wrap">
			<u--text size="18" type="info" bold margin="20rpx 0" text="账号登录"></u--text>
			<u--form :model="loginForm" :rules="rules" ref="form" labelWidth="31">
				<u-form-item prop="username" borderBottom>
					<u--input
						v-model="loginForm.username"
						clearable
						border="none"
						placeholder="请输入用户名"
						prefixIcon="account-fill"
						prefixIconStyle="font-size: 44rpx; color: #3c9cff; margin-right: 10rpx"
						:clearable="true"
					></u--input>
				</u-form-item>
				<u-form-item prop="password" borderBottom>
					<u--input
						v-model="loginForm.password"
						type="password"
						clearable
						border="none"
						placeholder="请输入密码"
						prefixIcon="lock-fill"
						prefixIconStyle="font-size: 44rpx; color: #3c9cff; margin-right: 10rpx"
						:clearable="true"
					></u--input>
				</u-form-item>
				<u-form-item prop="code" borderBottom>
					<!-- 注意：由于兼容性差异，如果需要使用前后插槽，nvue下需使用u--input，非nvue下需使用u-input -->
					<u-input placeholder="请输入验证码" v-model="loginForm.code" border="none" prefixIcon="integral-fill" prefixIconStyle="font-size: 44rpx; color: #3c9cff; margin-right: 10rpx">
						<template slot="suffix">
							<u--image :src="codeUrl" width="240rpx" height="60rpx" @click="getCode"></u--image>
						</template>
					</u-input>
				</u-form-item>
				<view style="margin-top: 40rpx"><u-button type="primary" text="登录" @click="handleLogin()"></u-button></view>
			</u--form>
			<view class="register-wrap">
				<view>
					<u--text lines="1" text="演示账号: fastbee 123456" type="info" size="14"></u--text>
				</view>

				<view class="now-btn">
					<u--text text="现在注册" type="primary" size="14" @click="handleRegister"></u--text>
				</view>
			</view>
			<view class="footer-wrap">
				<view class="clause">
					<checkbox-group @change="handleClauseCheckbox">
						<label>
							<checkbox :checked="isClause" style="transform: scale(0.6)" />
						</label>
						<text class="check_text">
							<text>已阅读并同意</text>
							<text class="service" @click="handleService">服务协议</text>
							<text>与</text>
							<text class="privacy" @click="handlePrivacy">隐私政策</text>
						</text>
					</checkbox-group>
				</view>
				<view class="tipbox">
					<!-- #ifdef APP-PLUS ||MP-WEIXIN-->
					<view class="divider-wrap">
						<u-divider text="第三方登录" textColor="#999999" lineColor="#D8D8D8"></u-divider>
					</view>
					<!-- #endif -->
					<view class="otherUser">
						<!-- 微信登录 -->
						<!-- #ifdef APP-PLUS -->
						<view class="item">
							<uni-icons style="background-color: #e3edff; padding: 18rpx 20rpx; border-radius: 12rpx" type="weixin" size="24" color="#045FFA" @click="handleWeChatLogin()"></uni-icons>
							<text class="text">微信登录</text>
						</view>
						<!-- #endif -->
						<!-- 微信小程序，手机一键登录 -->
						<!-- #ifdef MP-WEIXIN -->
						<view class="item">
							<uni-icons style="background-color: #e3edff; padding: 18rpx 20rpx; border-radius: 12rpx" type="phone-filled" size="24" color="#486FF2" @click="handleWeChatOneClickLogin"></uni-icons>
							<text class="text">手机快捷登录</text>
						</view>
						<!-- #endif -->
					</view>
				</view>
			</view>
			<view class="copyright"><text>Copyright © 2022-2026 FastBee All Rights Reserved.</text></view>
		</view>
		<view class="other-wrap">
			<!-- 微信授权弹出框 -->
			<!-- #ifdef MP-WEIXIN -->
			<view class="one-click-login-pop-wrap">
				<u-popup :show="isShowPop" mode="bottom" :round="10" closeable="true" @close="isShowPop = false">
					<view class="content-wrap">
						<u--image :showLoading="true" src="/static/common/fastbee1_blue.png" width="260rpx" height="90rpx" customStyle="float:left"></u--image>
						<text class="title">欢迎登录峰信物联</text>
						<view class="btn-login">
							<u-button open-type="getPhoneNumber" @getphonenumber="getPhoneNumber" @click="isShowPop = false" type="success">手机授权登录</u-button>
						</view>
					</view>
				</u-popup>
			</view>
			<!-- #endif -->
		</view>
	</view>
</template>

<script>
import projectConfig from '@/env.config.js';
import { getProfile } from '@/apis/modules/common.js';

export default {
	data() {
		return {
			token: '',
			codeUrl: '',
			isClause: false,
			loginForm: {
				username: 'fastbee',
				password: '123456',
				rememberMe: false,
				code: '',
				uuid: '',
			},
			rules: {
				username: {
					type: 'string',
					min: 2,
					max: 20,
					required: true,
					message: '请输入用户名',
					trigger: ['blur', 'change'],
				},
				password: {
					type: 'string',
					required: true,
					min: 5,
					max: 20,
					message: '请输入密码',
					trigger: ['blur', 'change'],
				},
				code: {
					type: 'integer',
					required: true,
					message: '请输入验证码',
					trigger: ['blur', 'change'],
				},
			},
			isShowPop: false,
		};
	},
	mounted() {
		this.getToken();
		if (this.token != '' && this.token != null) {
			// 跳转主页
			uni.switchTab({
				url: '/pages/tabBar/home/index',
			});
		} else {
			this.getCode();
			this.getAccount();
		}
	},
	methods: {
		handleLogin() {
			this.$refs.form
				.validate()
				.then((res) => {
					if (!this.isClause) {
						uni.showToast({
							icon: 'none',
							title: '请阅读并勾选协议',
						});
						return;
					}
					// 调用登录
					this.$api.common.login(this.loginForm).then(async (res) => {
						if (res.code == 200) {
							// 存储token和账号
							this.saveToken(res.token);
							this.saveAccount();
							// 获取用户信息
							let profile = await this.getProfile();
							uni.$u.vuex('profile', profile);
							// 跳转主页
							uni.switchTab({
								url: '/pages/tabBar/home/index',
							});
						} else {
							if (res.msg) {
								uni.showToast({
									icon: 'none',
									title: res.msg,
									complete: (res) => {
										setTimeout(() => {
											this.getCode();
										}, 1500);
									},
								});
							}
						}
					});
				})
				.catch((errors) => {
					uni.$u.toast('账号信息不能为空');
				});
		},
		// 微信登录

		// 获取验证码
		getCode() {
			this.$api.common
				.captchaImage()
				.then((res) => {
					this.codeUrl = 'data:image/gif;base64,' + res.img;
					this.loginForm.uuid = res.uuid;
					this.loginForm.code = '';
				})
				.catch((err) => {
					this.$u.toast(err.msg);
				});
		},
		// 用户注册
		handleRegister() {
			uni.$u.route('/pages/login/register');
		},

		// 获取用户信息
		getProfile() {
			return new Promise((resolve, reject) => {
				getProfile()
					.then((res) => {
						resolve(res.data);
					})
					.catch((err) => {
						this.$u.toast(err.msg);
					});
			});
		},
		saveToken(token) {
			// 本地缓存存储token
			uni.setStorageSync('token', token);
			// vuex存储token
			uni.$u.vuex('vuex_token', token);
		},
		getToken() {
			// 本地缓存获取token
			this.token = uni.getStorageSync('token');
			// vuex存储token
			uni.$u.vuex('vuex_token', this.token);
		},
		saveAccount() {
			// 本地缓存存储
			uni.setStorageSync('username', this.loginForm.username);
			uni.setStorageSync('password', this.loginForm.password);
		},
		//微信小程序登录获取手机号
		getPhoneNumber(e) {
			let that = this;
			wx.login({
				success(res) {
					if (e.detail.code && res.code) {
						console.log('用户授权成功');
						//发起网络请求
						wx.request({
							url: projectConfig.baseUrl + '/wechat/miniLogin',
							data: {
								code: res.code,
								phoneCode: e.detail.code,
							},
							method: 'post',
							success: async (res) => {
								if (res.data.code == 200) {
									// 存储token和账号
									const token = wx.setStorageSync('token', res.data.data.token);
									that.saveToken(res.data.data.token);
									that.saveAccount();
									// 获取用户信息
									let profile = await that.getProfile();
									uni.$u.vuex('profile', profile);
									// 跳转主页
									wx.switchTab({
										url: '/pages/tabBar/home/index',
									});
								} else {
									wx.showToast({
										icon: 'none',
										mask: true,
										title: res.data.msg,
										duration: 3000,
									});
								}
							},
						});
					} else {
						console.log('用户拒绝授权');
					}
				},
			});
		},
		// 微信登录
		async handleWeChatLogin() {
			uni.showLoading({
				title: this.$tt('common.loggingIn'),
				mask: true,
			});
			try {
				const loginRes = await uni.login({
					provider: 'weixin',
					onlyAuthorize: false,
				});
				// 校验 loginRes code 是否存在
				if (!loginRes || !loginRes.code) {
					throw new Error(this.$tt('login.noCode'));
				}
				console.log('用户授权成功', loginRes);
				const authResult = loginRes.authResult || {};
				const requestData = {
					code: loginRes.code,
					accessToken: authResult.access_token,
					expiresIn: authResult.expires_in,
					refreshToken: authResult.refresh_token,
					openId: authResult.openid,
					unionId: authResult.unionid,
				};
				const res = await uni.request({
					url: envConfig.API_URL + '/wechat/mobileLogin',
					method: 'POST',
					data: requestData,
					header: {
						language: wx.getStorageSync('language') || 'zh-CN',
					},
				});
				const backendData = res.data;
				if (backendData.code === 200) {
					if (backendData.data.token) {
						this.saveToken(backendData.data.token);
						const profile = await this.getProfile();
						uni.$u.vuex('profile', profile);
						uni.switchTab({
							url: '/pages/tabBar/home/index',
						});
					} else {
						uni.navigateTo({
							url: '/pagesB/login/bindLogin?bindId=' + backendData.data.bindId,
						});
					}
				} else {
					throw new Error(backendData.msg || this.$tt('login.loginRequestFailed'));
				}
			} catch (err) {
				console.error('微信登录流程异常：', err);
				uni.$u.toast(err.message || this.$tt('login.loginFailed'));
			} finally {
				uni.hideLoading();
			}
		},
		// 微信一键登录
		handleWeChatOneClickLogin() {
			this.isShowPop = true;
		},
		getAccount() {
			// 本地缓存获取
			let username = uni.getStorageSync('username');
			let password = uni.getStorageSync('password');
			if (username && username != '') {
				this.loginForm.username = username;
			}
			if (password && password != '') {
				this.loginForm.password = password;
			}
		},
		// 服务协议
		handleService() {
			let title = '服务协议';
			let url = projectConfig.officialWebUrl + 'service-agreement.html';
			uni.navigateTo({
				url: `/pages/common/webview/index?title=${title}&url=${url}`,
			});
		},
		// 隐私政策
		handlePrivacy() {
			let title = '隐私政策';
			let url = projectConfig.officialWebUrl + 'privacy-policy.html';
			uni.navigateTo({
				url: `/pages/common/webview/index?title=${title}&url=${url}`,
			});
		},
		// 勾选协议
		handleClauseCheckbox(e) {
			this.isClause = !this.isClause;
		},
	},
};
</script>
<style lang="scss">
page {
	background: #007aff;
	height: 100%;
}
</style>
<style lang="scss" scoped>
.login-wrap {
	height: 100%;

	.top-wrap {
		padding-top: 180rpx;
		height: 420rpx;
	}

	.main-wrap {
		position: fixed;
		padding: 40rpx;
		background: #ffffff;
		border-top-left-radius: 0;
		border-top-right-radius: 0;
		top: 420rpx;
		left: 0;
		right: 0;
		bottom: 0;

		.register-wrap {
			margin-top: 30rpx;
			display: flex;

			.now-btn {
				margin-left: 20rpx;
			}
		}

		.footer-wrap {
			margin-top: auto;
			margin-top: 38rpx;

			.clause {
				font-size: 27rpx;
				display: inline-block;
				vertical-align: middle;
				.service,
				.privacy {
					color: #486ff2;
				}
			}

			.tipbox {
				text-align: center;
				margin-top: 88rpx;

				.divider-wrap {
					margin-bottom: 38rpx;
					padding: 0 112rpx;
				}
			}

			.otherUser {
				display: flex;
				flex-direction: row;
				justify-content: center;
				align-items: center;
				gap: 10px;

				.item {
					display: flex;
					flex-direction: column;
					align-items: center;
					width: 136rpx;

					.text {
						margin-top: 10rpx;
						letter-spacing: 0.6rpx;
						font-size: 20rpx;
						font-weight: 400;
					}
				}
			}
		}
		.copyright {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			line-height: 40px;
			padding: 0 10px;
			background-color: #fff;
			text-align: center;
			font-size: 12px;
			color: #999;
			z-index: 999;
			padding-bottom: env(safe-area-inset-bottom);
			box-sizing: border-box;
		}
	}

	.other-wrap {
		.one-click-login-pop-wrap {
			.content-wrap {
				display: flex;
				flex-direction: column;
				align-items: center;
				margin-top: 90rpx;

				.title {
					margin-top: 30rpx;
					font-size: 36rpx;
				}

				.btn-login {
					margin-top: 100rpx;
					margin-bottom: 60rpx;
					width: 320rpx;
					border-radius: 20rpx;
				}
			}
		}
	}
}
</style>
