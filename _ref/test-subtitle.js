// Unit checks for the digital-human subtitle parser in web-human.vue
const fs = require('fs');
const path = require('path');

const SRC = fs.readFileSync(path.join('D:', 'jqm-uni-app', 'jqm_app', 'pages', 'web-human', 'web-human.vue'), 'utf8');
let script = SRC.match(/<script>([\s\S]*?)<\/script>/)[1];
script = script.replace(/^\s*import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '');
script = script.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
script = script.replace('export default', 'module.exports =');
const mod = { exports: {} };
new Function('module', 'exports', script)(mod, mod.exports);
const comp = mod.exports;

function makeVm() {
	const vm = Object.assign({}, comp.data());
	for (const [k, fn] of Object.entries(comp.methods)) vm[k] = fn.bind(vm);
	vm.log = () => {};
	vm.hideCalls = 0;
	vm.clearCalls = 0;
	vm.scheduleSubtitleHide = () => { vm.hideCalls++; };
	vm.clearSubtitleHide = () => { vm.clearCalls++; };
	return vm;
}

const results = [];
const assert = (cond, msg) => results.push([!!cond, msg]);

const vm = makeVm();

// 1) 智能体增量文本（Cmd 4, StartFlag=true）
vm.handleSubtitlePayload({
	Cmd: 4,
	Data: { MessageId: 'm1', Text: '你', StartFlag: true, EndFlag: false }
});
assert(vm.subtitle.visible && vm.subtitle.role === 'agent' && vm.subtitle.text === '你' && vm.subtitle.streaming,
	'Cmd4 first chunk starts agent subtitle');

// 2) 同一轮后续增量
vm.handleSubtitlePayload({
	Cmd: 4,
	Data: { MessageId: 'm1', Text: '好呀', StartFlag: false, EndFlag: false }
});
assert(vm.subtitle.text === '你好呀', 'Cmd4 appends incremental text');

// 3) 结束
vm.handleSubtitlePayload({
	Cmd: 4,
	Data: { MessageId: 'm1', Text: '，今天聊什么？', StartFlag: false, EndFlag: true }
});
assert(vm.subtitle.text === '你好呀，今天聊什么？' && !vm.subtitle.streaming, 'Cmd4 end closes the line');
assert(vm.hideCalls === 1, 'Cmd4 end schedules auto hide');

// 4) 用户 ASR（Cmd 3）全量覆盖
vm.handleSubtitlePayload({
	Cmd: 3,
	Data: { MessageId: 'u1', Text: '我想聊聊最近的事', StartFlag: true, EndFlag: true }
});
assert(vm.subtitle.role === 'user' && vm.subtitle.text === '我想聊聊最近的事', 'Cmd3 replaces with full ASR text');

// 5) 嵌套 msgContent（AI Agent web 回调格式）
vm.handleSubtitlePayload({
	content: {
		msgContent: '{"Cmd":4,"Data":{"MessageId":"m2","Text":"在的","StartFlag":true,"EndFlag":true}}'
	}
});
assert(vm.subtitle.role === 'agent' && vm.subtitle.text === '在的', 'nested msgContent is parsed');

// 6) 业务自定义格式
vm.handleSubtitlePayload({ role: 'agent', text: '自定义字幕', end: true, id: 'c1' });
assert(vm.subtitle.text === '自定义字幕', 'custom subtitle payload parsed');

// 7) 普通文本忽略
const before = vm.subtitle.text;
vm.handleSubtitlePayload('这是一条普通聊天消息');
assert(vm.subtitle.text === before, 'plain text is ignored');

// 8) 无 MessageId 的增量也能拼接
vm.applySubtitle('agent', '第一段', false, true, '', true);
vm.handleSubtitlePayload({ cmd: 4, data: { text: '第二段', endFlag: false } });
assert(vm.subtitle.text === '第一段第二段', 'incremental append without messageId');

// 9) 角色切换时重新起一屏
vm.handleSubtitlePayload({ Cmd: 3, Data: { Text: '我来说一句', EndFlag: true } });
assert(vm.subtitle.role === 'user' && vm.subtitle.text === '我来说一句', 'role switch resets subtitle line');

let failed = 0;
for (const [ok, msg] of results) {
	console.log((ok ? 'ok  : ' : 'FAIL: ') + msg);
	if (!ok) failed++;
}
console.log(failed ? 'SOME CHECKS FAILED' : 'ALL CHECKS PASSED');
process.exitCode = failed ? 1 : 0;
