<template>
	<view class="login-wrap">
		<!-- 顶部导航 -->
		<view class="top-wrap">
			<view class="back-btn">
				<u-icon name="arrow-left" color="#333333" size="18"></u-icon>
			</view>
			<view class="register" @click="handleRegister()">{{ $tt('navBar.registration') }}</view>
			<image class="img" src="/static/common/fastbee1_blue.png" mode="widthFix"></image>
		</view>

		<view class="main-wrap">
			<view>
				<text class="title">{{ $tt('login.accountLogin') }}</text>
			</view>

			<view class="form">
				<u--form :model="loginForm" :rules="rules" ref="form" labelWidth="0">
					<u-form-item prop="username">
						<uni-easyinput
							v-model="loginForm.username"
							clearable
							:inputBorder="false"
							:placeholder="$tt('login.inputUserName')"
							prefixIcon="person"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="password">
						<uni-easyinput
							prefixIcon="locked"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx"
							type="password"
							:inputBorder="false"
							v-model="loginForm.password"
							:placeholder="$tt('login.inputPassword')"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="code">
						<uni-easyinput :placeholder="$tt('login.inputCode')" v-model="loginForm.code" :inputBorder="false" prefixIcon="checkbox" prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;">
							<template slot="right">
								<div style="margin-right: 10rpx">
									<u--image :src="codeUrl" width="186rpx" height="68rpx" radius="12rpx" @click="getCode"></u--image>
								</div>
							</template>
						</uni-easyinput>
					</u-form-item>

					<!-- 记住密码和忘记密码 -->
					<view prop="rememberMe" style="display: flex; justify-content: space-between; padding-top: 28rpx">
						<view>
							<u-checkbox-group @change="handleRememberCheckbox" size="34rpx">
								<label>
									<u-checkbox :checked="loginForm.rememberMe" style="transform: scale(1)" />
								</label>
								<text style="font-size: 28rpx">
									{{ $tt('login.remember') }}
								</text>
							</u-checkbox-group>
						</view>
						<view style="font-size: 28rpx; color: #486ff2" @click="handleForgetPassword">
							{{ $tt('login.forgetPassword') }}
						</view>
					</view>

					<view style="margin-top: 60rpx">
						<button class="Login-button" @click="handleLogin()">{{ $tt('login.login') }}</button>
					</view>
				</u--form>
			</view>

			<!-- 第三方登录 -->
			<view class="footer-wrap">
				<!-- #ifdef APP-PLUS ||MP-WEIXIN-->
				<view class="divider-wrap">
					<u-divider :text="$tt('login.thirdPartyLogin')" textColor="#999999" lineColor="#D8D8D8"></u-divider>
				</view>
				<!-- #endif -->
				<view class="otherUser">
					<!-- 微信登录 -->
					<!-- #ifdef APP-PLUS -->
					<view class="item">
						<uni-icons style="background-color: #e3edff; padding: 18rpx 20rpx; border-radius: 12rpx" type="weixin" size="24" color="#045FFA" @click="handleWeChatLogin()"></uni-icons>
						<text class="text">{{ $tt('login.weChat') }}</text>
					</view>
					<!-- #endif -->
					<!-- 微信小程序，手机一键登录 -->
					<!-- #ifdef MP-WEIXIN -->
					<view class="item">
						<uni-icons style="background-color: #e3edff; padding: 18rpx 20rpx; border-radius: 12rpx" type="phone-filled" size="24" color="#486FF2" @click="handleWeChatOneClickLogin"></uni-icons>
						<text class="text">{{ $tt('login.mobileLogin') }}</text>
						<!-- 短信登录 -->
						<view class="item" @click="handleSmsLogin">
							<uni-icons style="background-color: #e3edff; padding: 18rpx 20rpx; border-radius: 12rpx" type="chat-filled" size="24" color="#045FFA"></uni-icons>
							<text class="text">{{ $tt('login.smsLogin') }}</text>
						</view>
					</view>
					<!-- #endif -->
				</view>
			</view>
		</view>
		<view class="other-wrap">
			<!-- 微信授权弹出框 -->
			<!-- #ifdef MP-WEIXIN -->
			<view class="one-click-login-pop-wrap">
				<u-popup :show="isShowPop" mode="bottom" :round="10" closeable="true" @close="isShowPop = false">
					<view class="content-wrap">
						<u--image :showLoading="true" src="/static/common/fastbee1_blue.png" width="260rpx" height="90rpx" customStyle="float:left"></u--image>
						<text class="title">{{ $tt('login.welcomeToLogin') }}</text>
						<view class="btn-login">
							<u-button open-type="getPhoneNumber" @getphonenumber="getPhoneNumber" @click="isShowPop = false" type="success">{{ $tt('login.mobileLogin') }}</u-button>
						</view>
					</view>
				</u-popup>
			</view>
			<!-- #endif -->
			<view class="copyright">
				<text>{{ $tt('login.copyright') }}</text>
			</view>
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
			loginForm: {
				username: '',
				password: '',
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
					message: this.$tt('login.inputUserName'),
					trigger: ['blur', 'change'],
				},
				password: {
					type: 'string',
					required: true,
					min: 5,
					max: 20,
					message: this.$tt('login.inputPassword'),
					trigger: ['blur', 'change'],
				},
				code: {
					type: 'integer',
					required: true,
					message: this.$tt('login.inputCode'),
					trigger: ['blur', 'change'],
				},
			},
		};
	},
	mounted() {
		this.getToken();
		if (this.token != '' && this.token != null) {
			uni.switchTab({
				url: '/pages/tabBar/home/index',
			});
		} else {
			this.getCode();
			this.getAccount();
		}
	},
	methods: {
		async handleLogin() {
			try {
				await this.$refs.form.validate();
				uni.showLoading({ title: this.$tt('login.loginInProgress'), mask: true });
				const res = await this.$api.common.login(this.loginForm);
				if (res.code === 200) {
					this.saveToken(res.token);
					const profile = await this.getProfile();
					uni.$u.vuex('profile', profile);
					uni.hideLoading();
					uni.reLaunch({
						url: '/pages/tabBar/home/index',
					});
				} else {
					uni.hideLoading();
					if (res.msg) {
						uni.$u.toast(res.msg);
					}
					setTimeout(() => {
						this.getCode();
					}, 1500);
				}
			} catch (err) {
				uni.hideLoading();
				console.error('Login Error:', err);
				const isFormError = Array.isArray(err) || (typeof err === 'boolean' && !err);
				if (isFormError) {
					uni.$u.toast(this.$tt('login.accontMsg'));
				}
			}
		},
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
		handleRegister() {
			uni.$u.route('/pages/login/register');
		},
		handleSmsLogin() {
			uni.$u.route('/pages/login/smsLogin');
		},
		handleForgetPassword() {
			uni.$u.route('/pagesB/user/resetPsd');
		},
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
			uni.setStorageSync('token', token);
			uni.$u.vuex('vuex_token', token);
		},
		getToken() {
			this.token = uni.getStorageSync('token');
			uni.$u.vuex('vuex_token', this.token);
		},
		getAccount() {
			let username = uni.getStorageSync('username');
			let password = uni.getStorageSync('password');
			let rememberMe = uni.getStorageSync('rememberMe');
			if (username && username != '') {
				this.loginForm.username = username;
			}
			if (password && password != '') {
				this.loginForm.password = decrypt(password);
			}
			if (rememberMe != '') {
				this.loginForm.rememberMe = rememberMe;
			}
		},
		handleRememberCheckbox(e) {
			this.loginForm.rememberMe = !this.loginForm.rememberMe;
		},
	},
};
</script>

