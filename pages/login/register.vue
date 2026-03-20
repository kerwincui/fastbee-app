<template>
	<view class="register-wrap">
		<!-- 顶部导航 -->
		<view class="top-wrap">
			<view class="back-btn">
				<u-icon name="arrow-left" color="#333333" size="18" @click="handleBack"></u-icon>
			</view>
			<image class="img" src="/static/common/fastbee1_blue.png" mode="widthFix"></image>
		</view>

		<view class="main-wrap">
			<view>
				<text class="title">{{ $tt('register.userRegister') }}</text>
			</view>

			<view class="form">
				<u--form :model="registerForm" :rules="rules" ref="form" labelWidth="0">
					<u-form-item prop="username">
						<uni-easyinput
							v-model="registerForm.username"
							clearable
							:inputBorder="false"
							:placeholder="$tt('register.inputUserName')"
							prefixIcon="person"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="phonenumber">
						<uni-easyinput
							v-model="registerForm.phonenumber"
							type="number"
							clearable
							:inputBorder="false"
							:placeholder="$tt('register.inputPhone')"
							prefixIcon="phone"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;"
							:maxlength="11"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="password">
						<uni-easyinput
							v-model="registerForm.password"
							type="password"
							clearable
							:inputBorder="false"
							:placeholder="$tt('register.inputPassword')"
							prefixIcon="locked"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="confirmPassword">
						<uni-easyinput
							v-model="registerForm.confirmPassword"
							type="password"
							clearable
							:inputBorder="false"
							:placeholder="$tt('register.inputPasswordAgain')"
							prefixIcon="locked"
							prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;"
						></uni-easyinput>
					</u-form-item>
					<u-form-item prop="code">
						<uni-easyinput :placeholder="$tt('register.inputCode')" v-model="registerForm.code" :inputBorder="false" prefixIcon="checkbox" prefixIconStyle="font-size: 44rpx; margin-right: 10rpx;">
							<template slot="right">
								<div style="margin-right: 10rpx">
									<u--image :src="codeUrl" width="186rpx" height="68rpx" radius="12rpx" @click="getCode"></u--image>
								</div>
							</template>
						</uni-easyinput>
					</u-form-item>

					<view style="margin-top: 60rpx">
						<button class="register-button" @click="handleRegister()">{{ $tt('register.registration') }}</button>
					</view>
				</u--form>
			</view>

			<!-- 返回登录 -->
			<view class="footer-wrap">
				<view class="tipbox">
					<view class="account-login-wrap">
						<text class="txt">{{ $tt('register.haveAccount') }}</text>
						<text class="link" @click="gotoLogin">{{ $tt('login.accountLogin') }}</text>
					</view>
				</view>
			</view>
		</view>

		<u-modal :show="show" :content="content" @confirm="confirm"></u-modal>
		<view class="copyright">
			<text>{{ $tt('login.copyright') }}</text>
		</view>
	</view>
</template>

<script>
import { captchaImage, register } from '@/apis/modules/common.js';

export default {
	data() {
		return {
			show: false,
			content: '',
			resultCode: 500,
			codeUrl: '',
			registerForm: {
				username: '',
				phonenumber: '',
				password: '',
				confirmPassword: '',
				code: '',
				uuid: '',
			},
			rules: {
				username: {
					type: 'string',
					min: 4,
					max: 20,
					required: true,
					message: this.$tt('register.inputUserNameSize'),
					trigger: ['blur', 'change'],
				},
				phonenumber: [
					{
						type: 'integer',
						min: 11,
						max: 11,
						required: true,
						message: this.$tt('register.inputPhone'),
						trigger: ['blur', 'change'],
					},
					{
						validator: (rule, value, callback) => {
							return uni.$u.test.mobile(value);
						},
						message: this.$tt('register.incorrectPhone'),
						trigger: ['change', 'blur'],
					},
				],
				password: {
					type: 'string',
					required: true,
					min: 5,
					max: 20,
					message: this.$tt('bindRegister.inputPasswordSize'),
					trigger: ['blur', 'change'],
				},
				confirmPassword: [
					{
						type: 'string',
						required: true,
						message: this.$tt('register.inputConfirmPassword'),
						trigger: ['blur', 'change'],
					},
					{
						validator: (rule, value, callback) => {
							if (this.registerForm.password !== value) {
								return false;
							} else {
								return true;
							}
						},
						message: this.$tt('register.passwordMismatch'),
						trigger: ['change', 'blur'],
					},
				],
				code: {
					type: 'integer',
					required: true,
					message: this.$tt('register.inputCode'),
					trigger: ['blur', 'change'],
				},
			},
		};
	},
	created() {
		this.getCode();
	},
	methods: {
		handleBack() {
			uni.navigateBack();
		},
		handleRegister() {
			this.$refs.form
				.validate()
				.then((res) => {
					register(this.registerForm)
						.then((res) => {
							this.resultCode = res.code;
							this.content = res.msg;
							this.show = true;
						})
						.catch((err) => {
							console.log('err catch', err);
						});
				})
				.catch((err) => {
					uni.$u.toast(this.$tt('login.accontMsg'));
				});
		},
		innerRegister(res) {
			this.resultCode = res.code;
			this.content = res.msg;
			this.show = true;
		},
		confirm() {
			if (this.resultCode === 200) {
				uni.navigateBack();
			} else {
				this.show = false;
				this.getCode();
			}
		},
		getCode() {
			captchaImage().then((res) => {
				this.codeUrl = 'data:image/gif;base64,' + res.img;
				this.registerForm.uuid = res.uuid;
				this.registerForm.code = '';
			});
		},
		gotoLogin() {
			uni.navigateBack();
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
.register-wrap {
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

		.register-title {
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

		.register-button {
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

				.account-login-wrap {
					display: flex;
					flex-direction: row;
					justify-content: center;
					align-items: center;
					margin-top: 20rpx;

					.txt {
						font-size: 28rpx;
						color: #cbcbcb;
					}

					.link {
						margin-left: 10rpx;
						font-size: 28rpx;
						color: #486ff2;
					}
				}
			}
		}
	}

	.copyright {
		font-size: 24rpx;
		text-align: center;
		color: #999;
		padding: 30rpx 0 0;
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
