import { EditorSelection } from "@codemirror/state";
import { EditorView, ViewPlugin } from "@codemirror/view";
import { Plugin } from "obsidian";

export default class LineSelectPlugin extends Plugin {
	async onload() {
		this.registerEditorExtension(gutterMouseSelect);
	}
}

/**
 * 在行号区（行号及其左侧空白，即正文左缘以左）按下鼠标时选中整行，拖拽扩展为多行选区。
 * 用 ViewPlugin 把监听挂在编辑器根节点上：CM6 的 domEventHandlers 只挂在正文区，
 * 行号区是它的兄弟子树，事件不会经过那里。仅在"显示行号"开启时生效。
 */
const gutterMouseSelect = ViewPlugin.fromClass(
	class GutterMouseSelect {
		constructor(readonly view: EditorView) {
			view.dom.addEventListener("mousedown", this.onMouseDown);
		}
		destroy() {
			this.view.dom.removeEventListener("mousedown", this.onMouseDown);
		}
		onMouseDown = (event: MouseEvent) => {
			if (event.button !== 0) return;
			const view = this.view;
			// 命中区 = 正文左缘以左，同时覆盖行号和行号左侧空白
			if (event.clientX >= view.contentDOM.getBoundingClientRect().left) return;
			if (!view.dom.querySelector(".cm-gutters .cm-lineNumbers")) return;

			const anchorLine = lineFromY(view, event.clientY);
			if (anchorLine < 0) return;

			// 阻止默认行为，整行选区由这里接管
			event.preventDefault();
			selectLineRange(view, anchorLine, anchorLine);
			view.focus();

			// 拖拽期间的监听挂在编辑器所属 document 上，兼容 popout 独立窗口
			const ownerDoc = view.dom.ownerDocument;
			let lastHead = anchorLine;
			const onMouseMove = (moveEvent: MouseEvent) => {
				const headLine = lineFromY(view, moveEvent.clientY);
				if (headLine >= 0 && headLine !== lastHead) {
					selectLineRange(view, anchorLine, headLine);
					lastHead = headLine;
				}
			};
			const onMouseUp = () => {
				ownerDoc.removeEventListener("mousemove", onMouseMove);
				ownerDoc.removeEventListener("mouseup", onMouseUp);
			};
			ownerDoc.addEventListener("mousemove", onMouseMove);
			ownerDoc.addEventListener("mouseup", onMouseUp);
		};
	},
);

/** 根据鼠标纵向坐标换算所在文档行号，换算失败返回 -1。行号只取决于 y，x 固定取正文左缘以避开 gutter。 */
function lineFromY(view: EditorView, clientY: number): number {
	const scrollRect = view.scrollDOM.getBoundingClientRect();
	const y = Math.min(Math.max(clientY, scrollRect.top + 1), scrollRect.bottom - 1);
	const contentRect = view.contentDOM.getBoundingClientRect();
	const pos = view.posAtCoords({ x: contentRect.left + 2, y });
	if (pos == null || pos < 0) return -1;
	return view.state.doc.lineAt(pos).number;
}

/** 选中 anchorLine..headLine 的整行区间，止于最后一行行尾（不含换行符）。 */
function selectLineRange(view: EditorView, anchorLine: number, headLine: number) {
	const doc = view.state.doc;
	const start = Math.min(anchorLine, headLine);
	const end = Math.max(anchorLine, headLine);
	const from = doc.line(start).from;
	const to = doc.line(end).to;
	const selection =
		anchorLine <= headLine ? EditorSelection.range(from, to) : EditorSelection.range(to, from);
	view.dispatch({ selection });
}