<style lang="scss">
page {
	height: 100%;
	background-image: linear-gradient(45deg, rgba(216, 216, 216, 0.3) 0, rgba(225, 225, 225, 0) 100%);
}
</style>

<style lang="scss" scoped>
.login-wrap {
	display: flex;
	flex-direction: column;
	padding-top: var(--status-bar-height);
	height: calc(100vh - var(--status-bar-height));

	.top-wrap {
		position: relative;
		display: flex;

		.back-btn {
			position: absolute;
			top: 70rpx;
			left: 46rpx;
		}

		.register {
			position: absolute;
			top: 70rpx;
			right: 46rpx;
			line-height: 36rpx;
			font-size: 28rpx;
			font-weight: 400;
		}

		.img {
			margin: 0 auto;
			width: 338rpx;
			margin-top: 200rpx;
		}
	}

	.main-wrap {
		flex: 1;
		padding-left: 80rpx;
		padding-right: 80rpx;
		margin-top: 60rpx;
		display: flex;
		flex-direction: column;

		.title {
			font-size: 40rpx;
			letter-spacing: 0.6rpx;
			font-weight: 400;
		}

		.form {
			margin-top: 46rpx;
		}

		.Login-button {
			display: flex;
			justify-content: center;
			align-items: center;
			height: 98rpx;
			border-radius: 18rpx;
			color: #fff;
			background-color: #486ff2;
			font-weight: 400;
			font-size: 32rpx;
			letter-spacing: 0.6rpx;
		}

		.footer-wrap {
			margin-top: auto;
			margin-bottom: 38px;

			.tipbox {
				text-align: center;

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
	}

	.copyright {
		font-size: 16rpx;
		text-align: center;
		color: #999;
		padding: 20rpx 0;
		padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	}
}

::v-deep .uni-easyinput__content-input {
	font-size: 32rpx;
	height: 88rpx;
}

::v-deep .uni-easyinput__content {
	border-radius: 18rpx;
}
</style>
