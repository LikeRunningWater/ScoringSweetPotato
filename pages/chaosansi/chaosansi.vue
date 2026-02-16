<template>
	<view class="container">
		<navbar :title="'打答-第' + (archives.length + 1) + '场'"></navbar>

		<view class="header-card">
			<view class="player-grid">
				<view v-for="(name, i) in players" :key="i" class="player-item" @click="openEditName(i)">
					<view class="p-name">
						<text>{{name}}</text>
						<u-icon name="edit-pen" size="12" color="#ccc" style="margin-left:4rpx"></u-icon>
					</view>
					<text class="p-score" :class="{'danger': currentTotalScores[i] >= 80}">
						{{currentTotalScores[i]}}
					</text>
					<view class="progress-bar">
						<view class="progress-inner"
							:style="{width: Math.min(currentTotalScores[i], 100) + '%', background: currentTotalScores[i] >= 80 ? '#ff5a5f' : '#2979ff'}">
						</view>
					</view>
				</view>
			</view>

			<view class="settle-tool">
				<view class="price-box">
					<text>底分：1分 = </text>
					<input type="digit" v-model="unitPrice" class="price-input" />
					<text>元</text>
				</view>
				<view class="sum-info">本场局数: <text
						style="color:#2979ff;font-weight:bold;margin-left:10rpx;">{{records.length}}</text></view>
			</view>
		</view>

		<scroll-view scroll-y class="history-list">
			<u-divider text="本场得分明细" text-size="20" margin-top="20" margin-bottom="20"></u-divider>
			<view v-for="(item, index) in reversedRecords" :key="'r'+index" class="record-line"
				@click="openEditModal(records.length - 1 - index)">
				<view class="line-left"><text class="round">#{{records.length - index}}</text></view>
				<view class="line-right">
					<view v-for="(s, si) in item.scores" :key="si" class="s-cell" :class="{hasVal: s > 0}">
						{{s > 0 ? s : '0'}}
					</view>
				</view>
				<view @click.stop="removeRecord(records.length - 1 - index)" style="padding: 10rpx;">
					<u-icon name="trash" color="#eee" size="32"></u-icon>
				</view>
			</view>

			<view v-if="archives.length > 0">
				<u-divider text="已完结场次总结" text-size="20" margin-top="40" margin-bottom="20"></u-divider>
				<view v-for="(arc, ai) in reversedArchives" :key="'a'+ai" class="archive-card">
					<view class="arc-header">
						<text>第 {{archives.length - ai}} 场完结</text>
						<text>{{arc.time || ''}}</text>
					</view>
					<view class="arc-body">
						<view v-for="(s, si) in arc.finalScores" :key="si" class="arc-cell">
							<text class="n">{{players[si]}}</text>
							<text class="v"> {{s}} 分</text>
							<text class="wl" :class="arc.winLoss[si] >= 0 ? 'win' : 'loss'">
								{{arc.winLoss[si] >= 0 ? '+' + arc.winLoss[si] : arc.winLoss[si]}}
							</text>
							<text class="money"
								v-if="unitPrice > 0">￥{{(arc.winLoss[si] * unitPrice).toFixed(1)}}</text>
						</view>
					</view>
				</view>
			</view>
			<view style="height: 240rpx;"></view>
		</scroll-view>

		<view class="footer">
			<button class="btn reset-btn" @click="confirmFullReset">全部重置</button>
			<button class="btn add-btn" @click="openAddModal">记一局分数</button>
		</view>

		<u-popup v-model="showModal" mode="bottom" round="24rpx" :zIndex="10099">
			<view class="modal-box">
				<view class="modal-title">{{ editRecordIndex === -1 ? '本局得分录入' : '修改历史记录' }}</view>
				<view class="input-grid">
					<view v-for="(name, i) in players" :key="i" class="input-cell">
						<text class="name">{{name}}</text>
						<input type="number" v-model="tempScores[i]" class="val-input" placeholder="0" />
					</view>
				</view>

				<u-button type="primary" shape="circle" @click="saveRecord" :custom-style="{marginTop: '20rpx'}">
					{{ editRecordIndex === -1 ? '保存本局得分' : '确认修改分数' }}
				</u-button>
				<view class="tip-text">提示：赢家录入 0 或不填即可</view>
			</view>
		</u-popup>

		<u-modal v-model="showEditName" title="修改玩家名称" show-cancel-button @confirm="saveNewName">
			<view class="slot-content" style="padding: 40rpx;">
				<u-input v-model="newName" :border="true" maxlength="5" placeholder="请输入名称"></u-input>
			</view>
		</u-modal>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				players: ['玩家A', '玩家B', '玩家C', '玩家D'],
				unitPrice: 1,
				records: [],
				archives: [],
				showModal: false,
				tempScores: ['', '', '', ''],
				showEditName: false,
				editIdx: 0,
				newName: '',
				editRecordIndex: -1
			}
		},
		computed: {
			currentTotalScores() {
				let res = [0, 0, 0, 0];
				this.records.forEach(r => {
					r.scores.forEach((s, i) => res[i] += (Number(s) || 0));
				});
				return res;
			},
			// 处理大局存档，计算输赢分
			processedArchives() {
				return this.archives.map(arc => {
					const scores = arc.finalScores;
					const sum = scores.reduce((a, b) => a + b, 0);
					// 净输赢算法：(总分 - 自己的分*4)
					const winLoss = scores.map(s => (sum - s) - (s * 3));
					return {
						...arc,
						winLoss
					};
				});
			},
			reversedRecords() {
				return [...this.records].reverse();
			},
			reversedArchives() {
				return [...this.processedArchives].reverse();
			}
		},
		onLoad() {
			this.players = uni.getStorageSync('CSS_PLAYERS') || ['玩家A', '玩家B', '玩家C', '玩家D'];
			this.records = uni.getStorageSync('CSS_RECORDS') || [];
			this.archives = uni.getStorageSync('CSS_ARCHIVES') || [];
			this.unitPrice = uni.getStorageSync('CSS_PRICE') || 1;
		},
		methods: {
			openAddModal() {
				this.editRecordIndex = -1;
				this.tempScores = ['', '', '', ''];
				this.showModal = true;
			},
			openEditModal(index) {
				this.editRecordIndex = index;
				this.tempScores = this.records[index].scores.map(s => s === 0 ? '' : s.toString());
				this.showModal = true;
			},
			saveRecord() {
				const scores = this.tempScores.map(v => Number(v) || 0);
				if (this.editRecordIndex === -1) {
					this.records.push({
						scores,
						time: new Date().toLocaleTimeString('zh-CN', {
							hour12: false,
							hour: '2-digit',
							minute: '2-digit'
						})
					});
				} else {
					this.records[this.editRecordIndex].scores = scores;
				}
				this.saveData();
				this.showModal = false;
				uni.vibrateShort();
				this.checkMatchOver();
			},
			checkMatchOver() {
				const loserIdx = this.currentTotalScores.findIndex(s => s >= 100);
				if (loserIdx !== -1) {
					uni.showModal({
						title: '本场已结束',
						content: `【${this.players[loserIdx]}】有人超过100分了，是否结算？`,
						confirmText: '结算存档',
						success: (res) => {
							if (res.confirm) {
								this.archives.push({
									finalScores: [...this.currentTotalScores],
									time: new Date().toLocaleString('zh-CN', {
										month: '2-digit',
										day: '2-digit',
										hour: '2-digit',
										minute: '2-digit'
									})
								});
								this.records = [];
								this.saveData();
							}
						}
					});
				}
			},
			confirmFullReset() {
				uni.showModal({
					title: '全部重置',
					content: '清空所有存档和当前分数，确定吗？',
					success: (res) => {
						if (res.confirm) {
							this.records = [];
							this.archives = [];
							this.saveData();
						}
					}
				});
			},
			saveData() {
				uni.setStorageSync('CSS_RECORDS', this.records);
				uni.setStorageSync('CSS_ARCHIVES', this.archives);
				uni.setStorageSync('CSS_PRICE', this.unitPrice);
			},
			openEditName(i) {
				this.editIdx = i;
				this.newName = this.players[i];
				this.showEditName = true;
			},
			saveNewName() {
				this.players[this.editIdx] = this.newName;
				uni.setStorageSync('CSS_PLAYERS', this.players);
				this.showEditName = false;
			},
			removeRecord(index) {
				uni.showModal({
					title: '删除记录',
					content: '确定删除这一局分数吗？',
					success: (res) => {
						if (res.confirm) {
							this.records.splice(index, 1);
							this.saveData();
						}
					}
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.container {
		min-height: 100vh;
		background: #f4f6f8;
		display: flex;
		flex-direction: column;
	}

	.header-card {
		background: #fff;
		margin: 20rpx;
		padding: 30rpx;
		border-radius: 24rpx;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

		.player-grid {
			display: flex;
			justify-content: space-between;
			margin-bottom: 30rpx;

			.player-item {
				flex: 1;
				text-align: center;

				.p-name {
					font-size: 22rpx;
					color: #999;
					margin-bottom: 12rpx;
					display: flex;
					align-items: center;
					justify-content: center;
				}

				.p-score {
					font-size: 50rpx;
					font-weight: bold;
					color: #333;
				}

				.danger {
					color: #ff5a5f !important;
				}

				.progress-bar {
					width: 70%;
					height: 8rpx;
					background: #f0f0f0;
					border-radius: 10rpx;
					margin: 10rpx auto;
					overflow: hidden;

					.progress-inner {
						height: 100%;
						transition: all 0.5s;
					}
				}
			}
		}

		.settle-tool {
			border-top: 1px solid #f8f8f8;
			padding-top: 20rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			font-size: 24rpx;
			color: #bbb;

			.price-box {
				display: flex;
				align-items: center;

				.price-input {
					width: 80rpx;
					border-bottom: 2rpx solid #2979ff;
					color: #2979ff;
					text-align: center;
					font-weight: bold;
					border: none;
					background: transparent;
					margin: 0 10rpx;
				}
			}
		}
	}

	.history-list {
		flex: 1;
		padding: 0 20rpx;

		.record-line {
			background: #fff;
			margin-bottom: 6rpx;
			padding: 20rpx;
			border-radius: 12rpx;
			display: flex;
			align-items: center;

			&:active {
				background: #f9f9f9;
			}

			.line-left {
				width: 80rpx;

				.round {
					font-size: 20rpx;
					color: #2979ff;
					font-weight: bold;
				}
			}

			.line-right {
				flex: 1;
				display: flex;

				.s-cell {
					flex: 1;
					text-align: center;
					font-size: 32rpx;
					color: #eee;

					&.hasVal {
						color: #333;
						font-weight: bold;
					}
				}
			}
		}

		.archive-card {
			background: #fff;
			border-left: 8rpx solid #2979ff;
			margin-bottom: 20rpx;
			padding: 24rpx;
			border-radius: 12rpx;

			.arc-header {
				display: flex;
				justify-content: space-between;
				font-size: 20rpx;
				color: #999;
				margin-bottom: 16rpx;
				border-bottom: 1px solid #f8f8f8;
				padding-bottom: 8rpx;
			}

			.arc-body {
				display: flex;

				.arc-cell {
					flex: 1;
					text-align: center;
					border-right: 1px solid #f8f8f8;

					&:last-child {
						border-right: none;
					}

					.n {
						font-size: 20rpx;
						color: #333;
						font-weight: bold;
						display: block;
					}

					.v {
						font-size: 18rpx;
						color: #bbb;
						display: block;
					}

					.wl {
						font-size: 26rpx;
						font-weight: bold;
						display: block;
						margin-top: 6rpx;

						&.win {
							color: #ff5a5f;
						}

						&.loss {
							color: #4cd964;
						}
					}

					.money {
						font-size: 18rpx;
						color: #999;
						display: block;
					}
				}
			}
		}
	}

	.footer {
		position: fixed;
		bottom: 40rpx;
		left: 30rpx;
		right: 30rpx;
		display: flex;
		gap: 20rpx;

		.btn {
			flex: 1;
			height: 100rpx;
			line-height: 100rpx;
			border-radius: 50rpx;
			font-size: 30rpx;
			border: none;
			font-weight: bold;
		}

		.reset-btn {
			background: #fff;
			color: #999;
			box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
		}

		.add-btn {
			background: #2979ff;
			color: #fff;
			box-shadow: 0 8rpx 20rpx rgba(41, 121, 255, 0.3);
		}
	}

	.modal-box {
		padding: 40rpx;
		background: #fff;

		.modal-title {
			font-weight: bold;
			text-align: center;
			margin-bottom: 40rpx;
		}

		.input-grid {
			display: flex;
			gap: 15rpx;
			margin-bottom: 40rpx;

			.input-cell {
				flex: 1;
				background: #f7f8fa;
				padding: 24rpx 10rpx;
				border-radius: 20rpx;
				text-align: center;

				.name {
					font-size: 22rpx;
					color: #999;
					margin-bottom: 8rpx;
					display: block;
				}

				.val-input {
					font-size: 38rpx;
					font-weight: bold;
					color: #2979ff;
				}
			}
		}

		.tip-text {
			text-align: center;
			color: #ccc;
			font-size: 20rpx;
			margin-top: 24rpx;
		}
	}
</style>