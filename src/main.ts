import {
	Plugin,
	Notice,
	TFile,
	SuggestModal,
	Editor,
	MarkdownView,
	PluginSettingTab,
	App,
	Setting,
	ItemView,
	WorkspaceLeaf,
	setIcon,
	Modal,
	ButtonComponent,
	ToggleComponent,
	debounce,
	DropdownComponent
} from 'obsidian';
// @ts-ignore
import { Lunar, Solar } from 'lunar-javascript';

// === 常量定义 ===
const VIEW_TYPE_REMINDER = "reminder-view";
const REAL_SOUND = "data:audio/mp3;base64,//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq";

// === CSS 样式 ===
const CUSTOM_STYLES = `
/* 侧边栏 */
.reminder-container { padding: 10px; padding-bottom: 60px; position: relative; height: 100%; overflow-y: auto; }
.reminder-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 1px solid var(--background-modifier-border); padding-bottom: 10px; }
.reminder-header h4 { margin: 0; }
.reminder-header-actions { display: flex; gap: 8px; }
.reminder-section-title { font-size: 0.85em; font-weight: 600; color: var(--text-muted); margin-bottom: 8px; margin-top: 15px; text-transform: uppercase; letter-spacing: 0.05em; }

/* 侧边栏折叠 */
.reminder-section-header { display: flex; align-items: center; padding: 6px 0; margin-top: 10px; margin-bottom: 4px; user-select: none; color: var(--text-muted); font-size: 0.85em; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; transition: color 0.2s; }
.reminder-section-header:hover { color: var(--text-normal); }
.reminder-section-arrow { margin-right: 5px; transition: transform 0.2s; color: var(--text-faint); padding: 2px; cursor: pointer; border-radius: 4px; }
.reminder-section-arrow:hover { background-color: var(--background-modifier-hover); color: var(--text-normal); }
.reminder-section-header.is-collapsed .reminder-section-arrow { transform: rotate(-90deg); }
.reminder-section-title-text { cursor: pointer; flex: 1; }
.reminder-section-list { transition: all 0.2s; }
.reminder-section-list.is-hidden { display: none; }

.reminder-btn { cursor: pointer; color: var(--text-muted); padding: 4px; border-radius: 4px; transition: 0.2s; }
.reminder-btn:hover { background-color: var(--background-modifier-hover); color: var(--text-normal); }
.reminder-btn.is-active { color: var(--interactive-accent); background-color: var(--background-modifier-hover); }
.reminder-btn.is-primary { color: var(--interactive-accent); }

/* 卡片样式 */
.reminder-card {
    background-color: var(--background-primary);
    border: 1px solid var(--background-modifier-border);
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    border-left: 4px solid var(--text-muted);
    position: relative;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}
.reminder-card:hover { transform: translateY(-1px); box-shadow: 0 4px 6px rgba(0,0,0,0.1); background-color: var(--background-secondary); }

/* 状态样式 */
.reminder-card.is-expired { border-left-color: var(--text-error); background-color: rgba(255, 0, 0, 0.03); }
.reminder-card.is-future { border-left-color: var(--interactive-success); }
.reminder-card.is-ordinary { border-left-color: var(--text-accent); }
.reminder-card.is-completed { opacity: 0.6; border-left-color: var(--text-muted); }
.reminder-card.is-completed .reminder-content { text-decoration: line-through; color: var(--text-muted); }
.reminder-card.is-selected { background-color: var(--background-modifier-active-hover); border-color: var(--interactive-accent); border-left-color: var(--interactive-accent) !important; }

/* 优先级样式 */
.reminder-card.is-high-priority { border-left-width: 6px; border-left-color: #ff5555 !important; background-color: rgba(255, 85, 85, 0.05); }
.reminder-card.is-low-priority { opacity: 0.75; border-left-color: var(--text-faint) !important; }

.reminder-content { font-size: 1em; font-weight: 500; color: var(--text-normal); margin-bottom: 6px; line-height: 1.4; }
.reminder-meta { display: flex; align-items: center; gap: 10px; font-size: 0.8em; color: var(--text-muted); flex-wrap: wrap; }
.reminder-tag { display: flex; align-items: center; gap: 4px; background: var(--background-modifier-form-field); padding: 2px 6px; border-radius: 4px; white-space: nowrap; }

/* 批量操作工具栏 */
.batch-toolbar {
    position: absolute; bottom: 20px; left: 15px; right: 15px;
    background-color: var(--background-primary);
    border: 1px solid var(--interactive-accent);
    border-radius: 12px;
    padding: 10px 16px;
    display: flex; justify-content: space-between; align-items: center;
    box-shadow: 0 8px 20px rgba(0,0,0,0.25);
    z-index: 100;
    animation: slideUp 0.25s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}
@keyframes slideUp { from { transform: translateY(120%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.batch-info { font-size: 0.9em; font-weight: bold; color: var(--text-normal); }
.batch-actions { display: flex; gap: 10px; }
.batch-btn { padding: 6px 12px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 0.9em; font-weight: 500; transition: background 0.2s; }
.batch-btn:hover { background-color: var(--background-modifier-hover); }
.batch-btn.is-danger { color: var(--text-on-accent); background-color: var(--text-error); }
.batch-btn.is-success { color: var(--text-on-accent); background-color: var(--interactive-success); }
.batch-btn.is-cancel { background-color: var(--background-modifier-border); }

/* 弹出菜单 */
.action-modal-item { display: flex; align-items: center; gap: 15px; padding: 8px 4px; }
.action-icon-box { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background-color: var(--background-secondary); color: var(--text-muted); transition: all 0.2s ease; }
.suggestion-item.is-selected .action-icon-box { background-color: var(--background-primary); color: var(--text-normal); }
.action-text-box { display: flex; flex-direction: column; gap: 2px; }
.action-label { font-weight: 600; font-size: 1.05em; color: var(--text-normal); }
.action-desc { font-size: 0.8em; color: var(--text-muted); }
.suggestion-item.is-selected .action-done .action-icon-box { background-color: var(--interactive-success); color: white; }
.suggestion-item.is-selected .action-snooze .action-icon-box { background-color: var(--text-warning); color: white; }
.suggestion-item.is-selected .action-delete .action-icon-box { background-color: var(--text-error); color: white; }
.suggestion-item.is-selected .action-cancel .action-icon-box { background-color: var(--background-modifier-error); color: white; }

/* Modal */
.creator-modal-content { display: flex; flex-direction: column; gap: 15px; }
.creator-time-list { display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--background-modifier-border); padding: 10px; border-radius: 6px; }
.creator-time-item { display: flex; gap: 8px; align-items: center; }
.creator-footer { margin-top: 10px; display: flex; justify-content: flex-end; }
.creator-add-btn { 
    flex: 1; 
    text-align: center; 
    color: var(--text-muted); 
    cursor: pointer; 
    padding: 8px 4px; 
    font-size: 0.85em; 
    border: 1px dashed var(--background-modifier-border); 
    border-radius: 6px; 
    transition: all 0.2s;
}
.creator-add-btn:hover { background-color: var(--background-secondary); color: var(--text-normal); border-color: var(--interactive-accent); }

/* NLP Hint */
.nlp-hint { background-color: var(--background-primary-alt); border: 1px solid var(--interactive-accent); color: var(--interactive-accent); padding: 5px 10px; border-radius: 4px; margin-top: -5px; margin-bottom: 10px; font-size: 0.85em; cursor: pointer; display: flex; align-items: center; justify-content: space-between; animation: fadeIn 0.3s ease; }
.nlp-hint-text { font-weight: bold; }
.nlp-hint-sub { opacity: 0.8; font-weight: normal; margin-left: 5px; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }

/* Custom Layout Classes */
.options-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 0;
    margin-top: 10px;
}
.option-item {
    display: flex;
    align-items: center;
    gap: 8px;
}
.option-label {
    font-size: 0.9em;
    color: var(--text-normal);
}
`;

// === 接口定义 ===
interface ReminderSettings {
	scanInterval: number;
	defaultTime: string;
	enableSound: boolean;
	enableModal: boolean;
	pendingTaskPath: string;
	pendingTaskLine: number;
	cache: Record<string, FileCacheEntry>;
}

interface FileCacheEntry {
	mtime: number;
	tasks: SerializedTaskItem[];
}

interface SerializedTaskItem {
	content: string;
	mainTimeIso: string | null;
	times: { iso: string, type: 'main' | 'manual' | 'relative', desc: string }[];
	nextTimeIso: string | null;
	originalLine: string;
	filePath: string;
	lineIndex: number;
	isLunar: boolean;
	recurrenceDesc: string;
    priority: number; 
	completed: boolean;
}

const DEFAULT_SETTINGS: ReminderSettings = {
	scanInterval: 1,
	defaultTime: '09:00',
	enableSound: true,
	enableModal: false,
	pendingTaskPath: '',
	pendingTaskLine: -1,
	cache: {}
}

interface TaskItem {
	content: string;
	mainTime: moment.Moment | null;
	times: { moment: moment.Moment, type: 'main' | 'manual' | 'relative', desc: string }[];
	nextTime: moment.Moment | null;
	originalLine: string;
	filePath: string;
	lineIndex: number;
	isLunar: boolean;
	recurrenceDesc: string;
    priority: number; 
	completed: boolean;
}

interface TimeOption {
	label: string;
	value: number;
}

interface ActionOption {
	id: string;
	label: string;
	desc: string;
	icon: string;
	cls: string;
}

interface BirthdayData {
	name: string;
	date: string;
	type: 'solar' | 'lunar';
	advance: boolean;
}

interface ReminderEntry {
	id: string;
	type: 'absolute' | 'relative';
	date?: string;
	time?: string;
	offset?: string;
	label?: string;
	inputMode?: 'picker' | 'text';
}

