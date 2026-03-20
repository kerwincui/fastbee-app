<template>
	<view class="user-center-wrap">
		<!-- 头部背景区域 -->
		<view class="header-bg">
			<view class="user-info" @click="gotoAccount()">
				<view class="avatar-wrap">
					<view class="avatar-ring">
						<image :src="avatarUrl ? avatarUrl : '/static/avatar.png'" mode="aspectFill"></image>
					</view>
				</view>
				<view class="user-details">
					<view class="nickname">
						<text v-if="wxStatus">{{ profile.nickName ? profile.nickName : $tt('user.visitor') }}</text>
						<u-icon v-if="wxStatus" name="/static/wechat_bind.png" size="20" color="#fff" @click="handleUnbindWeChart"></u-icon>
						<!-- #ifdef H5-->
						<text v-if="!wxStatus">{{ profile.nickName ? profile.nickName : $tt('user.visitor') }}</text>
						<!-- #endif -->
						<!-- #ifdef APP-PLUS || MP-WEIXIN-->
						<text v-if="!wxStatus">{{ profile.nickName ? profile.nickName : $tt('user.visitor') }}</text>
						<u-icon v-if="!wxStatus && token" name="/static/wechat_unbind.png" size="20" color="#fff" @click="handleBindWeChart"></u-icon>
						<!-- #endif -->
					</view>
					<view class="description">{{ $tt('user.openIOT') }}</view>
				</view>
			</view>
		</view>

		<!-- 主体内容 -->
		<view class="main-content">
			<!-- 功能卡片 -->
			<view class="function-card">
				<view class="func-item" @click="openTop()">
					<view class="func-icon" style="background: linear-gradient(135deg, #ff7676 0%, #ff5e5e 100%)">
						<u-icon name="/static/device_white.png" size="28"></u-icon>
					</view>
					<text class="func-title">{{ $tt('user.addDevice') }}</text>
				</view>
				<view class="func-item" @click="gotoGroup()">
					<view class="func-icon" style="background: linear-gradient(135deg, #ffa94d 0%, #ff922b 100%)">
						<u-icon name="/static/group_white.png" size="28"></u-icon>
					</view>
					<text class="func-title">{{ $tt('user.groupManagement') }}</text>
				</view>
				<view class="func-item" @click="gotoEmulator()">
					<view class="func-icon" style="background: linear-gradient(135deg, #69db7c 0%, #51cf66 100%)">
						<u-icon name="/static/simulate.png" size="28"></u-icon>
					</view>
					<text class="func-title">{{ $tt('user.platformMsg') }}</text>
				</view>
			</view>

			<!-- 列表分组 1 -->
			<view class="list-card">
				<view class="list-item" @click="gotoAccount()">
					<view class="left">
						<u-icon name="account" size="18" color="#2979ff"></u-icon>
						<text class="text">{{ $tt('user.account') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
				<view class="list-item" @click="gotoMessageList()">
					<view class="left">
						<u-icon name="email" size="18" color="#5ac725"></u-icon>
						<text class="text">{{ $tt('user.messages') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
				<view class="list-item" @click="gotoLanguage()">
					<view class="left">
						<u-icon name="/static/user/language_blue.png" size="18"></u-icon>
						<text class="text">{{ $tt('user.language') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
				<view class="list-item" @click="gotoResetPsd()">
					<view class="left">
						<u-icon name="lock" size="18" color="#bdbd00"></u-icon>
						<text class="text">{{ $tt('user.updatePassword') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
				<view class="list-item" @click="handleUnsubscribe()">
					<view class="left">
						<u-icon name="warning" size="18" color="#d3077b"></u-icon>
						<text class="text" style="color: #ff4d4f">{{ $tt('user.signOut') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
			</view>

			<!-- 列表分组 2 -->
			<view class="list-card">
				<view class="list-item" @click="handleGotoAbout()">
					<view class="left">
						<u-icon name="info-circle" size="18" color="#0d5ce7"></u-icon>
						<text class="text">{{ $tt('user.aboutUs') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
				<view class="list-item" @click="handleGotoAppDownload()">
					<view class="left">
						<u-icon name="download" size="18" color="#0d5ce7"></u-icon>
						<text class="text">{{ $tt('user.appDownload') }}</text>
					</view>
					<u-icon name="arrow-right" size="14" color="#C0C4CC"></u-icon>
				</view>
			</view>

			<!-- 退出登录 -->
			<view class="logout-card" @click="handleExit()">
				<text class="logout-text">{{ $tt('user.exitAccount') }}</text>
			</view>
		</view>

		<!-- 弹窗 -->
		<view class="other-wrap">
			<u-modal :show="show" :title="$tt('user.confirmExit')" :showCancelButton="true" @cancel="cancelExit" @confirm="confirmExit"></u-modal>
			<u-popup :show="isTopShow" @close="closeTop" @open="openTop" mode="top" round="10">
				<view style="padding: 20px 0 10px 0">
					<u-grid :border="false" col="3">
						<u-grid-item>
							<u-icon
								name="/static/ap.png"
								size="25"
								color="#fff"
								:label="$tt('home.netWork')"
								labelPos="bottom"
								labelSize="15"
								space="10px"
								@click="gotoAddDevice()"
								customStyle="background-color:#f56c6c;border-radius:3px;padding:10px;"
							></u-icon>
						</u-grid-item>
						<u-grid-item>
							<u-icon
								name="/static/scan.png"
								size="25"
								:label="$tt('home.qrCode')"
								labelPos="bottom"
								labelSize="15"
								space="10px"
								@click="openScan"
								customStyle="background-color:#3c9cff;border-radius:3px;padding:10px;"
							></u-icon>
						</u-grid-item>
						<u-grid-item>
							<u-icon
								name="/static/relate.png"
								size="25"
								:label="$tt('home.association')"
								labelPos="bottom"
								labelSize="15"
								space="10px"
								@click="gotoRelateDevice()"
								customStyle="background-color:#f9ae3d;border-radius:3px;padding:10px;"
							></u-icon>
						</u-grid-item>
					</u-grid>
					<view>
						<u-row>
							<u-col :span="4"><u--text type="info" :text="$tt('home.wifiTip')" size="12" customStyle="padding:10px 15px;"></u--text></u-col>
							<u-col :span="4"><u--text type="info" :text="$tt('home.qrCodeTip')" size="12" customStyle="padding:10px 15px;"></u--text></u-col>
							<u-col :span="4"><u--text type="info" :text="$tt('home.associationTip')" size="12" customStyle="padding:10px 15px;"></u--text></u-col>
						</u-row>
					</view>
				</view>
			</u-popup>
			<u-modal :show="modal.show" :content="modal.content" @confirm="confirm" @cancel="cancel" :showConfirmButton="modal.showConfirmButton" showCancelButton></u-modal>
			<u-modal
				:show="isUnsubscribe"
				:title="$tt('user.signOutConfirm')"
				:content="$tt('user.signOutAlert')"
				:cancelText="$tt('user.cancelSignOut')"
				:confirmText="$tt('user.confirmSignOut')"
				:showCancelButton="true"
				confirmColor="#606266"
				cancelColor="#2979ff"
				@cancel="isUnsubscribe = false"
				@confirm="confirmUnsubscribe"
			></u-modal>
			<u-modal
				:show="isBindWeChart"
				:title="$tt('user.confirmWxBind')"
				:content="$tt('user.wxBindAlertTitle')"
				:cancelText="$tt('user.notBind')"
				:confirmText="$tt('user.confirmBind')"
				:showCancelButton="true"
				@cancel="isBindWeChart = false"
				@confirm="confirmBindWeChart"
			></u-modal>
		</view>
	</view>
</template>

<script>
import projectConfig from '@/env.config.js';
import { logout, secureBind, wechatBind } from '@/apis/modules/common';
import { deviceRelateUser } from '@/apis/modules/device';

export default {
	data() {
		return {
			avatarUrl: '',
			wxStatus: false,
			token: '',
			show: false,
			isTopShow: false,
			isUnsubscribe: false,
			isBindWeChart: false,
			modal: {
				show: false,
				showConfirmButton: false,
				content: '',
			},
			scanJson: {},
		};
	},
	onShow() {
		this.getToken();
		this.getProfile();
	},
	methods: {
		getToken() {
			this.token = uni.getStorageSync('token');
		},
		handleExit() {
			this.show = true;
		},
		cancelExit() {
			this.show = false;
		},
		confirmExit() {
			logout().then(() => {
				this.clearToken();
				uni.reLaunch({
					url: '/pages/login/index',
				});
			});
		},
		gotoAccount() {
			uni.$u.route('/pagesB/user/account');
		},
		gotoMessageList() {
			uni.navigateTo({
				url: '/pagesB/list/user/message',
			});
		},
		gotoLanguage() {
			uni.navigateTo({
				url: '/pagesB/user/language/index',
			});
		},
		gotoEmulator() {
			uni.navigateTo({
				url: '/pagesB/list/user/message',
			});
		},
		gotoGroup() {
			uni.navigateTo({
				url: '/pagesB/user/deviceGroup/index',
			});
		},
		gotoResetPsd() {
			uni.$u.route('/pagesB/user/resetPsd');
		},
		handleGotoAbout() {
			uni.navigateTo({
				url: '/pagesB/user/about',
			});
		},
		handleGotoAppDownload() {
			// #ifdef H5
			uni.navigateTo({
				url: '/pagesB/user/appDownload',
			});
			// #endif
			// #ifdef MP-WEIXIN
			uni.showLoading({ title: this.$tt('variable.041-5'), mask: true });
			setTimeout(() => {
				uni.hideLoading();
				uni.setClipboardData({
					data: 'https://gitee.com/kerwincui/wumei-smart/tree/master/app',
					success: () => {
						uni.showToast({
							title: this.$tt('user.copyTip'),
							icon: 'none',
						});
					},
				});
			}, 500);
			// #endif
		},
		clearToken() {
			uni.setStorageSync('token', '');
		},
		getProfile() {
			this.$api.common
				.getProfile()
				.then((res) => {
					uni.$u.vuex('profile', res.data);
					this.avatarUrl = this.profile.avatar && projectConfig.baseUrl + this.profile.avatar;
					this.wxStatus = res.wxBind;
				})
				.catch((err) => {
					this.$u.toast(err.msg);
				});
		},
		openTop() {
			this.isTopShow = true;
		},
		closeTop() {
			this.isTopShow = false;
		},
		gotoAddDevice() {
			this.isTopShow = false;
			uni.navigateTo({
				url: '/pagesA/list/home/deviceAdd',
			});
		},
		gotoRelateDevice() {
			this.isTopShow = false;
			uni.navigateTo({
				url: '/pagesA/list/home/deviceRelate',
			});
		},
		confirm() {
			this.cancel();
			let form = {
				deviceNumberAndProductIds: [
					{
						deviceNumber: this.scanJson.deviceNumber,
						productId: this.scanJson.productId,
					},
				],
				userId: this.profile.userId,
			};
			deviceRelateUser(form)
				.then((res) => {
					if (res.code == 200) {
						uni.showToast({
							icon: 'success',
							title: this.$tt('user.saveSuccess'),
						});
						this.isTopShow = false;
					} else {
						this.modal = {
							show: true,
							showConfirmButton: false,
							content: this.$tt('user.occurError') + res.msg,
						};
					}
				})
				.catch((err) => {
					console.log(err);
				});
		},
		cancel() {
			this.modal = {
				show: false,
				showConfirmButton: false,
				content: '',
			};
		},
		openScan() {
			// #ifndef MP-WEIXIN || APP-PLUS
			uni.showToast({
				icon: 'none',
				title: this.$tt('user.scanning'),
			});
			return;
			// #endif

			uni.scanCode({
				success: (res) => {
					if (res.result.substr(0, 1) != '{') {
						res.result = res.result.substring(1);
					}
					try {
						this.scanJson = JSON.parse(res.result);
						if (this.scanJson.type == 1) {
							this.modal = {
								show: true,
								showConfirmButton: true,
								content: this.$tt('home.scanConfirmTitle').replace('{0}', this.scanJson.deviceNumber).replace('{1}', this.scanJson.productName),
							};
							return;
						}
						uni.showToast({
							icon: 'none',
							title: this.$tt('user.parseQrCode'),
						});
					} catch (error) {
						uni.showToast({
							icon: 'none',
							title: this.$tt('user.errorParseQRcode'),
						});
					}
				},
			});
		},
		handleUnsubscribe() {
			this.isUnsubscribe = true;
		},
		confirmUnsubscribe() {
			logout().then(() => {
				this.clearToken();
				uni.reLaunch({
					url: '/pages/login/index',
				});
			});
		},
		handleToAvatar() {
			const source = {
				album: this.$tt('user.selectAlbum'),
				camera: this.$tt('user.photograph'),
			};
			const success = ({ tempFilePaths: a, tempFiles: b }) => {
				const image = a ? a[0] : b[0].path;
				uni.$u.route('/pagesB/user/avatar', { url: image });
			};
			const _uploadImage = (type) => {
				const sizeType = ['original', 'compressed'];
				uni.chooseImage({
					count: 1,
					sizeType,
					sourceType: [type],
					success,
				});
			};
			const list = Object.entries(source);
			// #ifdef H5
			_uploadImage(list[0][0]);
			return;
			// #endif
			uni.showActionSheet({
				itemList: list.map((v) => v[1]),
				success: async ({ tapIndex: i }) => {
					// #ifdef APP-PLUS
					const permissionID = list[i][0] === 'album' ? 'READ_EXTERNAL_STORAGE' : 'CAMERA';
					let result = await this.$store.dispatch('permission/requestPermissions', permissionID);
					if (result !== 1) return;
					// #endif
					_uploadImage(list[i][0]);
				},
			});
		},
		handleUnbindWeChart() {
			uni.navigateTo({
				url: '/pagesB/user/secureBind',
			});
		},
		handleBindWeChart() {
			this.isBindWeChart = true;
		},
		confirmBindWeChart() {
			this.isBindWeChart = false;
			let that = this;
			uni.login({
				provider: 'weixin',
				success: function (res) {
					if (res) {
						console.log('用户授权成功');
						// #ifdef APP-PLUS
						const params = {
							sourceClient: 'wechat_open_mobile',
							openId: res.authResult.openid,
							unionId: res.authResult.unionid,
						};
						// #endif
						// #ifdef MP-WEIXIN
						const params = {
							code: res.code,
							sourceClient: 'wechat_open_mini_program',
						};
						// #endif
						wechatBind(params)
							.then((res) => {
								if (res.code == 200) {
									uni.showToast({
										icon: 'none',
										title: that.$tt('user.bindSuccess'),
									});
									that.getProfile();
								} else {
									uni.$u.toast(res.msg);
								}
							})
							.catch((err) => {
								console.log(err);
							});
					}
				},
			});
		},
	},
};
</script>

<style lang="scss">
page {
	height: 100%;
	background: #f5f6f7;
}
</style>

<style lang="scss" scoped>
.user-center-wrap {
	min-height: 100vh;
	display: flex;
	flex-direction: column;

	.header-bg {
		// #ifdef MP-WEIXIN || APP-PLUS
		padding-top: calc(var(--status-bar-height) - 25rpx);
		// #endif
		position: relative;
		min-height: 19.92rem;
		background-color: #3378fe;
		background-size: 100% 100%;
		background-image: url('@/static/common/bg.png');
		z-index: 0;

		.user-info {
			position: absolute;
			top: 2.586rem;
			left: 0;
			right: 0;
			padding: 0 60rpx;
			display: flex;
			flex-direction: row;
			z-index: 1;

			.avatar-wrap {
				width: 172rpx;
				height: 168rpx;
				flex-shrink: 0;

				.avatar-ring {
					width: 172rpx;
					height: 168rpx;
					background: rgba(255, 255, 255, 0.2);
					padding: 10rpx;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					box-sizing: border-box;
					image {
						width: 152rpx;
						height: 152rpx;
						border: 1px solid #ffffff;
						border-radius: 50%;
					}
				}
			}

			.user-details {
				flex: 1;
				margin: 10rpx 0 0 30rpx;

				.nickname {
					display: flex;
					align-items: center;
					font-size: 36rpx;
					font-weight: 600;
					color: #fff;
					margin-bottom: 12rpx;

					.wechat-icon {
						margin-left: 12rpx;
					}
				}

				.description {
					font-size: 26rpx;
					color: rgba(255, 255, 255, 0.85);
				}
			}
		}
	}

	.main-content {
		flex: 1;
		background: #f1f3f9;
		margin-top: -9.653rem;
		z-index: 1;
		border-top-left-radius: 10px;
		border-top-right-radius: 10px;
		padding: 36rpx;

		.function-card {
			margin-top: -2.186rem;
			padding: 36rpx;
			box-sizing: border-box;
			height: 190rpx;
			width: 100%;
			background: #ffffff;
			border-radius: 10px 10px 10px 10px;
			display: flex;
			justify-content: space-around;
			align-items: center;
			text-align: center;

			.func-item {
				display: flex;
				flex-direction: column;
				align-items: center;

				.func-icon {
					width: 100rpx;
					height: 100rpx;
					background: #f5f6f7;
					border-radius: 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					margin-bottom: 16rpx;
				}

				.func-title {
					font-size: 24rpx;
					color: #333;
					text-align: center;
				}
			}
		}

		.list-card {
			background: #fff;
			border-radius: 24rpx;
			padding: 0 30rpx;
			margin: 30rpx 0;
			box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

			.list-item {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 30rpx 0;
				border-bottom: 1rpx solid #f0f1f3;

				&:last-child {
					border-bottom: none;
				}

				.left {
					display: flex;
					align-items: center;

					.text {
						font-size: 28rpx;
						color: #333;
						margin-left: 24rpx;
					}
				}
			}
		}

		.logout-card {
			background: #fff;
			border-radius: 24rpx;
			padding: 20rpx;
			text-align: center;
			box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

			.logout-text {
				font-size: 30rpx;
				color: #333;
			}
		}
	}

	.other-wrap {
		.popup-title {
			margin: 20px 20px;
		}

		.btnclass {
			margin: 0px 20px 20px 20px;
			border-radius: 10px;
		}
	}
}
</style>
