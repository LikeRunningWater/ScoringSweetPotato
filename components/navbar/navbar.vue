<template>
	<view>
		<u-navbar 
			:autoBack="true" 
			:title="title" 
			:placeholder="true"
		>
			<template #right>
				<view class="navbar-right-icon" @click="toHome">
					<u-icon name="home" size="38" color="#303133"></u-icon>
				</view>
			</template>
		</u-navbar>
	</view>
</template>

<script>
	export default {
		name: "navbar",
		props: {
			title: {
				type: String,
				default: '计分助手'
			},
		},
		methods: {
			toHome() {
				// 既然是回到首页，用 reLaunch 最稳妥
				uni.reLaunch({
					url: '/pages/home/home'
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.navbar-right-icon {
		/* 增加点击区域，方便手指操作 */
		padding: 10rpx 30rpx 10rpx 20rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		/* 增加简单的点击反馈 */
		&:active {
			opacity: 0.7;
		}
	}
</style>