/**
 * CDP screenshot helper for the local previews.
 * Requires Chrome running with --remote-debugging-port=9222.
 *
 * Single: node shoot.js <url> <out.png> [width] [height] [waitMs] [evalExpr] [evalWaitMs]
 * Batch:  node shoot.js <scenes.json>
 */
const fs = require('fs')

const ENDPOINT = 'http://127.0.0.1:9222/json/list'

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms))
}

async function connect() {
	let targets = []
	for (let i = 0; i < 20; i += 1) {
		try {
			targets = await (await fetch(ENDPOINT)).json()
			break
		} catch (e) {
			await sleep(300)
		}
	}
	const target = targets.find(item => item.type === 'page')
	if (!target) throw new Error('no chrome page target')
	const ws = new WebSocket(target.webSocketDebuggerUrl)
	await new Promise((resolve, reject) => {
		ws.onopen = resolve
		ws.onerror = reject
	})
	let nextId = 0
	const pending = new Map()
	const events = new Map()
	const errors = []
	ws.onmessage = ev => {
		const msg = JSON.parse(ev.data)
		if (msg.id) {
			const task = pending.get(msg.id)
			if (!task) return
			pending.delete(msg.id)
			if (msg.error) task.reject(new Error(msg.error.message))
			else task.resolve(msg.result)
			return
		}
		if (msg.method === 'Runtime.exceptionThrown') {
			const d = msg.params.exceptionDetails || {}
			errors.push('EXCEPTION ' + (d.exception && d.exception.description || d.text))
		}
		if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
			errors.push('CONSOLE ' + (msg.params.args || []).map(a => a.value || a.description || '').join(' '))
		}
		const list = events.get(msg.method) || []
		events.set(msg.method, [])
		list.forEach(fn => fn(msg.params))
	}
	const send = (method, params = {}) => new Promise((resolve, reject) => {
		const id = ++nextId
		pending.set(id, { resolve, reject })
		ws.send(JSON.stringify({ id, method, params }))
	})
	const once = (method, timeout = 8000) => new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error('timeout ' + method)), timeout)
		const list = events.get(method) || []
		list.push(params => {
			clearTimeout(timer)
			resolve(params)
		})
		events.set(method, list)
	})
	return { ws, send, once, errors }
}

async function shootOne(client, scene) {
	const {
		url, out,
		width = 390, height = 844,
		wait = 2500, evalExpr = '', evalWait = 900,
		full = false
	} = scene
	await client.send('Page.navigate', { url })
	await sleep(wait)
	if (evalExpr) {
		await client.send('Runtime.evaluate', { expression: evalExpr, awaitPromise: true })
		await sleep(evalWait)
	}
	let params = { format: 'png', fromSurface: true, captureBeyondViewport: false }
	if (full) {
		const metrics = await client.send('Page.getLayoutMetrics')
		const size = metrics.cssContentSize
		params = {
			format: 'png',
			fromSurface: true,
			captureBeyondViewport: true,
			clip: { x: 0, y: 0, width, height: Math.ceil(size.height), scale: 1 }
		}
	}
	const shot = await client.send('Page.captureScreenshot', params)
	fs.writeFileSync(out, Buffer.from(shot.data, 'base64'))
	return out
}

async function main() {
	const client = await connect()
	await client.send('Page.enable')
	await client.send('Runtime.enable')

	const arg = process.argv[2]
	let scenes
	if (arg && arg.endsWith('.json')) {
		scenes = JSON.parse(fs.readFileSync(arg, 'utf-8'))
	} else {
		scenes = [{
			url: arg,
			out: process.argv[3],
			width: Number(process.argv[4] || 390),
			height: Number(process.argv[5] || 844),
			wait: Number(process.argv[6] || 2500),
			evalExpr: process.argv[7] || '',
			evalWait: Number(process.argv[8] || 900)
		}]
	}

	for (const scene of scenes) {
		await client.send('Emulation.setDeviceMetricsOverride', {
			width: scene.width || 390,
			height: scene.height || 844,
			deviceScaleFactor: 2,
			mobile: false,
			screenWidth: scene.width || 390,
			screenHeight: scene.height || 844
		})
		await client.send('Emulation.setTouchEmulationEnabled', { enabled: false })
		const out = await shootOne(client, scene)
		console.log('shot', out)
	}
	if (client.errors.length) {
		console.log('PAGE ERRORS:')
		client.errors.slice(0, 20).forEach(line => console.log('  ' + line))
	}
	client.ws.close()
}

main().catch(err => {
	console.error(err)
	process.exit(1)
})
