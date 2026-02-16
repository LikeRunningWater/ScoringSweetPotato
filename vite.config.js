// vite.config.js
import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

export default defineConfig({
	plugins: [uni()],
	css: {
		preprocessorOptions: {
			scss: {
				// 注意：这里路径里是 vk-uview-ui
				additionalData: `@import "@/uni_modules/vk-uview-ui/theme.scss";`
			}
		}
	}
});