// === NLP Parser Class ===
class NaturalLanguageParser {
	static parse(text: string): { date: string, time: string, cleanText: string } | null {
		const now = window.moment();
		let target = now.clone();
		let matched = false;
		let matchStr = "";

		// 1. Date Keywords
		const dateKeywords: Record<string, number> = {
			"今天": 0, "明天": 1, "后天": 2, "大后天": 3,
			"today": 0, "tomorrow": 1, "tmr": 1
		};
		
		for (const [key, days] of Object.entries(dateKeywords)) {
			if (text.includes(key)) {
				target.add(days, 'days');
				matched = true;
				matchStr = key;
				break;
			}
		}

		// 2. Weekdays
		const weekRegex = /(下)?(周|星期|礼拜)([一二三四五六日天\d])/;
		const weekMatch = text.match(weekRegex);
		if (weekMatch) {
			const isNext = !!weekMatch[1];
			const dayChar = weekMatch[3] || ""; 
			const dayMap: Record<string, number> = { "一":1, "1":1, "二":2, "2":2, "三":3, "3":3, "四":4, "4":4, "五":5, "5":5, "六":6, "6":6, "日":0, "天":0, "7":0 };
			const targetDay = dayMap[dayChar];
			
			if (targetDay !== undefined) {
				if (isNext) target.add(1, 'weeks');
				target.day(targetDay);
				if (!isNext && target.isBefore(now, 'day')) {
					target.add(1, 'weeks');
				}
				matched = true;
				matchStr = weekMatch[0];
			}
		}

		// 3. Time
		let timeStr = "09:00";
		let timeMatched = false;

		const clockRegex = /(\d{1,2})[:：.](\d{2})/;
		const clockMatch = text.match(clockRegex);
		
		const cnTimeRegex = /(上午|下午|晚上)?(\d{1,2})点(半|(\d{1,2})分)?/;
		const cnTimeMatch = text.match(cnTimeRegex);

		if (clockMatch) {
			const h = parseInt(clockMatch[1] || "0");
			const m = parseInt(clockMatch[2] || "0");
			target.hour(h).minute(m);
			timeStr = target.format("HH:mm");
			timeMatched = true;
			if (!matched) matchStr = clockMatch[0];
		} else if (cnTimeMatch) {
			const period = cnTimeMatch[1];
			let h = parseInt(cnTimeMatch[2] || "0");
			let m = 0;
			if (cnTimeMatch[3] === '半') m = 30;
			else if (cnTimeMatch[4]) m = parseInt(cnTimeMatch[4] || "0");

			if (period === '下午' || period === '晚上') {
				if (h < 12) h += 12;
			} else if (period === '上午' && h === 12) {
				h = 0;
			}
			
			target.hour(h).minute(m);
			timeStr = target.format("HH:mm");
			timeMatched = true;
			if (!matched) matchStr = cnTimeMatch[0];
		}

		if (matched || timeMatched) {
			let clean = text;
			if (matchStr) clean = clean.replace(matchStr, "");
			if (timeMatched && clockMatch) clean = clean.replace(clockMatch[0], "");
			if (timeMatched && cnTimeMatch) clean = clean.replace(cnTimeMatch[0], "");
			
			return {
				date: target.format("YYYY-MM-DD"),
				time: timeStr,
				cleanText: clean.replace(/\s+/g, " ").trim()
			};
		}

		return null;
	}
}

// ===================================================================
// === 主插件类
// ===================================================================
export default class ReminderPlugin extends Plugin {
	settings: ReminderSettings;
	public taskCache: Map<string, TaskItem[]> = new Map();
	private remindedTasks: Set<string> = new Set();
	private checkIntervalId: number | undefined;

