// 谷神星、智神星、婚神星、灶神星的离线位置。
// asteroidEphemeris.js 里是 Swiss Ephemeris 采样的 0..360° 经度表（2 天一个点），
// 这里做 16 位解码 + Catmull-Rom 插值，不依赖网络，也不把原生 sweph 带进小程序/App。
import {
	ASTEROID_EPHEMERIS_BASE64,
	ASTEROID_SAMPLE_COUNT,
	ASTEROID_SAMPLE_START_JD,
	ASTEROID_SAMPLE_STEP_DAYS
} from './asteroidEphemeris.js'

export const ASTEROID_NAMES = ['ceres', 'pallas', 'juno', 'vesta']

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const BASE64_LOOKUP = {}
for (let i = 0; i < BASE64_CHARS.length; i++) BASE64_LOOKUP[BASE64_CHARS[i]] = i
const decoded = {}

function decodeBase64(text) {
	let outputLength = Math.floor(text.length * 3 / 4)
	if (text.endsWith('==')) outputLength -= 2
	else if (text.endsWith('=')) outputLength -= 1
	const bytes = new Uint8Array(outputLength)
	let buffer = 0
	let bits = 0
	let index = 0
	for (let i = 0; i < text.length; i++) {
		const value = BASE64_LOOKUP[text[i]]
		if (value === undefined) continue
		buffer = (buffer << 6) | value
		bits += 6
		if (bits >= 8) {
			bits -= 8
			bytes[index++] = (buffer >> bits) & 255
		}
	}
	return bytes
}

function samplesFor(name) {
	if (decoded[name]) return decoded[name]
	const encoded = ASTEROID_EPHEMERIS_BASE64[name]
	if (!encoded) return null
	const bytes = decodeBase64(encoded)
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
	const samples = new Uint16Array(ASTEROID_SAMPLE_COUNT)
	for (let i = 0; i < ASTEROID_SAMPLE_COUNT; i++) samples[i] = view.getUint16(i * 2, true)
	decoded[name] = samples
	return samples
}

function unwrapNear(value, reference) {
	let next = value
	while (next - reference > 180) next -= 360
	while (next - reference < -180) next += 360
	return next
}

function sampleDegrees(samples, index) {
	if (index < 0) index = 0
	if (index >= samples.length) index = samples.length - 1
	return samples[index] * 360 / 65536
}

function longitudeAtJulianDay(samples, jd) {
	const x = (jd - ASTEROID_SAMPLE_START_JD) / ASTEROID_SAMPLE_STEP_DAYS
	const index = Math.floor(x)
	if (!Number.isFinite(x) || index < 1 || index >= samples.length - 2) return null
	const t = x - index
	const p1 = sampleDegrees(samples, index)
	const p2 = unwrapNear(sampleDegrees(samples, index + 1), p1)
	const p0 = unwrapNear(sampleDegrees(samples, index - 1), p1)
	const p3 = unwrapNear(sampleDegrees(samples, index + 2), p2)
	const value = 0.5 * (
		2 * p1 +
		(-p0 + p2) * t +
		(2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
		(-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t
	)
	return ((value % 360) + 360) % 360
}

/**
 * 返回小行星在同一天的赤道坐标（回归黄道、地心视位置）中的黄经与逆行状态。
 * 时间必须是 UTC 时间戳，函数内部换算为儒略日。
 *
 * @param {'ceres'|'pallas'|'juno'|'vesta'} name
 * @param {number} unixMsUtc
 * @returns {{longitude:number, retrograde:boolean}|null}
 */
export function asteroidPositionAtUtc(name, unixMsUtc) {
	const samples = samplesFor(name)
	if (!samples) return null
	const jd = unixMsUtc / 86400000 + 2440587.5
	const longitude = longitudeAtJulianDay(samples, jd)
	if (longitude === null) return null
	const before = longitudeAtJulianDay(samples, jd - 0.5)
	const after = longitudeAtJulianDay(samples, jd + 0.5)
	const retrograde = before !== null && after !== null && unwrapNear(after, before) - before < 0
	return { longitude, retrograde }
}
