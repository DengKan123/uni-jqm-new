// 生成可离线显示的本命盘 SVG。图形采用测测式布局：
// 外圈十二星座、行星落点、宫位数字、中心相位线。
import { SIGNS } from './data.js'
import { ASTRO_GLYPH_FONT_DATA_URI } from './glyphFont.js'

const SIZE = 900
const CX = SIZE / 2
const CY = SIZE / 2
const R_OUTER = 390
const R_SIGN_IN = 304
const R_PLANET = 270
const R_ASPECT = 230
const R_HOUSE_NUMBER = 194
const R_LABEL = 421
const GLYPH_FONT = "'Rikalm Astro Glyphs','Noto Sans Symbols 2','Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif"
const TEXT_FONT = "'PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif"

function pointAt(longitude, ascLongitude, radius) {
	const rad = (180 + longitude - ascLongitude) * Math.PI / 180
	return {
		x: CX + radius * Math.cos(rad),
		y: CY - radius * Math.sin(rad)
	}
}

function n(value) {
	return Number(value.toFixed(2))
}

function displayLongitudes(placements) {
	const list = placements
		.filter(item => item.kind !== 'angle')
		.map(item => ({ key: item.key, longitude: item.longitude }))
		.sort((a, b) => a.longitude - b.longitude)
	if (list.length < 2) return list
	// 行星可能相邻在同一星座内；像专业盘面一样把太近的符号轻微错开，避免重叠。
	const gap = list.length > 16 ? 7.5 : (list.length > 11 ? 9 : 10)
	for (let round = 0; round < 80; round++) {
		let moved = false
		for (let i = 0; i < list.length; i++) {
			const next = (i + 1) % list.length
			let distance = list[next].longitude - list[i].longitude
			if (next === 0) distance += 360
			if (distance < gap - 0.05) {
				const push = (gap - distance) / 2
				list[i].longitude = (list[i].longitude - push + 360) % 360
				list[next].longitude = (list[next].longitude + push + 360) % 360
				moved = true
			}
		}
		if (!moved) break
	}
	return list
}

function renderTicks(ascLongitude) {
	let out = ''
	for (let degree = 0; degree < 360; degree += 5) {
		const major = degree % 30 === 0
		const p1 = pointAt(degree, ascLongitude, R_OUTER)
		const p2 = pointAt(degree, ascLongitude, R_OUTER - (major ? 12 : 6))
		out += `<line x1="${n(p1.x)}" y1="${n(p1.y)}" x2="${n(p2.x)}" y2="${n(p2.y)}" stroke="#d1bc8d" stroke-opacity="${major ? 0.46 : 0.26}" stroke-width="${major ? 1.3 : 0.9}"/>`
	}
	return out
}