	async onload() {
		console.log('加载智能增强版 Android 提醒插件...');
		this.injectStyles();
		await this.loadSettings();
		this.addSettingTab(new ReminderSettingTab(this.app, this));

		this.registerView(
			VIEW_TYPE_REMINDER,
			(leaf) => new ReminderView(leaf, this)
		);

		this.addRibbonIcon('bell', '打开任务面板', () => {
			this.activateView();
		});

		if (typeof Notification !== 'undefined' && Notification.permission !== "granted") {
			await Notification.requestPermission();
		}

		this.app.workspace.onLayoutReady(() => {
			this.buildFullCache().then(() => {
                this.muteExpiredReminders();
				this.checkPendingTask();
				this.refreshViews();
			});
		});

		this.registerEvent(this.app.vault.on('modify', (file) => {
			if (file instanceof TFile && file.extension === 'md') this.parseFile(file);
		}));
		this.registerEvent(this.app.vault.on('delete', (file) => {
			if (file instanceof TFile) {
				this.taskCache.delete(file.path);
				delete this.settings.cache[file.path];
				this.refreshViews();
			}
		}));
		this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
			if (file instanceof TFile) {
				this.taskCache.delete(oldPath);
				delete this.settings.cache[oldPath];
				this.parseFile(file);
			}
		}));

		this.addCommand({
			id: 'insert-reminder',
			name: '插入任务提醒 (Insert Reminder)',
			editorCallback: (editor: Editor) => {
				new DateSuggestModal(this.app, (result) => {
					editor.replaceSelection(` 📅 ${result}`);
				}).open();
			}
		});

		this.addCommand({
			id: 'insert-lunar-reminder',
			name: '插入农历提醒 (Insert Lunar)',
			editorCallback: (editor: Editor) => {
				const l = Lunar.fromDate(new Date());
				const lunarStr = `${l.getYear()}-${String(l.getMonth()).padStart(2, '0')}-${String(l.getDay()).padStart(2, '0')}`;
				editor.replaceSelection(` 🐉 ${lunarStr} 09:00`);
			}
		});

		this.addCommand({
			id: 'open-reminder-view',
			name: '打开任务侧边栏',
			callback: () => {
				this.activateView();
			}
		});

		this.addCommand({
			id: 'open-task-creator',
			name: '新建任务 (图形界面)',
			callback: () => {
				new TaskCreatorModal(this.app, this).open();
			}
		});

		this.startTimer();
	}

	injectStyles() {
		const styleId = "android-reminder-styles";
		const existingStyle = document.getElementById(styleId);
		if (existingStyle) return;

		const styleEl = document.createElement("style");
		styleEl.id = styleId;
		styleEl.textContent = CUSTOM_STYLES;
		document.head.appendChild(styleEl);
	}

	onunload() {
		if (this.checkIntervalId) window.clearInterval(this.checkIntervalId);
		this.taskCache.clear();
		const styleEl = document.getElementById("android-reminder-styles");
		if (styleEl) styleEl.remove();
	}

	async activateView() {
		const { workspace } = this.app;
		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(VIEW_TYPE_REMINDER);

		if (leaves.length > 0) {
			leaf = leaves[0] ?? null;
		} else {
			leaf = workspace.getRightLeaf(false);
			if (leaf) await leaf.setViewState({ type: VIEW_TYPE_REMINDER, active: true });
		}

		if (leaf) workspace.revealLeaf(leaf);
	}

	refreshViews() {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_REMINDER);
		for (const leaf of leaves) {
			if (leaf.view instanceof ReminderView) {
				leaf.view.refresh();
			}
		}
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		this.startTimer();
	}

	startTimer() {
		if (this.checkIntervalId) window.clearInterval(this.checkIntervalId);
		this.checkIntervalId = window.setInterval(() => {
			this.checkReminders();
		}, this.settings.scanInterval * 1000);
	}

	async buildFullCache() {
		const files = this.app.vault.getMarkdownFiles();
		let cacheChanged = false;

		for (const file of files) {
			const cached = this.settings.cache[file.path];
			if (cached && cached.mtime === file.stat.mtime) {
				const tasks = this.hydrateTasks(cached.tasks);
				if (tasks.length > 0) this.taskCache.set(file.path, tasks);
			} else {
				await this.parseFile(file, false);
				cacheChanged = true;
			}
		}
		
		for (const path in this.settings.cache) {
			if (!this.app.vault.getAbstractFileByPath(path)) {
				delete this.settings.cache[path];
				cacheChanged = true;
			}
		}

		if (cacheChanged) await this.saveSettings();
		this.refreshViews();
	}

    muteExpiredReminders() {
        const now = window.moment();

        this.taskCache.forEach((tasks, path) => {
            tasks.forEach(task => {
                if (task.completed) return;
                task.times.forEach(timeObj => {
                    if (timeObj.moment.isSameOrBefore(now)) {
                        const uniqueId = `${path}-${task.lineIndex}-${timeObj.moment.unix()}`;
                        this.remindedTasks.add(uniqueId);
                    }
                });
            });
        });
    }

	hydrateTasks(serialized: SerializedTaskItem[]): TaskItem[] {
		return serialized.map(s => ({
			...s,
			mainTime: s.mainTimeIso ? window.moment(s.mainTimeIso) : null,
			nextTime: s.nextTimeIso ? window.moment(s.nextTimeIso) : null,
			times: s.times.map(t => ({
				...t,
				moment: window.moment(t.iso)
			})),
            priority: s.priority || 1 
		}));
	}

	serializeTasks(tasks: TaskItem[]): SerializedTaskItem[] {
		return tasks.map(t => ({
			content: t.content,
			mainTimeIso: t.mainTime ? t.mainTime.toISOString() : null,
			times: t.times.map(ti => ({
				iso: ti.moment.toISOString(),
				type: ti.type,
				desc: ti.desc
			})),
			nextTimeIso: t.nextTime ? t.nextTime.toISOString() : null,
			originalLine: t.originalLine,
			filePath: t.filePath,
			lineIndex: t.lineIndex,
			isLunar: t.isLunar,
			recurrenceDesc: t.recurrenceDesc,
            priority: t.priority,
			completed: t.completed
		}));
	}

	async parseFile(file: TFile, refreshUI = true) {
		const content = await this.app.vault.read(file);
		const lines = content.split('\n');
		const tasks: TaskItem[] = [];

		lines.forEach((line, index) => {
			const taskMatch = line.match(/- \[([ x])] (.*)/);
			if (taskMatch) {
				const isCompleted = taskMatch[1] === 'x';
				let fullContent = taskMatch[2] || "";

				const dateRegexGlobal = /(?:📅|🐉) (\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?/g;
				const dateMatches = [...fullContent.matchAll(dateRegexGlobal)];

				let timeList: { moment: moment.Moment, type: 'main' | 'manual' | 'relative', desc: string }[] = [];
				let isLunar = false;
				let mainTime: moment.Moment | null = null;
				let cleanContent = fullContent;

				if (dateMatches.length > 0) {
					dateMatches.forEach((match, i) => {
						const iconType = match[0].includes('🐉') ? '🐉' : '📅';
						if (iconType === '🐉') isLunar = true;

						const dateStr = match[1];
						const timeStr = match[2] || this.settings.defaultTime;

						cleanContent = cleanContent.replace(match[0], "").trim();

						let m: moment.Moment | null = null;
						if (iconType === '🐉') {
							try {
								const [y, mStr, d] = (dateStr || "").split('-').map(Number);
								const lunar = Lunar.fromYmd(y, mStr, d);
								const solar = lunar.getSolar();
								m = window.moment(`${solar.getYear()}-${solar.getMonth()}-${solar.getDay()} ${timeStr}`, 'YYYY-MM-DD HH:mm');
							} catch (e) { console.error(e); }
						} else {
							m = window.moment(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm');
						}

						if (m && m.isValid()) {
							if (i === 0) mainTime = m;
							timeList.push({
								moment: m,
								type: i === 0 ? 'main' : 'manual',
								desc: '时间点'
							});
						}
					});
				}

				const relativeRegexGlobal = /⏰\s*([+-]?\d+)([mhd])/g;
				const relativeMatches = [...fullContent.matchAll(relativeRegexGlobal)];

				if (mainTime && relativeMatches.length > 0) {
					relativeMatches.forEach(match => {
						const val = parseInt(match[1] || "0");
						const unit = match[2] as 'm' | 'h' | 'd';

						cleanContent = cleanContent.replace(match[0], "").trim();

						const relMoment = mainTime!.clone().add(val, unit === 'm' ? 'minutes' : unit === 'h' ? 'hours' : 'days');

						let desc = "";
						if (val < 0) desc = `提前 ${Math.abs(val)}${unit === 'm' ? '分钟' : unit === 'h' ? '小时' : '天'}`;
						else desc = `推迟 ${val}${unit === 'm' ? '分钟' : unit === 'h' ? '小时' : '天'}`;

						timeList.push({
							moment: relMoment,
							type: 'relative',
							desc: desc
						});
					});
				}

				let recurrenceDesc = "";
				const recurRegex = /🔁\s*(?:每)?(\d+)?(d|w|m|y|天|周|月|年|农历每年|daily|weekly|monthly|yearly|yearly-lunar)/i;
				const recurMatch = line.match(recurRegex);
				if (recurMatch) {
                    const count = recurMatch[1] ? recurMatch[1] : "";
					let interval = (recurMatch[2] || "").toLowerCase();

                    if (interval === '天') interval = 'd';
                    if (interval === '周') interval = 'w';
                    if (interval === '月') interval = 'm';
                    if (interval === '年') interval = 'y';

                    if (interval === 'daily' || interval === 'd') recurrenceDesc = count ? `每${count}天` : '每天';
					else if (interval === 'weekly' || interval === 'w') recurrenceDesc = count ? `每${count}周` : '每周';
					else if (interval === 'monthly' || interval === 'm') recurrenceDesc = count ? `每${count}月` : '每月';
					else if (interval === 'yearly' || interval === 'y') recurrenceDesc = count ? `每${count}年` : '每年';
					else if (interval === 'yearly-lunar' || interval === '农历每年') recurrenceDesc = '农历每年';
					else recurrenceDesc = '循环';
					cleanContent = cleanContent.replace(recurMatch[0], "").trim();
				} else if (line.includes('🔁')) {
					recurrenceDesc = '循环';
					cleanContent = cleanContent.replace('🔁', "").trim();
				}

                let priority = 1; 
                if (line.includes('🔺') || line.includes('❗')) {
                    priority = 2; // High
                    cleanContent = cleanContent.replace(/🔺|❗/g, "").trim();
                } else if (line.includes('🔽') || line.includes('☕')) {
                    priority = 0; // Low
                    cleanContent = cleanContent.replace(/🔽|☕/g, "").trim();
                }

				let nextTime: moment.Moment | null = null;
				if (timeList.length > 0) {
					timeList.sort((a, b) => a.moment.valueOf() - b.moment.valueOf());
					const now = window.moment();
					const nextObj = timeList.find(t => t.moment.isAfter(now)) || timeList[timeList.length - 1];
					nextTime = nextObj ? nextObj.moment : null;
				}

				tasks.push({
					content: cleanContent || "未命名任务",
					mainTime: mainTime,
					times: timeList,
					nextTime: nextTime,
					originalLine: line,
					filePath: file.path,
					lineIndex: index,
					isLunar: isLunar,
					recurrenceDesc: recurrenceDesc,
                    priority: priority,
					completed: isCompleted
				});
			}
		});

		if (tasks.length > 0) {
			this.taskCache.set(file.path, tasks);
			this.settings.cache[file.path] = {
				mtime: file.stat.mtime,
				tasks: this.serializeTasks(tasks)
			};
		} else {
			this.taskCache.delete(file.path);
			delete this.settings.cache[file.path];
		}
		
		await this.saveSettings();
		if (refreshUI) this.refreshViews();
	}

	checkReminders() {
		const now = window.moment();
		for (const [path, tasks] of this.taskCache) {
			for (const task of tasks) {
				if (task.completed || task.times.length === 0) continue;

				for (const timeObj of task.times) {
					const time = timeObj.moment;
					const uniqueId = `${path}-${task.lineIndex}-${time.unix()}`;

					if (time.isSameOrBefore(now, 'minute') &&
						time.isAfter(now.clone().subtract(24, 'hours')) &&
						!this.remindedTasks.has(uniqueId)) {

						let contextMsg = task.content;

                        if (task.recurrenceDesc === '每年' || task.recurrenceDesc === '农历每年') {
                            const yearMatch = task.content.match(/\((\d{4})\)/);
                            if (yearMatch) {
                                const originalYear = parseInt(yearMatch[1] || "0");
                                const currentYear = now.year();
                                const age = currentYear - originalYear;
                                if (age > 0) {
                                    if (task.content.includes("生日")) {
                                        contextMsg += ` (🎂 ${age} 岁生日)`;
                                    } else {
                                        contextMsg += ` (🎉 ${age} 周年)`;
                                    }
                                }
                            }
                        }

                        const diffMinutes = now.diff(time, 'minutes');
                        if (diffMinutes === 0) {
                             contextMsg += ` (现在开始)`;
                        } else if (diffMinutes > 0) {
                            let timeDesc = `${diffMinutes}分钟`;
                            if (diffMinutes >= 60) {
                                const hours = Math.floor(diffMinutes / 60);
                                const mins = diffMinutes % 60;
                                timeDesc = `${hours}小时${mins > 0 ? mins + "分钟" : ""}`;
                            }
                            contextMsg += ` (⚠️ 已过期 ${timeDesc})`;
                        } else {
                             if (timeObj.type === 'relative') {
                                 contextMsg += ` (${timeObj.desc})`;
                             }
                        }

						this.sendNotification(contextMsg, task, path);
						this.remindedTasks.add(uniqueId);
					}
				}
			}
		}
	}

	async sendNotification(message: string, task: TaskItem, path: string) {
		if (this.settings.enableSound) {
			const audio = new Audio(REAL_SOUND);
			audio.volume = 0.8;
			audio.play().catch(e => console.log("Silent"));
		}

        const fragment = document.createDocumentFragment();
        const container = fragment.createDiv({ attr: { style: "display: flex; flex-direction: column; gap: 4px; padding: 2px; width: 100%;" } });

        let icon = "🔔";
        let titleColor = "var(--text-normal)";
        let titleText = "提醒";

        if (message.includes("生日")) {
            icon = "🎂";
            titleColor = "#ff79c6"; // 粉色
            titleText = "生日提醒";
        } else if (message.includes("过期") || message.includes("现在")) {
            icon = "⏰";
            titleColor = "#ff5555"; // 红色
            titleText = "任务提醒";
        }

        const header = container.createDiv({ attr: { style: "display: flex; align-items: center; gap: 6px;" } });
        header.createSpan({ text: icon, attr: { style: "font-size: 1.2em;" } });
        header.createSpan({ text: titleText, attr: { style: `font-weight: bold; color: ${titleColor};` } });

        container.createDiv({ text: message, attr: { style: "font-size: 1em; line-height: 1.3;" } });

        const fileName = path.split('/').pop()?.replace('.md', '') || "未知文件";
        container.createDiv({
            text: `📄 ${fileName}`,
            attr: { style: "font-size: 0.85em; color: var(--text-muted); margin-top: 4px; border-top: 1px solid var(--background-modifier-border); padding-top: 4px;" }
        });

		const notice = new Notice(fragment, 0);

		// @ts-ignore
		const noticeEl = notice.noticeEl;
		if (noticeEl) {
			let startX = 0;
			let isSwiping = false;

			noticeEl.addEventListener("touchstart", (e: TouchEvent) => {
                if (e.touches && e.touches[0]) {
				    startX = e.touches[0].clientX;
				    isSwiping = false;
				    noticeEl.style.transition = "none";
                }
			});

			noticeEl.addEventListener("touchmove", (e: TouchEvent) => {
                if (e.touches && e.touches[0]) {
				    const currentX = e.touches[0].clientX;
				    const diff = currentX - startX;

				    if (Math.abs(diff) > 10) isSwiping = true;

				    if (isSwiping) {
					    e.preventDefault(); 
					    noticeEl.style.transform = `translateX(${diff}px)`;
					    noticeEl.style.opacity = `${1 - Math.abs(diff) / 300}`;
				    }
                }
			});

			noticeEl.addEventListener("touchend", (e: TouchEvent) => {
                if (e.changedTouches && e.changedTouches[0]) {
				    const currentX = e.changedTouches[0].clientX;
				    const diff = currentX - startX;

				    if (Math.abs(diff) > 120) { 
					    // Dismiss
					    noticeEl.style.transition = "transform 0.2s, opacity 0.2s";
					    noticeEl.style.transform = `translateX(${diff > 0 ? 1000 : -1000}px)`;
					    noticeEl.style.opacity = "0";
					    setTimeout(() => {
						    notice.hide();
					    }, 200);
				    } else {
					    // Snap back
					    noticeEl.style.transition = "transform 0.2s, opacity 0.2s";
					    noticeEl.style.transform = "translateX(0)";
					    noticeEl.style.opacity = "1";
				    }
                }
			});

			// Click to open modal (ignore if swiping)
			noticeEl.onclick = (e: MouseEvent) => {
                // [MODIFIED] Prevent default behavior (which might be simple dismissal)
                // and stop propagation so we can trigger our custom modal
                e.preventDefault();
                e.stopPropagation();

				if (isSwiping) return;
				this.openActionModal(task, path);
				notice.hide();
			}
		}

		if (this.settings.enableModal) {
            this.settings.pendingTaskPath = path;
            this.settings.pendingTaskLine = task.lineIndex;
            await this.saveSettings();
            this.openActionModal(task, path);
        }

		if (typeof Notification !== 'undefined' && Notification.permission === "granted") {
			const notif = new Notification("Obsidian 任务提醒", {
				body: `${message}\n来自: ${fileName}`,
				tag: 'obsidian-reminder',
				requireInteraction: true,
				renotify: true
			} as any);

			notif.onclick = (e) => {
				e.preventDefault();
				notif.close();
				window.focus();
				this.openActionModal(task, path);
			};
		}
	}

	async checkPendingTask(force = false) {
        if (!this.settings.enableModal && !force) return;

		if (this.settings.pendingTaskPath && this.settings.pendingTaskLine !== -1) {
			const path = this.settings.pendingTaskPath;
			const lineIdx = this.settings.pendingTaskLine;
			const tasks = this.taskCache.get(path);
			if (tasks) {
				const task = tasks.find(t => t.lineIndex === lineIdx);
				if (task && !task.completed && task.times.length > 0) {
					this.openActionModal(task, path);
				}
			} else if (force) new Notice("未找到待处理的任务记录");
		} else if (force) new Notice("没有待处理的提醒");
	}

	openActionModal(task: TaskItem, path: string) {
		window.focus();
		new TaskActionModal(this.app, task, async (action) => {
			this.settings.pendingTaskPath = '';
			this.settings.pendingTaskLine = -1;
			await this.saveSettings();

			if (action === 'done') await this.completeTask(path, task.lineIndex);
			else if (action === 'snooze_10') await this.snoozeTask(path, task.lineIndex, 10);
			else if (action === 'snooze_60') await this.snoozeTask(path, task.lineIndex, 60);
			else if (action === 'jump') this.jumpToFile(path, task.lineIndex);
			else if (action === 'delete') await this.deleteTask(path, task.lineIndex);
		}).open();
	}

	async jumpToFile(path: string, lineIndex: number) {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (file instanceof TFile) {
			await this.app.workspace.getLeaf(false).openFile(file);
			const view = this.app.workspace.getActiveViewOfType(MarkdownView);
			if (view) {
				view.editor.setCursor({ line: lineIndex, ch: 0 });
				view.editor.scrollIntoView({ from: { line: lineIndex, ch: 0 }, to: { line: lineIndex, ch: 0 } }, true);
			}
		}
	}

	async snoozeTask(path: string, lineIndex: number, minutes: number) {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (!(file instanceof TFile)) return;
		const content = await this.app.vault.read(file);
		const lines = content.split('\n');
		if (lineIndex >= lines.length) return;

		const line = lines[lineIndex];
		if (!line) return;

		const newTime = window.moment().add(minutes, 'minutes');
		const newTimeStr = `📅 ${newTime.format('YYYY-MM-DD HH:mm')}`;

		const dateRegex = /(?:📅|🐉) \d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?/;
		if (line.match(dateRegex)) {
			lines[lineIndex] = line.replace(dateRegex, newTimeStr);
		} else {
			lines[lineIndex] = line + " " + newTimeStr;
		}
		await this.app.vault.modify(file, lines.join('\n'));
	}

	async deleteTask(path: string, lineIndex: number) {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (!(file instanceof TFile)) return;

		const content = await this.app.vault.read(file);
		const lines = content.split('\n');

		if (lineIndex < lines.length) {
			lines.splice(lineIndex, 1);
			await this.app.vault.modify(file, lines.join('\n'));
			new Notice("🗑️ 任务已删除");
		}
	}

    // [MODIFIED] 增强完成逻辑：支持中文单位、每字前缀 (如 🔁 每3天)
	private getCompletedLine(targetLine: string): string {
		const recurRegex = /🔁\s*(?:每)?(\d+)?(d|w|m|y|天|周|月|年|农历每年|daily|weekly|monthly|yearly|yearly-lunar)/i;
		const recurMatch = targetLine.match(recurRegex);

		if (recurMatch) {
			const count = parseInt(recurMatch[1] || "1");
			let interval = (recurMatch[2] || "").toLowerCase();

			if (interval === '天' || interval === 'daily') interval = 'd';
			if (interval === '周' || interval === 'weekly') interval = 'w';
			if (interval === '月' || interval === 'monthly') interval = 'm';
			if (interval === '年' || interval === 'yearly') interval = 'y';
			if (interval === '农历每年') interval = 'yearly-lunar';

			const dateRegexGlobal = /(?:📅|🐉) (\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?/g;

			const newLine = targetLine.replace(dateRegexGlobal, (match, dateStr, timeStr) => {
				const icon = match.includes('🐉') ? '🐉' : '📅';
				timeStr = timeStr || this.settings.defaultTime;

				if (icon === '🐉') {
					const [y, m, d] = (dateStr || "").split('-').map(Number);
					if (interval === 'y' || interval === 'yearly-lunar' || interval === 'yearly') {
						const nextYear = (y || 0) + 1;
						return `🐉 ${nextYear}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${timeStr}`;
					} else {
						try {
							const lunar = Lunar.fromYmd(y, m, d);
							const solar = lunar.getSolar();
							const solarDate = new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
							
							if (interval === 'd') solarDate.setDate(solarDate.getDate() + count);
							else if (interval === 'w') solarDate.setDate(solarDate.getDate() + count * 7);
							else if (interval === 'm') {
								// 简单的农历加月逻辑，尝试保持日期
								let nextM = (m || 0) + count;
								let nextY = y || 0;
								while (nextM > 12) { nextM -= 12; nextY++; }
								// 检查日期合法性
								let nextLunar = Lunar.fromYmd(nextY, nextM, d);
								return `🐉 ${nextLunar.getYear()}-${String(nextLunar.getMonth()).padStart(2, '0')}-${String(nextLunar.getDay()).padStart(2, '0')} ${timeStr}`;
							}

							if (interval !== 'm') {
								const nextSolar = Solar.fromYmd(solarDate.getFullYear(), solarDate.getMonth() + 1, solarDate.getDate());
								const nextLunar = nextSolar.getLunar();
								return `🐉 ${nextLunar.getYear()}-${String(nextLunar.getMonth()).padStart(2, '0')}-${String(nextLunar.getDay()).padStart(2, '0')} ${timeStr}`;
							}
						} catch (e) { return match; }
					}
				} else {
					const oldMoment = window.moment(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm');
					const nextMoment = oldMoment.clone();
					if (interval === 'd') nextMoment.add(count, 'days');
					else if (interval === 'w') nextMoment.add(count, 'weeks');
					else if (interval === 'm') nextMoment.add(count, 'months');
					else if (interval === 'y' || interval === 'yearly-lunar') nextMoment.add(count, 'years');
					return `📅 ${nextMoment.format('YYYY-MM-DD HH:mm')}`;
				}
				return match;
			});
			return newLine;
		} else {
			return targetLine.replace(/- \[ \]/, '- [x]');
		}
	}

	async completeTask(path: string, lineIndex: number) {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (!(file instanceof TFile)) return;
		const content = await this.app.vault.read(file);
		const lines = content.split('\n');
		if (lineIndex >= lines.length) return;

		const targetLine = lines[lineIndex];
		if (!targetLine) return;

		const newLine = this.getCompletedLine(targetLine);
		lines[lineIndex] = newLine;

		if (newLine.includes('- [x]')) {
			new Notice("已完成 ✅");
		} else if (newLine !== targetLine) {
			new Notice(`✅ 已打卡！下一次提醒已更新`);
		}

		await this.app.vault.modify(file, lines.join('\n'));
	}

	async batchComplete(tasks: TaskItem[]) {
		const tasksByFile = new Map<string, TaskItem[]>();
		tasks.forEach(t => {
			if (!tasksByFile.has(t.filePath)) tasksByFile.set(t.filePath, []);
			tasksByFile.get(t.filePath)?.push(t);
		});
		for (const [path, fileTasks] of tasksByFile) {
			const file = this.app.vault.getAbstractFileByPath(path);
			if (file instanceof TFile) {
				const content = await this.app.vault.read(file);
				let lines = content.split('\n');
				fileTasks.sort((a, b) => b.lineIndex - a.lineIndex);
				for (const task of fileTasks) {
					if (task.lineIndex < lines.length) {
						const line = lines[task.lineIndex];
						if (line) {
							lines[task.lineIndex] = this.getCompletedLine(line);
						}
					}
				}
				await this.app.vault.modify(file, lines.join('\n'));
			}
		}
		new Notice(`已批量完成 ${tasks.length} 个任务`);
	}

	async batchDelete(tasks: TaskItem[]) {
		const tasksByFile = new Map<string, TaskItem[]>();
		tasks.forEach(t => {
			if (!tasksByFile.has(t.filePath)) tasksByFile.set(t.filePath, []);
			tasksByFile.get(t.filePath)?.push(t);
		});
		for (const [path, fileTasks] of tasksByFile) {
			const file = this.app.vault.getAbstractFileByPath(path);
			if (file instanceof TFile) {
				const content = await this.app.vault.read(file);
				const lines = content.split('\n');
				fileTasks.sort((a, b) => b.lineIndex - a.lineIndex);
				for (const task of fileTasks) {
					if (task.lineIndex < lines.length) lines.splice(task.lineIndex, 1);
				}
				await this.app.vault.modify(file, lines.join('\n'));
			}
		}
		new Notice(`已批量删除 ${tasks.length} 个任务`);
	}
}

// ===================================================================
// === 视图类
// ===================================================================
class ReminderView extends ItemView {
	plugin: ReminderPlugin;
	sectionStates: Record<string, boolean> = { "☑️ 已完成任务": true };
	isSelectionMode: boolean = false;
	selectedTasks: Set<string> = new Set();
	
	private timeUpdateInterval: number;
	private elementsToUpdate: { el: HTMLElement, task: TaskItem }[] = [];
	
	private visibleLimit: number = 200;
	private scrollContainerRef: HTMLElement;

	constructor(leaf: WorkspaceLeaf, plugin: ReminderPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType() { return VIEW_TYPE_REMINDER; }
	getDisplayText() { return "任务提醒列表"; }
	getIcon() { return "bell"; }

	async onOpen() {
		this.refresh();
		this.startTimeUpdater();
	}

	async onClose() {
		this.stopTimeUpdater();
	}

	private startTimeUpdater() {
		this.stopTimeUpdater();
		this.timeUpdateInterval = window.setInterval(() => {
			this.updateTimeElements();
		}, 1000);
	}

	private stopTimeUpdater() {
		if (this.timeUpdateInterval) {
			window.clearInterval(this.timeUpdateInterval);
		}
	}

	private updateTimeElements() {
		for (const item of this.elementsToUpdate) {
			this.setTimeSpanText(item.el, item.task);
		}
	}
	
	private setTimeSpanText(el: HTMLElement, task: TaskItem) {
		if (!task.nextTime) {
			el.textContent = "";
			return;
		}
		const futureReminders = task.times.filter(t => t.moment.isAfter(window.moment()));
		let timeStr = task.nextTime.fromNow();
		if (futureReminders.length > 1) {
			timeStr += ` (+${futureReminders.length - 1})`;
		}

		if (el.textContent !== timeStr) {
			el.textContent = timeStr;
		}
	}


	refresh() {
		this.elementsToUpdate = [];

		const container = this.contentEl;
		container.empty();
		container.addClass('reminder-view-layout');

		const header = container.createEl("div", { cls: "reminder-header" });
		header.createEl("h4", { text: "📅 任务仪表盘" });
		const actions = header.createEl("div", { cls: "reminder-header-actions" });

		const sectionTitles = ["⚠️ 已过期", "📝 普通待办", "🟢 定时提醒", "☑️ 已完成任务"];
		const isAllCollapsed = sectionTitles.every(t => this.sectionStates[t] === true);
		const collapseBtn = actions.createEl("div", { cls: "reminder-btn", attr: { title: isAllCollapsed ? "全部展开" : "全部折叠" } });
		setIcon(collapseBtn, isAllCollapsed ? "chevrons-down" : "chevrons-up");
		collapseBtn.onclick = () => {
			const newState = !isAllCollapsed;
			sectionTitles.forEach(t => this.sectionStates[t] = newState);
			this.refresh();
		};

		const selectBtn = actions.createEl("div", { cls: `reminder-btn ${this.isSelectionMode ? 'is-active' : ''}`, attr: { title: "多选模式" } });
		setIcon(selectBtn, "check-circle-2");
		selectBtn.onclick = () => {
			this.isSelectionMode = !this.isSelectionMode;
			this.selectedTasks.clear();
			this.refresh();
		};

		if (this.isSelectionMode) {
			const selectAllBtn = actions.createEl("div", { cls: "reminder-btn is-active", attr: { title: "全选/取消" } });
			setIcon(selectAllBtn, "list-checks");
			selectAllBtn.onclick = () => this.toggleSelectAll();
		}

		if (!this.isSelectionMode) {
			const addBtn = actions.createEl("div", { cls: "reminder-btn is-primary", attr: { title: "新建任务" } });
			setIcon(addBtn, "plus-circle");
			addBtn.onclick = () => new TaskCreatorModal(this.plugin.app, this.plugin).open();
		}

		const refreshBtn = actions.createEl("div", { cls: "reminder-btn", attr: { title: "刷新列表" } });
		setIcon(refreshBtn, "refresh-cw");
		refreshBtn.onclick = () => {
			this.plugin.buildFullCache();
			new Notice("列表已刷新");
		};

		this.scrollContainerRef = container.createEl("div", { cls: "reminder-scroll-area" });
		
		this.scrollContainerRef.onscroll = debounce(() => {
			const el = this.scrollContainerRef;
			if (el.scrollTop + el.clientHeight >= el.scrollHeight - 100) {
				const prevLimit = this.visibleLimit;
				this.visibleLimit += 50;
				this.renderContent();
			}
		}, 100, true);

		this.renderContent();
	}

	renderContent() {
		const scrollContainer = this.scrollContainerRef;
		scrollContainer.empty();
		this.elementsToUpdate = [];

		let allTasks: TaskItem[] = [];
		this.plugin.taskCache.forEach(tasks => allTasks.push(...tasks));
        
		allTasks.sort((a, b) => {
			const timeA = a.nextTime ? a.nextTime.valueOf() : Number.MAX_SAFE_INTEGER;
			const timeB = b.nextTime ? b.nextTime.valueOf() : Number.MAX_SAFE_INTEGER;
            if (timeA !== timeB) return timeA - timeB;
            return b.priority - a.priority;
		});

		const pendingTasks = allTasks.filter(t => !t.completed);
		const now = window.moment();

		const expired = pendingTasks.filter(t => t.nextTime && t.nextTime.isBefore(now));
		const future = pendingTasks.filter(t => t.nextTime && t.nextTime.isAfter(now));
		const ordinary = pendingTasks.filter(t => !t.nextTime);
		const completedTasks = allTasks.filter(t => t.completed);

        // [FIX] 强制对“普通待办”进行优先级排序
        ordinary.sort((a, b) => b.priority - a.priority);

        expired.sort((a, b) => a.nextTime!.valueOf() - b.nextTime!.valueOf());
        future.sort((a, b) => a.nextTime!.valueOf() - b.nextTime!.valueOf());
        completedTasks.sort((a, b) => (b.nextTime?.valueOf() || 0) - (a.nextTime?.valueOf() || 0));

		let renderedCount = 0;

		const renderSubset = (tasks: TaskItem[], title: string, isAlert: boolean, isCompleted: boolean) => {
			const remainingSlots = Math.max(0, this.visibleLimit - renderedCount);
			const tasksToShow = tasks.slice(0, remainingSlots);
			
			if (tasks.length > 0) {
				this.renderSection(scrollContainer, title, tasksToShow, isAlert, isCompleted, tasks.length);
				renderedCount += tasksToShow.length;
			}
		};

        renderSubset(expired, "⚠️ 已过期", true, false);
        renderSubset(future, "🟢 定时提醒", false, false); 
        renderSubset(ordinary, "📝 普通待办", false, false);
        renderSubset(completedTasks, "☑️ 已完成任务", false, true);

		if (this.isSelectionMode && this.selectedTasks.size > 0) {
			this.contentEl.querySelector('.batch-toolbar')?.remove();
			this.renderBatchToolbar(this.contentEl);
		}
	}

	renderSection(container: HTMLElement, title: string, tasks: TaskItem[], isAlert: boolean, isCompletedSection: boolean = false, totalCount: number) {
		const isCollapsed = this.sectionStates[title] || false;
		const headerEl = container.createEl("div", { cls: `reminder-section-header ${isCollapsed ? 'is-collapsed' : ''}` });

		const arrowEl = headerEl.createEl("span", { cls: "reminder-section-arrow" });
		setIcon(arrowEl, "chevron-down");
		arrowEl.onclick = (e) => {
			e.stopPropagation();
			this.sectionStates[title] = !isCollapsed;
			this.renderContent();
		};

		const titleText = headerEl.createEl("span", { cls: "reminder-section-title-text" });
		titleText.setText(`${title} • ${totalCount}`);
		if (isAlert) titleText.style.color = "var(--text-error)";

		titleText.onclick = () => {
			if (this.isSelectionMode) {
				const taskIds = tasks.map(t => `${t.filePath}-${t.lineIndex}`);
				const isGroupAllSelected = taskIds.every(id => this.selectedTasks.has(id));
				if (isGroupAllSelected) taskIds.forEach(id => this.selectedTasks.delete(id));
				else taskIds.forEach(id => this.selectedTasks.add(id));
				this.refresh();
			} else {
				this.sectionStates[title] = !isCollapsed;
				this.renderContent();
			}
		};

		const listEl = container.createEl("div", { cls: `reminder-section-list ${isCollapsed ? 'is-hidden' : ''}` });

		tasks.forEach(task => {
			const taskId = `${task.filePath}-${task.lineIndex}`;
			const isSelected = this.selectedTasks.has(taskId);

			let cardCls = 'reminder-card';
			if (isSelected) cardCls += ' is-selected';
			else if (isCompletedSection) cardCls += ' is-completed';
			else if (isAlert) cardCls += ' is-expired';
			else if (task.nextTime) cardCls += ' is-future';
			else cardCls += ' is-ordinary';

            if (!isCompletedSection) {
                if (task.priority === 2) cardCls += ' is-high-priority';
                else if (task.priority === 0) cardCls += ' is-low-priority';
            }

			const card = listEl.createEl("div", { cls: cardCls });
			card.createEl("div", { cls: "reminder-content", text: task.content });
			const meta = card.createEl("div", { cls: "reminder-meta" });

			if (task.nextTime) {
				const timeTag = meta.createEl("div", { cls: "reminder-tag" });
				setIcon(timeTag, "clock");
				
				const timeSpan = timeTag.createSpan();
				this.setTimeSpanText(timeSpan, task);
				this.elementsToUpdate.push({ el: timeSpan, task: task });
				
			} else if (task.times.length > 0 && isCompletedSection) {
				const timeTag = meta.createEl("div", { cls: "reminder-tag" });
				setIcon(timeTag, "check");
				timeTag.createSpan({ text: "已完成" });
			}

			if (task.isLunar) {
				const lunarTag = meta.createEl("div", { cls: "reminder-tag" });
				setIcon(lunarTag, "moon");
				lunarTag.createSpan({ text: "农历" });
			}
			if (task.recurrenceDesc) {
				const recurTag = meta.createEl("div", { cls: "reminder-tag" });
				setIcon(recurTag, "repeat");
				recurTag.createSpan({ text: task.recurrenceDesc });
			}

			card.onclick = () => {
				if (this.isSelectionMode) {
					if (this.selectedTasks.has(taskId)) this.selectedTasks.delete(taskId);
					else this.selectedTasks.add(taskId);
					this.refresh();
				} else {
					this.plugin.openActionModal(task, task.filePath);
				}
			};
		});
	}

	renderBatchToolbar(container: HTMLElement) {
		const toolbar = container.createEl("div", { cls: "batch-toolbar" });
		toolbar.createDiv({ cls: "batch-info", text: `已选 ${this.selectedTasks.size} 项` });
		const actions = toolbar.createDiv({ cls: "batch-actions" });

		const completeBtn = actions.createDiv({ cls: "batch-btn is-success" });
		setIcon(completeBtn, "check-double");
		completeBtn.createSpan({ text: "完成" });
		completeBtn.onclick = () => {
			const tasksToProcess = this.getSelectedTaskItems();
			this.plugin.batchComplete(tasksToProcess);
			this.exitSelection();
		};

		const deleteBtn = actions.createDiv({ cls: "batch-btn is-danger" });
		setIcon(deleteBtn, "trash-2");
		deleteBtn.createSpan({ text: "删除" });
		deleteBtn.onclick = () => {
			const tasksToProcess = this.getSelectedTaskItems();
			// @ts-ignore
			if (confirm(`确定删除 ${tasksToProcess.length} 个任务吗？`)) {
				this.plugin.batchDelete(tasksToProcess);
				this.exitSelection();
			}
		};

		const cancelBtn = actions.createDiv({ cls: "batch-btn is-cancel" });
		setIcon(cancelBtn, "x");
		cancelBtn.onclick = () => this.exitSelection();
	}

	toggleSelectAll() {
		let allTasks: TaskItem[] = [];
		this.plugin.taskCache.forEach(tasks => allTasks.push(...tasks));
		const allTaskIds = allTasks.map(t => `${t.filePath}-${t.lineIndex}`);
		const isAllSelected = allTaskIds.every(id => this.selectedTasks.has(id));
		if (isAllSelected) this.selectedTasks.clear();
		else allTaskIds.forEach(id => this.selectedTasks.add(id));
		this.refresh();
	}

	getSelectedTaskItems(): TaskItem[] {
		let allTasks: TaskItem[] = [];
		this.plugin.taskCache.forEach(tasks => allTasks.push(...tasks));
		return allTasks.filter(t => this.selectedTasks.has(`${t.filePath}-${t.lineIndex}`));
	}

	exitSelection() {
		this.isSelectionMode = false;
		this.selectedTasks.clear();
		this.refresh();
	}
}

// ===================================================================
// === 弹窗 (Modal) 类
// ===================================================================

class FileSuggestModal extends SuggestModal<TFile> {
	onChoose: (result: TFile) => void;

	constructor(app: App, onChoose: (result: TFile) => void) {
		super(app);
		this.onChoose = onChoose;
		this.setPlaceholder("选择要添加任务的文件...");
	}

	getSuggestions(query: string): TFile[] {
		return this.app.vault.getMarkdownFiles().filter(file =>
			file.path.toLowerCase().includes(query.toLowerCase())
		);
	}

	renderSuggestion(file: TFile, el: HTMLElement) {
		el.createEl("div", { text: file.path });
	}

	onChooseSuggestion(file: TFile, evt: MouseEvent | KeyboardEvent) {
		this.onChoose(file);
	}
}

class CustomRelativeTimeModal extends Modal {
	onSave: (value: string) => void;
	constructor(app: App, onSave: (value: string) => void) {
		super(app);
		this.onSave = onSave;
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h4", { text: "输入自定义相对提醒时间" });
		contentEl.createEl("p", {
			text: "格式: -15m (提前15分钟), -2h (提前2小时), -1d (提前1天), +30m (之后30分钟)",
			attr: { style: "font-size: 0.8em; color: var(--text-muted);" }
		});

		let value = "";
		const inputSetting = new Setting(contentEl)
			.addText(text => text
				.setPlaceholder("-45m")
				.onChange(v => value = v)
			);

		inputSetting.controlEl.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				e.preventDefault();
				if (value) {
					this.onSave(value);
					this.close();
				}
			}
		});

		new Setting(contentEl).addButton(btn => btn
			.setButtonText("确定")
			.setCta()
			.onClick(() => {
				if (value) {
					this.onSave(value);
					this.close();
				}
			}));
	}
}

// === 新增：生日设置弹窗 (已更新：移除双链、移除纪念日、默认农历、支持手动输入、占位符更新、默认当天) ===
class BirthdaySettingModal extends Modal {
	onSubmit: (data: BirthdayData) => void;

	constructor(app: App, onSubmit: (data: BirthdayData) => void) {
		super(app);
		this.onSubmit = onSubmit;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "🎂 新建生日" });

		const data: BirthdayData = {
			name: "",
			date: window.moment().format('YYYY-MM-DD'), // [MODIFIED] 默认为今天
			type: 'lunar', // 默认农历
			advance: true
		};

        // 1. 名字输入
        new Setting(contentEl)
            .setName("寿星名字")
            .setDesc("输入名字") 
            .addText(text => text
                .setPlaceholder("例如：爸爸") 
                .onChange(val => data.name = val)
                .inputEl.focus()
            );

        // 2. 出生日期 (关键：保留年份用于计算年龄) - [MODIFIED] 添加切换按钮
        let dateInputEl: HTMLInputElement; 
        new Setting(contentEl)
            .setName("出生日期")
            .setDesc("支持手动输入 (YYYY-MM-DD) 或日期选择器") 
            .addText(text => {
                dateInputEl = text.inputEl;
                text.inputEl.type = "date"; // 默认选择器
                text.setValue(data.date); // [MODIFIED] 设置初始值为今天
                text.setPlaceholder("YYYY-MM-DD");
                text.onChange(val => data.date = val);
            })
            .addExtraButton(btn => {
                 btn.setIcon("keyboard")
                    .setTooltip("切换为手动输入")
                    .onClick(() => {
                        if (dateInputEl.type === "date") {
                            dateInputEl.type = "text";
                            btn.setIcon("calendar");
                            btn.setTooltip("切换为日期选择器");
                        } else {
                            dateInputEl.type = "date";
                            btn.setIcon("keyboard");
                            btn.setTooltip("切换为手动输入");
                        }
                    });
            });

        // 3. 历法选择
        new Setting(contentEl)
            .setName("历法类型")
            .addDropdown(dd => dd
                .addOption("lunar", "农历 (阴历)") 
                .addOption("solar", "公历 (阳历)")
                .setValue("lunar") 
                .onChange(val => data.type = val as 'solar' | 'lunar')
            );

        // 4. 提前提醒开关
        new Setting(contentEl)
            .setName("智能提醒组合")
            .setDesc("自动添加：提前7天(准备礼物)、提前1天(祝福预备)")
            .addToggle(toggle => toggle
                .setValue(true)
                .onChange(val => data.advance = val)
            );

        // 5. 按钮
        new Setting(contentEl)
            .addButton(btn => btn
                .setButtonText("生成任务")
                .setCta()
                .onClick(() => {
                    if (!data.name) { new Notice("请输入名字"); return; }
                    if (!data.date) { new Notice("请选择日期"); return; }
                    this.onSubmit(data);
                    this.close();
                })
            );
    }
}

