import { ConfigEnv, UserConfig, loadEnv } from 'vite';
import { viteMockServe } from 'vite-plugin-mock';
import createVuePlugin from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import svgLoader from 'vite-svg-loader';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

import path from 'path';
// import fs from 'fs';

const CWD = process.cwd();

/**
 * DSL Page Prompts 虚拟模块插件
 * 在开发和打包时将 .dslpage/prompts 目录下的 md 文件注入为虚拟模块
 *
 * 优化策略：
 * - 开发环境：动态读取文件（支持 HMR）
 * - 生产环境：内联到 bundle
 */

/**
 * 获取多页面入口配置
 */
function getMultiPageInput() {
  const input: Record<string, string> = {
    // 主入口页面
    main: path.resolve(__dirname, 'index.html'),
  };

  return input;
}

// https://vitejs.dev/config/
export default ({ mode }: ConfigEnv): UserConfig => {
  const { VITE_BASE_URL } = loadEnv(mode, CWD);

  return {
    base: `${process.env.CDN_URL || ''}${VITE_BASE_URL}`,
    resolve: {
      alias: [
        {
          find: '@',
          replacement: path.resolve(__dirname, './src'),
        },
      ],
    },
    optimizeDeps: {
      exclude: ['@antv/x6'],
      esbuildOptions: {
        // @ts-ignore - esbuild 支持 tsconfigRaw，但类型定义不完整
        tsconfigRaw: {
          compilerOptions: {
            experimentalDecorators: true,
          },
        },
      },
    },
    esbuild: {
      // @ts-ignore - esbuild 支持 tsconfigRaw，但类型定义不完整
      tsconfigRaw: {
        compilerOptions: {
          experimentalDecorators: true,
        },
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          modifyVars: {
            hack: `true; @import (reference) "${path.resolve('src/style/variables.less')}";`,
          },
          math: 'strict',
          javascriptEnabled: true,
        },
      },
    },

    plugins: [
      createVuePlugin(),
      vueJsx(),
      viteMockServe({
        mockPath: 'mock',
        localEnabled: true,
      }),
      svgLoader(),
      nodePolyfills({
        include: ['process'],
        globals: {
          process: true,
        },
      }),
    ],

    // 多页面构建配置
    build: {
      rollupOptions: {
        input: getMultiPageInput(),
        output: {
          // 为每个页面生成独立的chunk
          manualChunks: undefined,
        },
      },
    },

    server: {
      port: 3002,
      host: '0.0.0.0',
      // allowedHosts: ['wakuwaku.com'],
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3000',
          rewrite: (path) => path.replace('/api', ''),
        },
      },
    },
  };
};
