// Unit check for the card tap flow in card-swiper-new.vue
const fs = require('fs');
const path = require('path');

const file = path.join('D:', 'jqm-uni-app', 'jqm_app', 'pages', 'component', 'card-swiper-new.vue');
const src = fs.readFileSync(file, 'utf8');
const script = src.match(/<script>([\s\S]*?)<\/script>/)[1];
const code = script.replace('export default', 'module.exports =');
const mod = { exports: {} };
new Function('module', 'exports', code)(mod, mod.exports);
const comp = mod.exports.default || mod.exports;

const calls = [];
let lastNav = null;
global.uni = {
	navigateTo: (o) => {
		calls.push(o.url);
		lastNav = o;
	}
};

const vm = Object.assign({}, comp.data());
for (const [k, fn] of Object.entries(comp.methods)) vm[k] = fn.bind(vm);
vm.totalLen = 4;
vm.pos = 0;
vm.focusCardIdx = 0;
vm.opening = false;
vm.isAnimating = false;
vm.flyingId = null;
vm.openingCardId = null;

const assert = (cond, msg) => {
	if (!cond) {
		console.error('FAIL:', msg);
		process.exitCode = 1;
	} else {
		console.log('ok  :', msg);
	}
};

// 1) 第一次点击：只播放开盖动效，不跳转
vm.onCardClick({
	id: 1,
	absIdx: 0
});
assert(vm.opening === true && vm.openingCardId === 1, 'first tap starts the lid animation');
assert(calls.length === 0, 'first tap does not navigate');

// 2) 动画结束（opening 解锁）后再次点击：进入 web-human
vm.opening = false;
vm.onCardClick({
	id: 1,
	absIdx: 0
});
assert(calls.length === 1 && calls[0] === '/pages/web-human/web-human', 'second tap navigates to web-human');
lastNav.success();
vm.navigating = false;
assert(vm.openingCardId === null, 'open state is reset after navigation succeeds');

// 2b) 定格后即使卡组还在吸附动画中，点卡片也能进入
vm.openingCardId = 1;
vm.opening = false;
vm.isAnimating = true;
const before2b = calls.length;
vm.onCardClick({
	id: 1,
	absIdx: 0
});
assert(calls.length === before2b + 1, 'opened card navigates even while deck is settling');
lastNav.success();
vm.navigating = false;
vm.isAnimating = false;

// 3) 非焦点卡片点击不触发
vm.opening = false;
vm.enterWebHuman = comp.methods.enterWebHuman.bind(vm);
const before = calls.length;
vm.onCardClick({
	id: 2,
	absIdx: 2
});
assert(calls.length === before, 'non-focused card does not navigate');

// 4) 拖动时才收起定格
vm.openingCardId = 1;
vm.touchStartX = 0;
vm.touchStartY = 0;
vm.dragStartPos = 0;
vm.handleTouchMove({
	touches: [{
		pageX: 240,
		pageY: 4
	}]
});
assert(vm.openingCardId === null, 'dragging closes the opened card');

// 5) 轻点不收起定格（留给第二次点击跳转）
vm.openingCardId = 1;
vm.handleTouchStart({
	touches: [{
		pageX: 100,
		pageY: 100
	}]
});
assert(vm.openingCardId === 1, 'tap keeps the opened state');

console.log(process.exitCode ? 'SOME CHECKS FAILED' : 'ALL CHECKS PASSED');
