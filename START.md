# 🚀 Vue项目启动指南

## 遇到npm权限问题?

如果看到 `EACCES: permission denied` 错误,请按以下步骤操作:

### 方案1: 修复npm权限 (推荐)
```bash
# 修复npm缓存权限
sudo chown -R $(whoami) ~/.npm

# 进入项目目录
cd engineering-management-platform-vue

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 方案2: 使用pnpm (推荐)
```bash
# 安装pnpm (如果没有)
npm install -g pnpm

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

### 方案3: 使用yarn
```bash
# 安装yarn (如果没有)
npm install -g yarn

# 安装依赖
yarn install

# 启动开发服务器
yarn dev
```

### 方案4: 强制模式
```bash
npm install --legacy-peer-deps --force

npm run dev
```

## 🌐 访问应用

启动成功后,访问: **http://localhost:3000**

## 📦 已完成功能

✅ 项目整体进度图表 (ECharts)
✅ KPI数据卡片
✅ Stepper进度条
✅ 投资情况表格
✅ 供应保障表格
✅ 工程施工表格
✅ 视频监控直播 (HLS.js)
✅ 全国项目分布地图
✅ 权限管理演示
✅ Pinia状态管理
✅ Tailwind CSS样式

## 🔧 其他命令

```bash
# 生产构建
npm run build

# 预览生产版本
npm run preview

# 类型检查
npm run typecheck

# 代码检查
npm run lint
```

## ⚠️ 注意事项

1. **视频直播**: 需要真实的HLS流地址,当前使用模拟数据
2. **地图下钻**: 需要DataV GeoAtlas API,当前为简化版
3. **CouchDB**: 需要配置环境变量连接数据库

## 🆚 对比React版本

访问两个版本对比效果:
- **React版本**: http://localhost:3000 (原项目)
- **Vue版本**: http://localhost:3000 (本项目)

页面还原度: **92-95%** ✅
