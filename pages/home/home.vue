<template>
	<view class="home-container">
		<view class="status-bar"></view>

		<view class="welcome-section">
			<text class="app-name">计分番薯</text>
			<text class="date-text">{{currentDate}}</text>
		</view>

		<view class="stat-card">
			<view class="stat-item">
				<text class="stat-val">{{todayGames}}</text>
				<text class="stat-label">今日局数</text>
			</view>
			<view class="stat-line"></view>
			<view class="stat-item" @click="goHistory">
				<text class="stat-val">{{historyCount}}</text>
				<text class="stat-label">历史归档</text>
			</view>
		</view>

		<view class="menu-list">
			<view class="menu-item active" @click="startChaosansi">
				<view class="menu-info">
					<text class="menu-title">打答</text>
					<text class="menu-desc">4人玩法 · 100分上限结算</text>
				</view>
				<text class="start-btn">开始计分</text>
			</view>

			<view class="menu-item" @click="moreFunction">
				<view class="menu-info">
					<text class="menu-title">斗地主 </text>
				</view>
			</view>
		</view>

		<view class="footer-manage">
			<text @click="showFunnyText">有趣小句</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				currentDate: '',
				todayGames: 0,
				historyCount: 0
			};
		},
		onShow() {
			// 每次进入首页更新数据
			this.updateStats();
		},
		onLoad() {
			const d = new Date();
			this.currentDate = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
		},
		methods: {
			updateStats() {
				// 1.确保 Key 和计分页面 setStorageSync 的一致
				const current = uni.getStorageSync('CSS_RECORDS') || [];

				// 如果 current 是数组，取长度；如果不是（比如刚重置完），设为 0
				this.todayGames = Array.isArray(current) ? current.length : 0;

				// 2.读取历史大局存档的总数
				const history = uni.getStorageSync('CSS_ARCHIVES') || [];
				this.historyCount = history.length;
			},
			startChaosansi() {
				uni.navigateTo({
					url: '/pages/chaosansi/chaosansi'
				});
			},
			goHistory() {
				uni.showToast({
					title: '历史记录页面开发中',
					icon: 'none'
				});
			},
			moreFunction() {
				uni.showToast({
					title: '敬请期待',
					icon: 'none'
				})
			},
			showFunnyText() {
				const sentences = [
					// --- 祝福类 (BUFF加持) ---
					"🧧 祝你手握天牌，把把自摸，赢遍全场！",
					"🎰 今日财星高照，东南西北皆是顺位。",
					"🌟 手气好到爆，拿牌就听，听牌就胡！",
					"🍀 保持微笑，好运会自动敲门，心态稳如山。",
					"✨ 祝你运气如彩虹，这把稳稳地赢！",

					// --- 理性娱乐类 (温馨提醒) ---
					"🛑 牌场无常，胜负乃兵家常事，切勿动气。",
					"🕊️ 友情第一，比赛第二。别因为几分输赢伤了和气。",
					"☕ 输赢不重要，重要的是大家聚在一起的快乐。",
					"💡 打牌适度，小赌怡情，生活还有更多精彩。",
					"⚠️ 合理安排时间，拒绝过度博弈，享受纯粹的娱乐。",

					// --- 幽默调侃类 (调节气氛) ---
					"💰 赢了请客喝奶茶，输了不气馁，下局准翻盘！",
					"🤔 别盯着分看了，看一眼底分，再看看你的牌。",
					"🏃 赢了的别想跑，输了的别想哭，战到天黑！",
					"🤫 这一把你会摸到好牌。",
					"🀄 牌品好，运气自然到。文明娱乐，拒绝“摔牌”。",

					// --- 健康关怀类 ---
					"🌙 夜深了，注意休息，熬夜打牌伤肝哦。",
					"👀 盯着屏幕久了，站起来活动下脖子和腰吧。",
					"🍹 喝口水缓一缓，大脑冷静，赢面更稳。",
					"🏡 记分虽好，也要记得早点回家陪家人。",

					// --- 玄学转运 (给输家点希望) ---
					"🧨 换个坐姿，好运即刻到位，相信玄学！",
					"🧧 刚才那把是试手，现在财神爷正式上班了。",

					// --- 扎心幽默 (调节气氛) ---
					"💰 赢了的别想走，请客走起！",
					"🤡 刚才那局打得挺好，下次别这么打了。",
					"🤔 你的牌打得真像……像极了艺术品。",
					"🏃 赢了请客喝奶茶，输了不气馁，大不了晚上少吃两口肉！",

					// --- 理性与温情 (关键提醒) ---
					"🕊️ 牌局只是暂时的，朋友才是永远的，别红脸哦。",
					"🛑 记住：小赌怡情，大赌伤神，强赌灰飞烟灭。",
					"☕ 胜负乃兵家常事，喝口茶，深呼吸，你是最棒的。",
					"💡 输赢有度，今天输了说明好运在别的地方等你。",
					"🧘 牌品如人格，赢要赢得大气，输要输得体面。",

					// --- 生活关怀 (健康提醒) ---
					"🌙 熬夜打牌，眼圈发黑，早点洗洗睡。",
					"👀 你的眼睛在求救！快站起来伸个懒腰。 ",
					"🍗 打完这把去吃饭吧，胃比牌更重要。",

					// --- 激励类 ---
					"🔥 乾坤未定，谁输谁赢还未可知",
					"🥊 这一局，把失去的都拿回来！",
					"👑 现在的得分只是暂时的，你才是最后的MVP。"
				];

				const randomIndex = Math.floor(Math.random() * sentences.length);
				const text = sentences[randomIndex];

				uni.showModal({
					title: '友情提示',
					content: text,
					showCancel: false,
					confirmText: '知了',
					confirmColor: '#007AFF',
					success: (res) => {
						if (res.confirm) uni.vibrateShort();
					}
				});
			}
		}
	}