class TaskCreatorModal extends Modal {
	plugin: ReminderPlugin;
	content: string = "";
	isLunar: boolean = false;
	recurrence: string = "none";
	reminders: ReminderEntry[] = [];
	timeListEl: HTMLElement;

	targetFilePath: string = "";
	insertMode: 'end' | 'start' | 'cursor' | 'heading' = 'cursor';
	insertHeading: string = "";
	// [NEW] Insert order for heading mode
	insertOrder: 'append' | 'prepend' = 'append';
	
	// [NEW] Dropdown component reference
	headingDropdown: DropdownComponent;

	constructor(app: App, plugin: ReminderPlugin) {
		super(app);
		this.plugin = plugin;
		this.addReminder('absolute');
		const activeFile = this.app.workspace.getActiveFile();
		if (activeFile) {
			this.targetFilePath = activeFile.path;
		}
	}

	generateId() { return Math.random().toString(36).substring(2, 11); }

	addReminder(type: 'absolute' | 'relative' = 'absolute') {
		if (type === 'absolute') {
			this.reminders.push({
				id: this.generateId(),
				type: 'absolute',
				date: window.moment().format('YYYY-MM-DD'),
				time: '09:00',
				inputMode: 'picker'
			});
		} else {
			this.reminders.push({
				id: this.generateId(),
				type: 'relative',
				offset: '-15m',
				label: '提前 15 分钟'
			});
		}
		this.refreshTimeList();
	}

