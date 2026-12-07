# Line Select on Gutter Click

一个 Obsidian 插件：在编辑器里点击行号选中整行，按住左键上下拖动选中多行。操作方式和 VS Code 类似。

插件没有上架社区插件市场，需要手动安装，见下文“安装”。

## 功能

- **单击行号**：选中这一整行。
- **按住左键拖动**：选中连续多行，往上拖、往下拖都可以。
- **可点击的范围**：行号本身，加上行号左侧的空白。

选区从选中范围第一行的行首开始，到最后一行的行尾结束，不包含最后一行末尾的换行符。

## 前置条件

- Obsidian 1.4.0 或更高版本。
- 打开行号显示：设置 → 编辑器 → 显示 → 显示行号（Show line number）。

行号关着时，插件不做任何事。

## 安装

`main.js` 是构建产物，不在仓库里。先用下面任意一种方式拿到 `main.js`，再放进笔记库。

### 方式一：从 Release 下载

到 [Releases](https://github.com/shenbururen/obsidian-line-select-plugin/releases) 页面下载最新版本的 `main.js` 和 `manifest.json`。

### 方式二：从源码构建

需要 Node.js 和 npm。

```bash
git clone git@github.com:shenbururen/obsidian-line-select-plugin.git
cd obsidian-line-select-plugin
npm install
npm run build
```

构建完成后，项目目录下会生成 `main.js`。

### 放进笔记库

1. 在笔记库（vault）目录下新建文件夹 `.obsidian/plugins/line-select-on-gutter-click/`。
2. 把 `main.js` 和 `manifest.json` 放进这个文件夹。
3. 重启 Obsidian，在“设置 → 第三方插件（Community plugins）”里启用 **Line Select on Gutter Click**。

## 使用

启用后直接生效，没有设置项、命令和快捷键。

几个行为细节：

- 只响应鼠标左键。
- 拖到编辑器可见区域的上方或下方边界以外时，选区最多到可见区域的第一行或最后一行，不会自动滚动。
- 不支持 Shift + 点击扩展选区。
- 实时预览和源码模式都生效。阅读视图里没有编辑器，所以不涉及。

## 开发

```bash
npm install   # 安装依赖
npm run dev   # 监听源码变化并持续构建，带 sourcemap
npm run build # 类型检查后压缩构建，产出 main.js
```

`main.js` 已写进 `.gitignore`，不提交到仓库。

## 实现说明

Obsidian 编辑器基于 CodeMirror 6。插件做的事：

- 用 `registerEditorExtension` 注册一个 CodeMirror 6 的 `ViewPlugin`。
- 在编辑器根节点上监听 `mousedown`。没有用 CodeMirror 6 自带的 `domEventHandlers`，因为它只挂在正文区，行号区是正文的兄弟子树，事件到不了那里。
- 命中判断：鼠标横坐标在正文左缘以左，并且编辑器里存在行号栏。
- 用 `posAtCoords` 把鼠标纵坐标换算成文档行号，横坐标固定取正文左缘以避开行号栏。
- 拖动过程中的 `mousemove` 和 `mouseup` 挂在编辑器所属的 `document` 上，用来兼容 popout 独立窗口。

源码只有一个文件：[`src/main.ts`](src/main.ts)。

## 问题反馈

遇到问题或有建议，请到 [Issues](https://github.com/shenbururen/obsidian-line-select-plugin/issues) 提交。

## 许可证

[MIT](LICENSE)