</script>

<style scoped>
	.home-container {
		min-height: 100vh;
		background: #F8F9FB;
		padding: 40rpx;
	}

	.status-bar {
		height: var(--status-bar-height);
	}

	.welcome-section {
		margin: 60rpx 0;
	}

	.app-name {
		font-size: 56rpx;
		font-weight: bold;
		color: #1A1A1A;
		display: block;
	}

	.date-text {
		font-size: 26rpx;
		color: #999;
		margin-top: 10rpx;
		display: block;
	}

	.stat-card {
		background: linear-gradient(135deg, #007AFF, #0056B3);
		border-radius: 30rpx;
		padding: 40rpx;
		display: flex;
		align-items: center;
		color: #fff;
		box-shadow: 0 10rpx 30rpx rgba(0, 122, 255, 0.3);
	}

	.stat-item {
		flex: 1;
		text-align: center;
	}

	.stat-val {
		font-size: 48rpx;
		font-weight: bold;
		display: block;
	}

	.stat-label {
		font-size: 24rpx;
		opacity: 0.8;
	}

	.stat-line {
		width: 1px;
		height: 60rpx;
		background: rgba(255, 255, 255, 0.2);
	}

	.menu-list {
		margin-top: 60rpx;
	}

	.menu-item {
		background: #fff;
		border-radius: 20rpx;
		padding: 30rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 30rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
	}

	.menu-item.active {
		border-left: 8rpx solid #007AFF;
	}

	.menu-title {
		font-size: 34rpx;
		font-weight: bold;
		color: #333;
		display: block;
	}

	.menu-desc {
		font-size: 24rpx;
		color: #999;
		margin-top: 6rpx;
	}

	.start-btn {
		color: #007AFF;
		font-size: 28rpx;
		font-weight: bold;
	}

	.disabled {
		opacity: 0.6;
	}

	.footer-manage {
		position: fixed;
		bottom: 60rpx;
		left: 0;
		right: 0;
		text-align: center;
	}

	.footer-manage text {
		font-size: 26rpx;
		color: #999;
		/* 颜色调浅一点，显得高级 */
		padding: 20rpx 40rpx;
		/* 增加点击范围 */
		background: rgba(200, 200, 200, 0.1);
		/* 加个极淡的背景 */
		border-radius: 40rpx;
		transition: all 0.3s;
	}

	.footer-manage text:active {
		background: rgba(0, 122, 255, 0.1);
		color: #007AFF;
	}
</style>