	removeReminder(id: string) {
		this.reminders = this.reminders.filter(r => r.id !== id);
		this.refreshTimeList();
	}
	
	// [NEW] Helper to load headings into the dropdown
	loadHeadings(filePath: string) {
		if (!this.headingDropdown) return;

		const file = this.app.vault.getAbstractFileByPath(filePath);
		if (file instanceof TFile) {
			const cache = this.app.metadataCache.getFileCache(file);
			const headings = cache?.headings;

			// Clear existing options (hacky but effective for DropdownComponent)
			// @ts-ignore
			this.headingDropdown.selectEl.innerHTML = "";

			if (headings && headings.length > 0) {
				headings.forEach((h: { level: number; heading: string }) => {
					// Use "# Heading" format for better visibility
					const label = `${'#'.repeat(h.level)} ${h.heading}`;
					this.headingDropdown.addOption(h.heading, label);
				});
				// Select the first one by default if safe
				if (headings[0]) {
					this.insertHeading = headings[0].heading;
					this.headingDropdown.setValue(headings[0].heading);
				}
			} else {
				this.headingDropdown.addOption("", "无标题 (将插入末尾)");
				this.insertHeading = "";
			}
		}
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.addClass("creator-modal-content");
		contentEl.createEl("h3", { text: "新建提醒任务" });

		let contentInput: HTMLInputElement;
		let recurrenceDropdown: HTMLSelectElement;
		let lunarToggle: ToggleComponent;
		let nlpHintEl: HTMLElement;

		// NLP Logic
		const nlpContainer = contentEl.createDiv();
		
		new Setting(contentEl)
			.setName("任务内容")
			.addText(text => {
				contentInput = text.inputEl;
				text.setPlaceholder("例如：明天下午3点买牛奶").onChange(value => {
					this.content = value;
					const parsed = NaturalLanguageParser.parse(value);
					nlpContainer.empty();
					if (parsed) {
						nlpHintEl = nlpContainer.createDiv({ cls: "nlp-hint" });
						nlpHintEl.createSpan({ text: "💡 识别到时间: ", cls: "nlp-hint-sub" });
						nlpHintEl.createSpan({ text: `${parsed.date} ${parsed.time}`, cls: "nlp-hint-text" });
						nlpHintEl.createSpan({ text: " (点击应用)", cls: "nlp-hint-sub" });
						
						nlpHintEl.onclick = () => {
							this.reminders = []; 
							this.addReminder('absolute'); 
							const rem = this.reminders[0];
							if (rem) {
								rem.date = parsed.date;
								rem.time = parsed.time;
							}
							this.content = parsed.cleanText;
							contentInput.value = this.content;
							
							this.refreshTimeList();
							nlpContainer.empty();
							new Notice("已应用识别到的时间");
						};
					}
				});
			});

		this.timeListEl = contentEl.createDiv({ cls: "creator-time-list" });
		this.refreshTimeList();

		const btnRow = contentEl.createDiv({ attr: { style: "display:flex; gap:12px; margin-top: 5px;" } });
		const addAbsBtn = btnRow.createDiv({ cls: "creator-add-btn", text: "+ 添加时间点" });
		addAbsBtn.onclick = () => this.addReminder('absolute');

        // === [MODIFIED] 生日按钮点击逻辑 ===
		const addBirthdayBtn = btnRow.createDiv({ cls: "creator-add-btn", text: "🎂 设为生日" });
		addBirthdayBtn.onclick = () => {
			new BirthdaySettingModal(this.app, (data) => {
                // 1. 设置内容：带年份用于计算年龄
                const birthYear = data.date.split('-')[0];
                this.content = `${data.name} 的生日 (${birthYear}) 🎂`;
                contentInput.value = this.content;

                // 2. 设置历法和循环
                if (data.type === 'lunar') {
                    this.isLunar = true;
                    lunarToggle.setValue(true);
                    this.recurrence = "yearly-lunar";
                    recurrenceDropdown.value = "yearly-lunar";
                } else {
                    this.isLunar = false;
                    lunarToggle.setValue(false);
                    this.recurrence = "yearly";
                    recurrenceDropdown.value = "yearly";
                }

                // 3. 重置并添加时间
                // [MODIFIED] 始终设置为今年
                const today = window.moment();
                let nextBirthday = window.moment(data.date).year(today.year());

                this.reminders = [];
                // 添加绝对时间 (使用计算后的下一次日期)
                this.reminders.push({
                    id: this.generateId(),
                    type: 'absolute',
                    date: nextBirthday.format('YYYY-MM-DD'), 
                    time: '09:00',
                    inputMode: 'picker'
                });

                // 4. 自动添加“提前提醒”
                if (data.advance) {
                    this.reminders.push({
                        id: this.generateId(),
                        type: 'relative',
                        offset: '-7d',
                        label: '提前 7 天 (准备礼物)'
                    });
                    this.reminders.push({
                        id: this.generateId(),
                        type: 'relative',
                        offset: '-1d',
                        label: '提前 1 天'
                    });
                }

                this.refreshTimeList();
                new Notice(`已生成 ${data.name} 的生日配置，保存即可生效`);

            }).open();
		};
        // === [END MODIFIED] ===

		const addRelBtn = btnRow.createDiv({ cls: "creator-add-btn", text: "+ 添加相对提醒" });
		addRelBtn.onclick = () => this.addReminder('relative');

		const optionsRow = contentEl.createDiv({ cls: "options-row" });
		
		const lunarContainer = optionsRow.createDiv({ cls: "option-item" });
		lunarContainer.createSpan({ text: "农历", cls: "option-label" });
		lunarToggle = new ToggleComponent(lunarContainer)
			.setValue(this.isLunar)
			.onChange(value => this.isLunar = value);

		const recurContainer = optionsRow.createDiv({ cls: "option-item" });
		recurContainer.createSpan({ text: "循环", cls: "option-label" });
		
		const selectEl = recurContainer.createEl("select");
		selectEl.addClass("dropdown");
		const recurOptions = [
			{v: "none", t: "不循环"}, {v: "daily", t: "每天"}, {v: "weekly", t: "每周"},
			{v: "monthly", t: "每月"}, {v: "yearly", t: "每年 (公历)"}, {v: "yearly-lunar", t: "每年 (农历)"}
		];
		recurOptions.forEach(opt => {
			const o = selectEl.createEl("option", { text: opt.t, value: opt.v });
			if (opt.v === this.recurrence) o.selected = true;
		});
		selectEl.onchange = (e: Event) => this.recurrence = (e.target as HTMLSelectElement).value;
		recurrenceDropdown = selectEl;


		contentEl.createEl('h4', { text: '插入选项', attr: { style: 'margin-top: 20px; margin-bottom: 5px;' } });

		let fileInput: HTMLInputElement;
		new Setting(contentEl)
			.setName("目标文件")
			.addText(text => {
				fileInput = text.inputEl;
				text.setValue(this.targetFilePath)
					.setPlaceholder("选择文件...")
					.onChange(val => {
						this.targetFilePath = val;
						// [NEW] Refresh headings when manual input changes
						this.loadHeadings(val);
					});
			})
			.addExtraButton(btn => {
				btn.setIcon("search")
					.setTooltip("浏览文件")
					.onClick(() => {
						new FileSuggestModal(this.app, (file) => {
							this.targetFilePath = file.path;
							fileInput.value = file.path;
							// [NEW] Refresh headings when file selected
							this.loadHeadings(file.path);
						}).open();
					});
			});

		// [NEW] Changed Heading Setting to Dropdown
		const headingSetting = new Setting(contentEl)
			.setName("选择标题")
			.addDropdown(dd => {
				this.headingDropdown = dd;
				dd.onChange(val => this.insertHeading = val);
			});
		headingSetting.settingEl.style.display = 'none';
		
		// [NEW] Insert Order (Append/Prepend)
		const orderSetting = new Setting(contentEl)
			.setName("插入顺序")
			.addDropdown(dd => dd
				.addOption('append', '追加到底部')
				.addOption('prepend', '插入到顶部')
				.setValue('append')
				.onChange((val: 'append'|'prepend') => this.insertOrder = val)
			);
		orderSetting.settingEl.style.display = 'none';

		new Setting(contentEl)
			.setName("插入位置")
			.addDropdown(dd => dd
				.addOption('cursor', '当前光标所在行')
				.addOption('end', '文件末尾')
				.addOption('start', '文件开头')
				.addOption('heading', '指定标题下')
				.setValue(this.insertMode)
				.onChange((value: 'end' | 'start' | 'cursor' | 'heading') => {
					this.insertMode = value;
					headingSetting.settingEl.style.display = value === 'heading' ? 'flex' : 'none';
					orderSetting.settingEl.style.display = value === 'heading' ? 'flex' : 'none';
					if (value === 'heading' && this.targetFilePath) {
						this.loadHeadings(this.targetFilePath);
					}
				}));

		const footer = contentEl.createDiv({ cls: "creator-footer" });
		new ButtonComponent(footer).setButtonText("创建任务").setCta().onClick(() => this.createTask());
	}