export function buildWheelSvg(chart) {
	if (!chart) return ''
	const ascLongitude = chart.ascendant.longitude
	const mcLongitude = chart.midheaven.longitude
	const parts = []
	parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">`)
	parts.push(`<defs>
		<style type="text/css"><![CDATA[
			@font-face {
				font-family: 'Rikalm Astro Glyphs';
				src: url('${ASTRO_GLYPH_FONT_DATA_URI}') format('woff2');
				font-weight: 400;
				font-style: normal;
			}
		]]></style>
		<radialGradient id="ast-wheel-bg" cx="50%" cy="46%" r="58%">
			<stop offset="0%" stop-color="#29245c"/>
			<stop offset="42%" stop-color="#18143d"/>
			<stop offset="100%" stop-color="#09071d"/>
		</radialGradient>
		<radialGradient id="ast-wheel-glow" cx="50%" cy="46%" r="50%">
			<stop offset="0%" stop-color="#9a87ff" stop-opacity="0.09"/>
			<stop offset="72%" stop-color="#6b58d8" stop-opacity="0.02"/>
			<stop offset="100%" stop-color="#6b58d8" stop-opacity="0"/>
		</radialGradient>
		<linearGradient id="ast-wheel-gold" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#ffe7b7"/>
			<stop offset="50%" stop-color="#b99a61"/>
			<stop offset="100%" stop-color="#ebd1a2"/>
		</linearGradient>
	</defs>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER + 8}" fill="url(#ast-wheel-glow)"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER}" fill="url(#ast-wheel-bg)" stroke="url(#ast-wheel-gold)" stroke-opacity="0.66" stroke-width="1.6"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER - 4}" fill="none" stroke="#d8c090" stroke-opacity="0.15" stroke-width="1"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_SIGN_IN}" fill="none" stroke="#cdb280" stroke-opacity="0.42" stroke-width="1.2"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_ASPECT}" fill="none" stroke="#cdb280" stroke-opacity="0.32" stroke-width="1.2"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_SIGN_IN + 4}" fill="none" stroke="#d8c090" stroke-opacity="0.11" stroke-width="4"/>`)
	parts.push(renderTicks(ascLongitude))

	// 十二星座符号
	SIGNS.forEach((sign, index) => {
		const lon = index * 30 + 15
		const p = pointAt(lon, ascLongitude, (R_OUTER + R_SIGN_IN) / 2)
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" font-size="37" fill="${sign.color}" fill-opacity="0.95" stroke="#100d2b" stroke-width="4" stroke-linejoin="round" paint-order="stroke fill">${sign.glyph}</text>`)
		// 星座分界细线
		const a = pointAt(index * 30, ascLongitude, R_SIGN_IN)
		const b = pointAt(index * 30, ascLongitude, R_OUTER - 14)
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="#d8c193" stroke-opacity="0.24" stroke-width="1"/>`)
	})

	// 宫位线：从相位圈边缘延伸到星座环内侧
	chart.houses.forEach((house, index) => {
		const cusp = house.cuspLongitude
		const a = pointAt(cusp, ascLongitude, R_ASPECT)
		const b = pointAt(cusp, ascLongitude, R_SIGN_IN)
		const isAngle = house.id === 1 || house.id === 4 || house.id === 7 || house.id === 10
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${isAngle ? '#e8cc94' : '#cbb78e'}" stroke-opacity="${isAngle ? '0.6' : '0.24'}" stroke-width="${isAngle ? '1.35' : '0.85'}"/>`)
		// 宫头所在的星座度数：在星座环内侧画一个短刻度
		const c1 = pointAt(cusp, ascLongitude, R_SIGN_IN)
		const c2 = pointAt(cusp, ascLongitude, R_SIGN_IN + 11)
		parts.push(`<line x1="${n(c1.x)}" y1="${n(c1.y)}" x2="${n(c2.x)}" y2="${n(c2.y)}" stroke="#f1d695" stroke-opacity="0.55" stroke-width="1.2"/>`)
	})

	// 错开过近的行星后，在星体环上画符号。
	const displayed = displayLongitudes(chart.placements)
	const displayMap = {}
	displayed.forEach(item => { displayMap[item.key] = item.longitude })
	chart.placements.forEach(placement => {
		if (placement.kind === 'angle') return
		const lon = displayMap[placement.key] !== undefined ? displayMap[placement.key] : placement.longitude
		const p = pointAt(lon, ascLongitude, R_PLANET)
		// 从宫位环到行星符号的细引线；实际度数到错位符号之间加一个很小的弧度指针。
		const inner = pointAt(lon, ascLongitude, R_ASPECT + 5)
		parts.push(`<line x1="${n(inner.x)}" y1="${n(inner.y)}" x2="${n(pointAt(lon, ascLongitude, R_PLANET - 19).x)}" y2="${n(pointAt(lon, ascLongitude, R_PLANET - 19).y)}" stroke="${placement.color}" stroke-opacity="0.3" stroke-width="1"/>`)
		const actual = pointAt(placement.longitude, ascLongitude, R_ASPECT)
		const tick = pointAt(placement.longitude, ascLongitude, R_ASPECT - 5)
		parts.push(`<line x1="${n(actual.x)}" y1="${n(actual.y)}" x2="${n(tick.x)}" y2="${n(tick.y)}" stroke="${placement.color}" stroke-opacity="0.55" stroke-width="1.25"/>`)
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" font-size="29" font-weight="600" fill="${placement.color}" stroke="#100d2b" stroke-width="5" stroke-linejoin="round" paint-order="stroke fill">${placement.glyph}</text>`)
		if (placement.retrograde) {
			const rp = pointAt(lon, ascLongitude, R_PLANET + 18)
			parts.push(`<text x="${n(rp.x)}" y="${n(rp.y)}" text-anchor="middle" dominant-baseline="central" font-family="${TEXT_FONT}" font-size="10" fill="#d9c39b" fill-opacity="0.72">R</text>`)
		}
	})

	// 相位线：使用与行星符号一致的显示角度（不改变相位本身的容许度计算）。
	chart.aspects.forEach(aspect => {
		const lon1 = displayMap[aspect.p1Key] !== undefined ? displayMap[aspect.p1Key] : aspect.p1Longitude
		const lon2 = displayMap[aspect.p2Key] !== undefined ? displayMap[aspect.p2Key] : aspect.p2Longitude
		const a = pointAt(lon1, ascLongitude, R_ASPECT)
		const b = pointAt(lon2, ascLongitude, R_ASPECT)
		const normalizedOrb = Math.max(0, Math.min(1, aspect.orb / 8))
		const opacity = n(0.16 + (1 - normalizedOrb) * 0.33)
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${aspect.color}" stroke-opacity="${opacity}" stroke-width="1.3" stroke-linecap="round"/>`)
	})

	// 宫位数字放置于每个宫位区间的中部。
	for (let i = 0; i < chart.houses.length; i++) {
		const house = chart.houses[i]
		const next = chart.houses[(i + 1) % chart.houses.length]
		const span = (next.cuspLongitude - house.cuspLongitude + 360) % 360
		const midpoint = house.cuspLongitude + span / 2
		const p = pointAt(midpoint, ascLongitude, R_HOUSE_NUMBER)
		parts.push(`<circle cx="${n(p.x)}" cy="${n(p.y)}" r="12" fill="#14102d" fill-opacity="0.86"/>`)
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${TEXT_FONT}" font-size="15" font-weight="600" fill="#d9c5a0" fill-opacity="0.84">${house.id}</text>`)
	}

	// 四个轴点文字
	const axisItems = [
		{ name: '上升', lon: ascLongitude, primary: true },
		{ name: '下降', lon: ascLongitude + 180, primary: false },
		{ name: '天顶', lon: mcLongitude, primary: true },
		{ name: '天底', lon: mcLongitude + 180, primary: false }
	]
	axisItems.forEach(item => {
		const p = pointAt(item.lon, ascLongitude, R_LABEL)
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${TEXT_FONT}" font-size="17" font-weight="600" fill="#f0d9a8" fill-opacity="${item.primary ? '0.95' : '0.55'}">${item.name}</text>`)
	})
	// 轴点外圈的短刻度
	const axes = [ascLongitude, ascLongitude + 180, mcLongitude, mcLongitude + 180]
	axes.forEach(lon => {
		const a = pointAt(lon, ascLongitude, R_OUTER)
		const b = pointAt(lon, ascLongitude, R_OUTER + 13)
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="#f0d7a3" stroke-opacity="0.65" stroke-width="1.5"/>`)
	})

	// 中心装饰星
	parts.push(`<circle cx="${CX}" cy="${CY}" r="3" fill="#f0d7a3" fill-opacity="0.9"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="8" fill="none" stroke="#f0d7a3" stroke-opacity="0.25"/>`)
	parts.push('</svg>')
	return parts.join('')
}

export function svgToDataUri(svg) {
	return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export function getWheelDataUri(chart) {
	return svgToDataUri(buildWheelSvg(chart))
}
