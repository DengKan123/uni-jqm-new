// Unit checks for common/zim.js with fake Web / UTS SDKs (no network)
const fs = require('fs');
const path = require('path');

const SRC = fs.readFileSync(path.join('D:', 'jqm-uni-app', 'jqm_app', 'common', 'zim.js'), 'utf8');

function makeUni() {
	const store = {};
	return {
		store,
		getStorageSync: (k) => store[k],
		setStorageSync: (k, v) => { store[k] = v; }
	};
}

// 模拟 uni-app 条件编译：只保留指定平台的代码块
function stripConditional(src, keep) {
	const lines = src.split(/\r?\n/);
	const out = [];
	let mode = null; // null | 'keep' | 'drop'
	let stack = [];
	for (const line of lines) {
		const t = line.trim();
		if (t.startsWith('// #ifdef ')) {
			const cond = t.replace('// #ifdef ', '');
			const hit = keep.some(k => cond.includes(k));
			stack.push(mode);
			mode = hit ? 'keep' : 'drop';
			continue;
		}
		if (t.startsWith('// #endif')) {
			mode = stack.length ? stack.pop() : null;
			continue;
		}
		if (mode !== 'drop') out.push(line);
	}
	return out.join('\n');
}

function loadModule({ src, sdk, tokenFn, uni, inject }) {
	let code = stripConditional(src, inject.keep);
	code = code.replace(/^import[\s\S]*?from '[^']+'\s*$/gm, '');
	code = code.replace(/^import\s+['"][^'"]+['"];?\s*$/gm, '');
	code = code.replace(/\bexport\s+(const|function|async function)/g, '$1');
	code = `const getZimToken = __getToken; const uni = __uni; const window = __win; const UTS_ZIM = __uts;\n` + code;
	code += `\nmodule.exports = { ensureZimLogin, sendZimText, onZimMessage, onZimStatus, getZimStatus, enterZimRoom, queryZimHistory, getZimUser, setZimUser, ZIM_CONV };`;
	const mod = { exports: {} };
	new Function('module', 'exports', '__getToken', '__uni', '__win', '__uts', code)(
		mod, mod.exports, tokenFn, uni, inject.window || {}, inject.uts
	);
	return mod.exports;
}

function makeWebZim() {
	const state = { created: null, sent: null, handlers: {}, logins: [] };
	class FakeZIM {
		static create(cfg) {
			state.created = { appID: cfg.appID };
			return new FakeZIM();
		}
		on(name, fn) { (state.handlers[name] = state.handlers[name] || []).push(fn); }
		async login(userID, cfg) {
			state.logins.push({ userID, cfg });
			(state.handlers.connectionStateChanged || []).forEach(fn => fn(this, { state: 2 }));
		}
		async sendMessage(msg, conv, type, cfg) {
			state.sent = { msg, conv, type, cfg };
			return { message: Object.assign({}, msg, { messageID: 'srv_1' }) };
		}
		async enterRoom(info) { state.entered = info; }
		async joinRoom(id) { state.joined = id; }
		async queryHistoryMessage(conv, type, cfg) {
			state.historyArgs = { conv, type, cfg };
			return { messageList: [{ type: 1, message: 'hi', senderUserID: 'peer', timestamp: 2, direction: 0 }] };
		}
		async leaveRoom() {}
		async renewToken() {}
		destroy() {}
	}
	return { state, sdk: { ZIM: FakeZIM } };
}

function makeUtsZim() {
	const state = { created: null, sent: null, events: {}, logins: [] };
	class FakeUTS {
		static create(cfg) {
			state.created = { appID: cfg.appID, appSign: cfg.appSign };
			return new FakeUTS();
		}
		onConnectionStateChanged(cb) { state.events.conn = cb; }
		onPeerMessageReceived(cb) { state.events.peer = cb; }
		onRoomMessageReceived(cb) { state.events.room = cb; }
		onTokenWillExpire(cb) { state.events.token = cb; }
		async login(userID, cfg) {
			state.logins.push({ userID, cfg });
			if (state.events.conn) state.events.conn({ state: 2, event: 0, extendedData: {} });
		}
		async sendMessage(msg, conv, type, cfg) {
			state.sent = { msg, conv, type, cfg };
			return { message: Object.assign({}, msg, { messageID: 'srv_uts' }) };
		}
		async enterRoom(info) { state.entered = info; }
		async joinRoom(id) { state.joined = id; }
		async queryHistoryMessage(conv, type, cfg) {
			state.historyArgs = { conv, type, cfg };
			return { messageList: [{ type: 1, message: 'uts-hi', senderUserID: 'peer', timestamp: 3, direction: 0 }] };
		}
		async leaveRoom() {}
		async renewToken() {}
		destroy() {}
	}
	return { state, sdk: { ZIM: FakeUTS } };
}