	refreshTimeList() {
		if (!this.timeListEl) return;
		this.timeListEl.empty();
		if (this.reminders.length === 0) {
			this.timeListEl.createDiv({ text: "无提醒时间 (作为普通任务)", attr: { style: "color: var(--text-muted); font-size: 0.8em; text-align: center;" } });
			return;
		}

		this.reminders.forEach((rem) => {
			const row = this.timeListEl.createDiv({ cls: "creator-time-item" });
			if (rem.type === 'absolute') {
				const isTextMode = rem.inputMode === 'text';

				if (isTextMode) {
					const textInput = row.createEl("input", { type: "text" });
					textInput.style.flex = "1";
					textInput.placeholder = "YYYY-MM-DD HH:mm";
					if (rem.date && rem.time) {
						textInput.value = `${rem.date} ${rem.time}`;
					}
					
					textInput.onchange = (e: any) => {
						const value = e.target.value.trim();
						const parts = value.split(' ');
						if (parts.length === 2 && /\d{4}-\d{2}-\d{2}/.test(parts[0]) && /\d{2}:\d{2}/.test(parts[1])) {
							rem.date = parts[0];
							rem.time = parts[1];
						} else if (value) {
							new Notice("格式错误，请使用 YYYY-MM-DD HH:mm");
						}
					};
					
					const switchBtn = row.createDiv({ cls: "clickable-icon" });
					setIcon(switchBtn, "calendar-clock");
					switchBtn.setAttribute('aria-label', '使用选择器');
					switchBtn.onclick = () => {
						rem.inputMode = 'picker';
						this.refreshTimeList();
					};
				} else {
					const dateInput = row.createEl("input", { type: "date" });
					dateInput.value = rem.date || "";
					dateInput.onchange = (e: any) => rem.date = e.target.value;

					const timeInput = row.createEl("input", { type: "time" });
					timeInput.value = rem.time || "";
					timeInput.onchange = (e: any) => rem.time = e.target.value;
					
					const switchBtn = row.createDiv({ cls: "clickable-icon" });
					setIcon(switchBtn, "keyboard");
					switchBtn.setAttribute('aria-label', '手动输入');
					switchBtn.onclick = () => {
						rem.inputMode = 'text';
						this.refreshTimeList();
					};
				}
			} else {
				row.createSpan({ text: "⏰" });
				const sel = row.createEl("select");
				sel.style.flex = "1";

				const standardOpts = [
					{ v: "-5m", l: "提前 5 分钟" }, { v: "-15m", l: "提前 15 分钟" },
					{ v: "-30m", l: "提前 30 分钟" }, { v: "-1h", l: "提前 1 小时" },
					{ v: "-1d", l: "提前 1 天" },
                    // 增加一些常用的长周期提前选项
                    { v: "-7d", l: "提前 7 天" }
				];
				const isStandard = standardOpts.some(o => o.v === rem.offset);

				standardOpts.forEach(o => {
					const opt = sel.createEl("option", { text: o.l, value: o.v });
					if (rem.offset === o.v) opt.selected = true;
				});

				if (!isStandard && rem.offset) {
					const customOpt = sel.createEl("option", { text: `自定义: ${rem.offset}`, value: rem.offset });
					customOpt.selected = true;
				}

				sel.createEl("option", { text: "自定义...", value: "trigger_custom" });

		sel.onchange = (e: Event) => {
			const target = e.target as HTMLSelectElement;
			if (target.value === "trigger_custom") {
						new CustomRelativeTimeModal(this.app, (val) => {
							rem.offset = val;
							this.refreshTimeList();
						}).open();
					} else {
				rem.offset = target.value;
					}
				};
			}
			const delBtn = row.createDiv({ cls: "clickable-icon" });
			setIcon(delBtn, "trash");
			delBtn.onclick = () => this.removeReminder(rem.id);
		});
	}

