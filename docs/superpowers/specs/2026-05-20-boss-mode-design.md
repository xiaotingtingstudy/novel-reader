# 领导检查模式 (Boss Mode) 设计文档

## 1. 需求概述

### 1.1 目的
创建一个"领导检查模式"，当领导经过时，用户可以一键切换到一个完全模拟 VS Code IDE 开发环境的界面，将小说阅读伪装成代码开发工作，实现"上班摸鱼"的最高境界。

### 1.2 核心需求
- 完全模拟 VS Code 深色主题界面
- 显示完整的项目文件树结构
- 小说内容显示为 TypeScript 代码注释
- 底部显示循环播放的终端编译日志
- 独立于现有代码伪装模式
- 支持多种快捷方式切换

---

## 2. 设计方案

### 2.1 整体布局

```
┌─────────────────────────────────────────────────────────────────┐
│  菜单栏：文件 | 编辑 | 选择 | 视图 | 转到 | 运行 | 终端 | 帮助    │
├─────────────────────────────────────────────────────────────────┤
│  标题栏：novel-reader - [Git: master]                          │
├────────┬────────────────────────────────────────────────────────┤
│        │  [文件标签：chapter-1.ts ×]                            │
│ 文件   ├────────────────────────────────────────────────────────┤
│ 资源   │                                                        │
│ 管理   │  // 小说内容显示为代码注释                              │
│ 器     │  /**                                                  │
│        │   * 第一章：穿越异世界                                 │
│ 📁 src │   *                                                    │
│  ├─chapters  │   * "啊！"                                      │
│  │ ├─chapter-1.ts  │   * 张三睁开眼睛...                     │
│  │ ├─chapter-2.ts  │   */                                     │
│  │ └─chapter-3.ts  │   export class ChapterOne {...}          │
│  ├─utils  │                                                    │
│  ├─models  │                                                    │
│  └─config.ts  │                                                    │
│        │                                                        │
│ 问题   │                                                        │
│ 终端   │                                                        │
│ 输出   │                                                        │
├────────┴────────────────────────────────────────────────────────┤
│  终端：> npm run dev  |  Compiling...  |  ✓ All tests passed    │
├─────────────────────────────────────────────────────────────────┤
│  状态栏：Ln 1, Col 1  UTF-8  TypeScript  main  Spaces: 2  60%   │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 功能模块设计

#### 2.2.1 菜单栏和标题栏
- 完整模拟 VS Code 菜单结构
- 标题栏显示项目名称和 Git 分支
- 纯装饰性，点击无实际功能

#### 2.2.2 文件资源管理器（左侧边栏）
**项目结构：**
```
📁 novel-reader
├── 📁 src
│   ├── 📁 chapters          ← 章节文件夹
│   │   ├── 📄 chapter-1.ts
│   │   ├── 📄 chapter-2.ts
│   │   └── ...
│   ├── 📁 utils            ← 工具函数
│   │   ├── 📄 helper.ts
│   │   └── 📄 parser.ts
│   ├── 📁 models          ← 数据模型
│   ├── 📁 config          ← 配置文件
│   ├── 📄 App.ts
│   └── 📄 main.ts
├── 📄 package.json
├── 📄 tsconfig.json
└── 📄 vite.config.ts
```

**交互：**
- 点击章节文件切换阅读内容
- 当前文件高亮显示
- 文件夹可展开/折叠

#### 2.2.3 编辑器区域（主内容区）
**代码伪装格式：**
```typescript
/**
 * 第一章：穿越的开始
 * 
 * "这...这是哪里？"
 * 张三睁开眼睛，发现自己躺在一个陌生的房间里。
 */

import { Chapter } from '@/models/types';

export class ChapterOne implements Chapter {
  private title: string = "第一章：穿越的开始";
  private content: string;
  
  constructor() {
    this.content = this.loadContent();
  }
}
```

**特点：**
- 章节标题作为注释标题
- 小说正文作为注释内容
- 代码结构使用真实 TypeScript 语法
- 左侧显示行号

#### 2.2.4 终端窗口（底部）
**循环播放内容：**
```
> npm run dev
> VITE v5.0.0  ready in 234 ms
> Compiling src/chapters/chapter-1.ts...
✓ Compilation successful (2.3s)
> Running tests...
✓ All 42 tests passed
```

**功能：**
- 自动循环播放编译日志
- 显示时间戳
- 模拟命令行提示符

#### 2.2.5 状态栏（底部）
```
Ln 1, Col 1  |  UTF-8  |  TypeScript  |  main  |  Spaces: 2  |  60%
```

### 2.3 快捷键设计

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + Shift + L` | 切换领导检查模式 |
| `Ctrl + 数字键` | 快速切换章节 |
| `Escape` | 退出领导检查模式 |
| 双击编辑器 | 退出领导检查模式 |

### 2.4 交互流程

```
进入模式：点击按钮 / Ctrl+Shift+L
       ↓
显示完整 IDE 界面
       ↓
阅读小说（代码注释形式）
       ↓
切换章节（点击文件树）
       ↓
退出模式：Escape / 双击 / 点击按钮
       ↓
返回正常阅读器
```

---

## 3. 技术实现

### 3.1 组件架构

```
BossMode.vue (主组件)
├── MenuBar.vue       ← 菜单栏
├── TitleBar.vue      ← 标题栏
├── Sidebar.vue       ← 侧边栏（文件树）
├── Editor.vue        ← 编辑器区域
├── Terminal.vue      ← 终端窗口
└── StatusBar.vue     ← 状态栏
```

### 3.2 状态管理

| 状态字段 | 类型 | 说明 |
|----------|------|------|
| `isBossMode` | boolean | 是否处于领导检查模式 |
| `currentFile` | string | 当前打开的文件路径 |
| `terminalLines` | string[] | 终端日志内容 |
| `sidebarExpanded` | boolean | 侧边栏是否展开 |

### 3.3 样式设计

**颜色方案（VS Code Dark+ 主题）：**
- 背景色：`#1e1e1e`
- 侧边栏：`#252526`
- 编辑器：`#1e1e1e`
- 文字颜色：`#d4d4d4`
- 注释颜色：`#6a9955`
- 关键字颜色：`#569cd6`
- 字符串颜色：`#ce9178`

---

## 4. 兼容性和边界情况

### 4.1 浏览器兼容性
- 支持 Electron 内嵌浏览器
- 支持现代浏览器（Chrome、Firefox、Edge）

### 4.2 边界情况处理
- 无书籍时显示示例代码
- 章节数量为零时显示提示
- 终端日志为空时显示默认内容

---

## 5. 测试要点

### 5.1 功能测试
- 模式切换功能
- 章节切换功能
- 快捷键响应
- 终端日志循环播放

### 5.2 UI 测试
- 布局正确性
- 颜色一致性
- 响应式适配

---

## 6. 相关文件

- `src/renderer/components/BossMode.vue` - 主组件
- `src/renderer/components/BossMode/MenuBar.vue` - 菜单栏
- `src/renderer/components/BossMode/Sidebar.vue` - 侧边栏
- `src/renderer/components/BossMode/Editor.vue` - 编辑器
- `src/renderer/components/BossMode/Terminal.vue` - 终端
- `src/renderer/components/BossMode/StatusBar.vue` - 状态栏
- `src/renderer/stores/settings.ts` - 状态管理