const results = [];
const assert = (cond, msg) => results.push([!!cond, msg]);

async function runWeb() {
	const uni = makeUni();
	const { state, sdk } = makeWebZim();
	const mod = loadModule({
		src: SRC,
		tokenFn: async () => ({ token: 'tk_web' }),
		uni,
		inject: { keep: ['H5'], window: { ZIM: sdk.ZIM } }
	});

	const me = await mod.ensureZimLogin();
	assert(me.userID, 'web: login resolves local user');
	assert(state.created.appID === 1858989743, 'web: create uses shared appID');
	assert(state.logins[0].cfg.token === 'tk_web', 'web: login passes token');
	assert(mod.getZimStatus() === 'connected', 'web: status connected');

	let received = null;
	mod.onZimMessage(m => { received = m; });
	state.handlers.messageReceived[0](null, {
		messageList: [{ type: 1, message: 'yo', senderUserID: 'peer' }],
		receivedInfo: { conversationID: 'peer_1', conversationType: 0 }
	});
	assert(received && received.message === 'yo' && received.conversationID === 'peer_1', 'web: message dispatched with conversation');

	await mod.sendZimText('hello', 'peer_1', 0);
	assert(state.sent.msg.type === 1 && state.sent.conv === 'peer_1', 'web: sendMessage args');
	const hist = await mod.queryZimHistory('peer_1', 0, 10);
	assert(hist.length === 1 && hist[0].message === 'hi', 'web: history mapped');
}

async function runUts() {
	const uni = makeUni();
	const { state, sdk } = makeUtsZim();
	const mod = loadModule({
		src: SRC,
		tokenFn: async () => ({ data: { token: 'tk_uts' } }),
		uni,
		inject: { keep: ['APP-PLUS'], uts: sdk.ZIM }
	});

	const me = await mod.ensureZimLogin();
	assert(me.userID, 'uts: login resolves local user');
	assert(state.created.appID === 1858989743, 'uts: create uses shared appID');
	assert(state.logins[0].cfg.token === 'tk_uts', 'uts: login passes token & config');
	assert(mod.getZimStatus() === 'connected', 'uts: status connected');

	let got = [];
	mod.onZimMessage(m => got.push(m));
	state.events.peer({
		messageList: [{ type: 1, message: 'from-peer', senderUserID: 'p', timestamp: 1 }],
		fromConversationID: 'peer_1',
		info: { isOfflineMessage: false }
	});
	state.events.room({
		messageList: [{ type: 1, message: 'from-room', senderUserID: 'r', timestamp: 2 }],
		fromConversationID: 'room_1',
		info: { isOfflineMessage: false }
	});
	assert(got.length === 2, 'uts: peer + room messages dispatched');
	assert(got[0].conversationType === 0 && got[0].conversationID === 'peer_1', 'uts: peer conversation normalized');
	assert(got[1].conversationType === 1 && got[1].conversationID === 'room_1', 'uts: room conversation normalized');

	await mod.sendZimText('hi', 'peer_1', 0);
	assert(state.sent.msg.message === 'hi', 'uts: sendMessage text');
	await mod.enterZimRoom('room_1');
	assert(state.entered.roomID === 'room_1', 'uts: enterRoom called');

	const hist = await mod.queryZimHistory('peer_1', 0, 5);
	assert(hist[0].message === 'uts-hi', 'uts: history mapped');
}

async function runFailure() {
	const uni = makeUni();
	const { sdk } = makeWebZim();
	const mod = loadModule({
		src: SRC,
		tokenFn: async () => { throw new Error('offline'); },
		uni,
		inject: { keep: ['H5'], window: { ZIM: sdk.ZIM } }
	});
	let failed = false;
	try { await mod.ensureZimLogin(); } catch (e) { failed = true; }
	assert(failed, 'failure: login rejects when token api fails');
	assert(mod.getZimStatus() === 'local', 'failure: status falls back to local');
}

(async () => {
	await runWeb();
	await runUts();
	await runFailure();
	let failed = 0;
	for (const [ok, msg] of results) {
		console.log((ok ? 'ok  : ' : 'FAIL: ') + msg);
		if (!ok) failed++;
	}
	console.log(failed ? 'SOME CHECKS FAILED' : 'ALL CHECKS PASSED');
	process.exitCode = failed ? 1 : 0;
})();