	async createTask() {
		if (!this.content) { new Notice("请输入任务内容"); return; }
		if (!this.targetFilePath) { new Notice("请选择一个目标文件"); return; }

		let line = `- [ ] ${this.content}`;
		const icon = this.isLunar || this.recurrence === 'yearly-lunar' ? "🐉" : "📅";
		this.reminders.filter(r => r.type === 'absolute').forEach(rem => { if (rem.date && rem.time) line += ` ${icon} ${rem.date} ${rem.time}`; });
		this.reminders.filter(r => r.type === 'relative').forEach(rem => { if (rem.offset) line += ` ⏰ ${rem.offset}`; });

		if (this.recurrence !== "none") {
			let recurStr = "";
			if (this.recurrence === "daily") recurStr = "每天";
			else if (this.recurrence === "weekly") recurStr = "每周";
			else if (this.recurrence === "monthly") recurStr = "每月";
			else if (this.recurrence === "yearly") recurStr = "每年";
			else if (this.recurrence === "yearly-lunar") recurStr = "农历每年";

			if (recurStr) line += ` 🔁 ${recurStr}`;
		}

		if (this.insertMode === 'cursor') {
			let targetView: MarkdownView | null = null;
			
			const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
			if (activeView && activeView.file && activeView.file.path === this.targetFilePath) {
				targetView = activeView;
			} else {
				this.app.workspace.iterateAllLeaves((leaf) => {
					if (!targetView && leaf.view instanceof MarkdownView && leaf.view.file && leaf.view.file.path === this.targetFilePath) {
						targetView = leaf.view;
					}
				});
			}

			if (targetView && targetView.file) {
				const editor = targetView.editor;
				const cursor = editor.getCursor();
				const currentLineText = editor.getLine(cursor.line);

				if (currentLineText.trim() === "") {
					editor.setLine(cursor.line, line);
				} else {
					editor.replaceRange("\n" + line, { line: cursor.line, ch: currentLineText.length });
				}
				
				new Notice(`任务已插入到光标所在行: ${targetView.file.basename}`);
				this.close();
				return;
			} else {
				new Notice("未找到打开的目标文件编辑器，无法定位光标。已自动切换到文件末尾。");
				this.insertMode = 'end';
			}
		}

		const file = this.app.vault.getAbstractFileByPath(this.targetFilePath);
		if (!(file instanceof TFile)) { new Notice(`错误: 找不到文件 "${this.targetFilePath}"`); return; }

		let fileContent = await this.app.vault.read(file);
		let newContent = "";

		if (this.insertMode === 'end') {
			newContent = fileContent.endsWith('\n') ? `${fileContent}${line}\n` : `${fileContent}\n${line}\n`;
		} else if (this.insertMode === 'start') {
			// [NEW] Smart YAML Skip Logic
			const yamlRegex = /^---\n[\s\S]*?\n---\n/;
			const match = fileContent.match(yamlRegex);
			if (match) {
				const yamlEndIndex = match[0].length;
				newContent = fileContent.slice(0, yamlEndIndex) + line + "\n" + fileContent.slice(yamlEndIndex);
			} else {
				newContent = `${line}\n${fileContent}`;
			}
		} else if (this.insertMode === 'heading') {
			if (!this.insertHeading) { new Notice("请选择一个标题"); return; }
			const lines = fileContent.split('\n');
			// [UPDATED] Robust Heading Match and Append to Section Logic
			// Find the exact line index of the chosen heading
			const headingIndex = lines.findIndex(l => {
				// Strip # and spaces to compare with simple text if needed, 
				// but here we used exact text match from cache in loadHeadings
				// Let's use a simpler heuristic: starts with # and contains text
				return l.startsWith('#') && l.includes(this.insertHeading);
			});

			if (headingIndex !== -1) {
				if (this.insertOrder === 'prepend') {
					// [NEW] Prepend Logic: Insert directly after heading
					lines.splice(headingIndex + 1, 0, line);
				} else {
					// [NEW] Append Logic: Insert at end of section
					let insertIndex = headingIndex + 1;
					while (insertIndex < lines.length) {
						// [FIX] Add safe access check
						if (lines[insertIndex]?.trim().startsWith('#')) {
							break;
						}
						insertIndex++;
					}
					lines.splice(insertIndex, 0, line);
				}
				newContent = lines.join('\n');
			} else {
				new Notice(`未找到标题 "${this.insertHeading}"，任务已添加到文件末尾。`);
				newContent = fileContent.endsWith('\n') ? `${fileContent}${line}\n` : `${fileContent}\n${line}\n`;
			}
		}

		await this.app.vault.modify(file, newContent);
		new Notice(`任务已添加到: ${file.basename}`);
		this.close();
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}

class TaskActionModal extends SuggestModal<ActionOption> {
	task: TaskItem;
	onAction: (action: string) => void;

	constructor(app: App, task: TaskItem, onAction: (action: string) => void) {
		super(app);
		this.task = task;
		this.onAction = onAction;
		this.setPlaceholder(`处理: ${task.content}`);
	}

	getSuggestions(query: string): ActionOption[] {
		const actions: ActionOption[] = [
			{ id: 'done', label: '完成任务 (Done)', desc: '标记为完成', icon: 'check-circle', cls: 'action-done' },
			{ id: 'jump', label: '跳转到文件', desc: '查看笔记上下文', icon: 'file-text', cls: 'action-jump' },
			{ id: 'delete', label: '删除任务', desc: '从文件中移除此行', icon: 'trash-2', cls: 'action-delete' },
			{ id: 'cancel', label: '暂不处理', desc: '关闭弹窗', icon: 'x', cls: 'action-cancel' },
		];

		if (!this.task.completed) {
			actions.splice(1, 0,
				{ id: 'snooze_10', label: '推迟 10 分钟', desc: '稍后再提醒我', icon: 'clock', cls: 'action-snooze' },
				{ id: 'snooze_60', label: '推迟 1 小时', desc: '忙完这阵子再说', icon: 'hourglass', cls: 'action-snooze' }
			);
		}

		return actions;
	}

	renderSuggestion(option: ActionOption, el: HTMLElement) {
		el.addClass('action-modal-item');
		el.addClass(option.cls);

		const iconBox = el.createEl("div", { cls: "action-icon-box" });
		setIcon(iconBox, option.icon);

		const textBox = el.createEl("div", { cls: "action-text-box" });
		textBox.createEl("div", { cls: "action-label", text: option.label });
		textBox.createEl("div", { cls: "action-desc", text: option.desc });
	}

	onChooseSuggestion(option: ActionOption, evt: MouseEvent | KeyboardEvent) {
		this.onAction(option.id);
	}
}

class DateSuggestModal extends SuggestModal<TimeOption> {
	onChoose: (result: string) => void;

	constructor(app: App, onChoose: (result: string) => void) {
		super(app);
		this.onChoose = onChoose;
		this.setPlaceholder("选择提醒时间...");
	}

	getSuggestions(query: string): TimeOption[] {
		return [
			{ label: "10 分钟后", value: 10 },
			{ label: "30 分钟后", value: 30 },
			{ label: "1 小时后", value: 60 },
			{ label: "3 小时后", value: 180 },
			{ label: "明天上午 9 点", value: -1 },
			{ label: "明天下午 3 点", value: -2 },
		].filter(opt => opt.label.includes(query));
	}

	renderSuggestion(option: TimeOption, el: HTMLElement) {
		el.createEl("div", { text: option.label });
	}

	onChooseSuggestion(option: TimeOption, evt: MouseEvent | KeyboardEvent) {
		let targetTime = window.moment();
		if (option.value > 0) targetTime.add(option.value, 'minutes');
		else if (option.value === -1) targetTime.add(1, 'days').set({ hour: 9, minute: 0 });
		else if (option.value === -2) targetTime.add(1, 'days').set({ hour: 15, minute: 0 });
		this.onChoose(targetTime.format('YYYY-MM-DD HH:mm'));
	}
}

// ===================================================================
// === 设置页
// ===================================================================
class ReminderSettingTab extends PluginSettingTab {
	plugin: ReminderPlugin;

	constructor(app: App, plugin: ReminderPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.createEl('h2', { text: 'Android 提醒插件设置' });

		new Setting(containerEl)
			.setName('开启声音提醒')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableSound)
				.onChange(async (value) => {
					this.plugin.settings.enableSound = value;
					await this.plugin.saveSettings();
				}));

        // [NEW] 弹窗控制开关
        new Setting(containerEl)
			.setName('开启弹窗强提醒')
            .setDesc('关闭后，任务到期仅播放声音和显示通知条，不再弹出需要点击的操作框。')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableModal)
				.onChange(async (value) => {
					this.plugin.settings.enableModal = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('扫描频率 (秒)')
			.setDesc('默认为 1 秒 (实时提醒)。')
			.addText(text => text
				.setValue(String(this.plugin.settings.scanInterval))
				.onChange(async (value) => {
					const num = Number(value);
					if (!isNaN(num) && num >= 1) {
						this.plugin.settings.scanInterval = num;
						await this.plugin.saveSettings();
					}
				}));

		new Setting(containerEl)
			.setName('默认提醒时间')
			.addText(text => text
				.setValue(this.plugin.settings.defaultTime)
				.onChange(async (value) => {
					this.plugin.settings.defaultTime = value;
					await this.plugin.saveSettings();
				}));
	}
}