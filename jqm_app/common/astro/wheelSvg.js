// 生成可离线显示的星盘 SVG。
// 支持单盘、双盘叠加（行运/太阳弧/合盘），以及法达、小限的外环。
import { SIGNS } from './data.js'
import { ASTRO_GLYPH_FONT_STYLES } from './glyphFont.js'

const SIZE = 900
const CX = SIZE / 2
const CY = SIZE / 2
const R_OUTER = 390
const R_SIGN_IN = 304
const R_PLANET = 270
const R_ASPECT = 230
const R_HOUSE_NUMBER = 194
const R_LABEL = 421
const GLYPH_FONT = "'Rikalm Astro Glyphs','Noto Sans Symbols','Noto Sans Symbols 2','Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif"
const TEXT_FONT = "'PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif"
// 相位线用更鲜明的色系：合相暖金、六合青绿、刑相珊瑚红、拱相天蓝、冲相紫。
const ASPECT_LINE_COLORS = {
	conjunction: '#ffd166',
	sextile: '#43d8bb',
	square: '#ff637d',
	trine: '#58caff',
	opposition: '#c28aff',
	semisextile: '#a6c4da',
	semisquare: '#f0a37d',
	sesquiquadrate: '#f0b39c',
	quincunx: '#b6c6e9'
}

const SPECIAL_SIZE = 1180
const SPECIAL_CX = SPECIAL_SIZE / 2
const SPECIAL_CY = SPECIAL_SIZE / 2
const SPECIAL_OFFSET = SPECIAL_CX - CX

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

function displayLongitudes(plots) {
	const list = plots
		.map(item => ({ plotKey: item.plotKey, longitude: item.longitude }))
		.sort((a, b) => a.longitude - b.longitude)
	if (list.length < 2) return list
	// 行星可能相邻在同一星座内；把太近的符号轻微错开，避免重叠。
	const gap = list.length > 25 ? 6.2 : (list.length > 16 ? 7.5 : (list.length > 11 ? 9 : 10))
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
		out += `<line x1="${n(p1.x)}" y1="${n(p1.y)}" x2="${n(p2.x)}" y2="${n(p2.y)}" stroke="#d1bc8d" stroke-opacity="${major ? 0.5 : 0.28}" stroke-width="${major ? 1.45 : 1}"/>`
	}
	return out
}

function overlayGlyph(placement) {
	if (placement.kind !== 'angle') return placement.glyph
	if (placement.key === 'ascendant') return '升'
	if (placement.key === 'midheaven') return '顶'
	return placement.glyph
}

function isCjkGlyph(value) {
	return /[\u3400-\u9fff]/.test(value || '')
}

export function buildWheelSvg(chart, options = {}) {
	if (!chart) return ''
	const ascLongitude = chart.ascendant.longitude
	const mcLongitude = chart.midheaven.longitude
	const overlayPlacements = options.overlayPlacements || []
	const wheelAspects = options.aspects || chart.aspects || []
	const parts = []
	parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">`)
	parts.push(`<defs>
		<style type="text/css"><![CDATA[${ASTRO_GLYPH_FONT_STYLES}]]></style>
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
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER}" fill="url(#ast-wheel-bg)" stroke="url(#ast-wheel-gold)" stroke-opacity="0.7" stroke-width="1.9"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER - 4}" fill="none" stroke="#d8c090" stroke-opacity="0.15" stroke-width="1.15"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_SIGN_IN}" fill="none" stroke="#cdb280" stroke-opacity="0.48" stroke-width="1.45"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_ASPECT}" fill="none" stroke="#cdb280" stroke-opacity="0.36" stroke-width="1.45"/>`)
	parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_SIGN_IN + 4}" fill="none" stroke="#d8c090" stroke-opacity="0.11" stroke-width="4"/>`)
	parts.push(renderTicks(ascLongitude))

	// 十二星座符号
	SIGNS.forEach((sign, index) => {
		const lon = index * 30 + 15
		const p = pointAt(lon, ascLongitude, (R_OUTER + R_SIGN_IN) / 2)
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" font-size="37" fill="${sign.color}" fill-opacity="0.95" stroke="#100d2b" stroke-width="4" stroke-linejoin="round" paint-order="stroke fill">${sign.glyph}</text>`)
		const a = pointAt(index * 30, ascLongitude, R_SIGN_IN)
		const b = pointAt(index * 30, ascLongitude, R_OUTER - 14)
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="#d8c193" stroke-opacity="0.26" stroke-width="1.1"/>`)
	})

	// 宫位线：从相位圈边缘延伸到星座环内侧
	chart.houses.forEach(house => {
		const cusp = house.cuspLongitude
		const a = pointAt(cusp, ascLongitude, R_ASPECT)
		const b = pointAt(cusp, ascLongitude, R_SIGN_IN)
		const isAngle = house.id === 1 || house.id === 4 || house.id === 7 || house.id === 10
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${isAngle ? '#f0d39a' : '#b8b6db'}" stroke-opacity="${isAngle ? '0.68' : '0.3'}" stroke-width="${isAngle ? '1.65' : '1.05'}"/>`)
		const c1 = pointAt(cusp, ascLongitude, R_SIGN_IN)
		const c2 = pointAt(cusp, ascLongitude, R_SIGN_IN + 11)
		parts.push(`<line x1="${n(c1.x)}" y1="${n(c1.y)}" x2="${n(c2.x)}" y2="${n(c2.y)}" stroke="#f1d695" stroke-opacity="0.58" stroke-width="1.35"/>`)
	})

	// 主盘行星与叠加盘行星共用一条星体环；叠加盘的轴点使用升/顶单字。
	const basePlots = chart.placements
		.filter(item => item.kind !== 'angle')
		.map(item => Object.assign({}, item, { plotKey: 'b:' + item.key, displayGlyph: item.glyph, isOverlay: false }))
	const overlayPlots = overlayPlacements.map(item => Object.assign({}, item, {
		plotKey: 'o:' + item.key,
		displayGlyph: overlayGlyph(item),
		isOverlay: true
	}))
	const plots = basePlots.concat(overlayPlots)
	const displayed = displayLongitudes(plots)
	const displayMap = {}
	displayed.forEach(item => { displayMap[item.plotKey] = item.longitude })
	const glyphSize = plots.length > 26 ? 24 : (plots.length > 18 ? 26 : 29)
	plots.forEach(placement => {
		const lon = displayMap[placement.plotKey] !== undefined ? displayMap[placement.plotKey] : placement.longitude
		const p = pointAt(lon, ascLongitude, R_PLANET)
		const inner = pointAt(lon, ascLongitude, R_ASPECT + 5)
		const leader = pointAt(lon, ascLongitude, R_PLANET - 18)
		parts.push(`<line x1="${n(inner.x)}" y1="${n(inner.y)}" x2="${n(leader.x)}" y2="${n(leader.y)}" stroke="${placement.color}" stroke-opacity="${placement.isOverlay ? '0.24' : '0.34'}" stroke-width="1.15"/>`)
		const actual = pointAt(placement.longitude, ascLongitude, R_ASPECT)
		const tick = pointAt(placement.longitude, ascLongitude, R_ASPECT - 5)
		parts.push(`<line x1="${n(actual.x)}" y1="${n(actual.y)}" x2="${n(tick.x)}" y2="${n(tick.y)}" stroke="${placement.color}" stroke-opacity="0.6" stroke-width="1.4"/>`)
		const font = isCjkGlyph(placement.displayGlyph) ? TEXT_FONT : GLYPH_FONT
		const weight = isCjkGlyph(placement.displayGlyph) ? '600' : '600'
		const size = isCjkGlyph(placement.displayGlyph) ? glyphSize - 5 : glyphSize
		parts.push(`<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${placement.color}" fill-opacity="${placement.isOverlay ? '0.96' : '1'}" stroke="#100d2b" stroke-width="${placement.isOverlay ? 4.5 : 5}" stroke-linejoin="round" paint-order="stroke fill">${placement.displayGlyph}</text>`)
		if (placement.retrograde) {
			const rp = pointAt(lon, ascLongitude, R_PLANET + 17)
			parts.push(`<text x="${n(rp.x)}" y="${n(rp.y)}" text-anchor="middle" dominant-baseline="central" font-family="${TEXT_FONT}" font-size="10" fill="${placement.isOverlay ? '#8eddea' : '#d9c39b'}" fill-opacity="0.78">R</text>`)
		}
	})

	// 相位线：用显示角度连接，相位本身的容许度不受错位影响。
	wheelAspects.forEach(aspect => {
		const side1 = aspect.p1Side === 'overlay' ? 'o:' : 'b:'
		const side2 = aspect.p2Side === 'overlay' ? 'o:' : 'b:'
		const lon1 = displayMap[side1 + aspect.p1Key] !== undefined ? displayMap[side1 + aspect.p1Key] : aspect.p1Longitude
		const lon2 = displayMap[side2 + aspect.p2Key] !== undefined ? displayMap[side2 + aspect.p2Key] : aspect.p2Longitude
		const a = pointAt(lon1, ascLongitude, R_ASPECT)
		const b = pointAt(lon2, ascLongitude, R_ASPECT)
		const normalizedOrb = Math.max(0, Math.min(1, aspect.orb / 7))
		const major = ['conjunction', 'sextile', 'square', 'trine', 'opposition'].indexOf(aspect.aspectKey) !== -1
		const lineColor = ASPECT_LINE_COLORS[aspect.aspectKey] || aspect.color || '#d1bc8d'
		const opacity = n((major ? 0.4 : 0.25) + (1 - normalizedOrb) * (major ? 0.33 : 0.24))
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${lineColor}" stroke-opacity="${opacity}" stroke-width="${major ? 1.85 : 1.25}" stroke-linecap="round"/>`)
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
	const axes = [ascLongitude, ascLongitude + 180, mcLongitude, mcLongitude + 180]
	axes.forEach(lon => {
		const a = pointAt(lon, ascLongitude, R_OUTER)
		const b = pointAt(lon, ascLongitude, R_OUTER + 13)
		parts.push(`<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="#f0d7a3" stroke-opacity="0.68" stroke-width="1.65"/>`)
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

// ---------------------------------------------------------------------------
// 外环：法达盘、小限盘
// ---------------------------------------------------------------------------

function polar(radius, angle) {
	const rad = angle * Math.PI / 180
	return { x: SPECIAL_CX + radius * Math.cos(rad), y: SPECIAL_CY - radius * Math.sin(rad) }
}

function ringSector(rInner, rOuter, startAngle, endAngle) {
	const p1 = polar(rOuter, startAngle)
	const p2 = polar(rOuter, endAngle)
	const p3 = polar(rInner, endAngle)
	const p4 = polar(rInner, startAngle)
	const large = Math.abs(startAngle - endAngle) > 180 ? 1 : 0
	return `M ${n(p1.x)} ${n(p1.y)} A ${rOuter} ${rOuter} 0 ${large} 1 ${n(p2.x)} ${n(p2.y)} ` +
		`L ${n(p3.x)} ${n(p3.y)} A ${rInner} ${rInner} 0 ${large} 0 ${n(p4.x)} ${n(p4.y)} Z`
}

function textAt(radius, angle, text, options = {}) {
	const p = polar(radius, angle)
	const font = options.glyph ? GLYPH_FONT : TEXT_FONT
	return `<text x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle" dominant-baseline="central" ` +
		`font-family="${font}" font-size="${options.size || 18}" font-weight="${options.weight || 500}" ` +
		`fill="${options.color || '#d9c8aa'}" fill-opacity="${options.opacity === undefined ? 1 : options.opacity}">${text}</text>`
}

function ringBase(chart) {
	const innerSvg = buildWheelSvg(chart)
	const innerBody = innerSvg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SPECIAL_SIZE} ${SPECIAL_SIZE}" width="${SPECIAL_SIZE}" height="${SPECIAL_SIZE}">` +
		`<g transform="translate(${SPECIAL_OFFSET},${SPECIAL_OFFSET})">${innerBody}</g>`
}

function finishRing(parts) {
	return parts.join('') + '</svg>'
}

function buildFirdariaSvg(chart, data) {
	const parts = [ringBase(chart)]
	const total = data.totalYears
	const subInner = 446
	const subOuter = 490
	const majorInner = 490
	const majorOuter = 548
	// 环形底纹
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${majorOuter}" fill="none" stroke="#ead1a2" stroke-opacity="0.25" stroke-width="1.3"/>`)
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${majorInner}" fill="none" stroke="#ead1a2" stroke-opacity="0.3" stroke-width="1.1"/>`)
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${subInner}" fill="none" stroke="#ead1a2" stroke-opacity="0.22" stroke-width="1"/>`)
	data.periods.forEach(period => {
		const majorStart = 90 - period.startAge / total * 360
		const majorEnd = 90 - period.endAge / total * 360
		const majorActive = period.key === data.currentMajorKey
		const majorFill = majorActive ? '#4bd8e5' : period.color
		parts.push(`<path d="${ringSector(majorInner, majorOuter, majorStart, majorEnd)}" fill="${majorFill}" fill-opacity="${majorActive ? '0.3' : '0.1'}" stroke="#ead1a2" stroke-opacity="0.36" stroke-width="1"/>`)
		parts.push(textAt((majorInner + majorOuter) / 2, (majorStart + majorEnd) / 2, period.glyph, { glyph: true, size: 22, color: majorActive ? '#fff1c9' : period.color }))
		// 每个大运起始年龄
		const agePoint = polar(majorOuter + 15, majorStart)
		parts.push(`<text x="${n(agePoint.x)}" y="${n(agePoint.y)}" text-anchor="middle" dominant-baseline="central" font-family="${TEXT_FONT}" font-size="11" fill="#a99bc6" fill-opacity="0.9">${Math.round(period.startAge)}岁</text>`)
		if (period.subPeriods.length) {
			period.subPeriods.forEach(sub => {
				const subStart = 90 - sub.startAge / total * 360
				const subEnd = 90 - sub.endAge / total * 360
				const subActive = sub.key === data.currentSubKey && majorActive
				parts.push(`<path d="${ringSector(subInner, subOuter, subStart, subEnd)}" fill="${subActive ? '#52d8e3' : '#171334'}" fill-opacity="${subActive ? '0.42' : '0.62'}" stroke="#e3cc9d" stroke-opacity="0.22" stroke-width="0.8"/>`)
				parts.push(textAt((subInner + subOuter) / 2, (subStart + subEnd) / 2, sub.glyph, { glyph: true, size: 15, color: subActive ? '#fff2d0' : sub.color, opacity: subActive ? 1 : 0.72 }))
			})
		}
	})
	// 当前年龄指针（小三角 + 年龄）
	const currentAngle = 90 - data.cycleAge / total * 360
	const marker = polar(majorOuter + 2, currentAngle)
	parts.push(`<circle cx="${n(marker.x)}" cy="${n(marker.y)}" r="4" fill="#52d8e3"/>`)
	parts.push(textAt(majorOuter + 30, currentAngle, Math.floor(data.ageYears) + '岁', { size: 12, color: '#71e2ea', weight: 600 }))
	parts.push(`<text x="${SPECIAL_CX}" y="${SPECIAL_CY + 44}" text-anchor="middle" font-family="${TEXT_FONT}" font-size="15" fill="#ceb88f" fill-opacity="0.86">${data.sectLabel}法达 · ${data.info}</text>`)
	return finishRing(parts)
}

function buildProfectionsSvg(chart, data) {
	const parts = [ringBase(chart)]
	const inner = 448
	const outer = 520
	const monthInner = 520
	const monthOuter = 548
	const yearRulers = data.yearRulers || []
	// 年度小限：十二宫依次轮值
	yearRulers.forEach((ruler, index) => {
		const center = 90 - index * 30
		const start = center + 15
		const end = center - 15
		const active = index + 1 === data.annualHouse
		parts.push(`<path d="${ringSector(inner, outer, start, end)}" fill="${active ? '#4bd8e5' : '#8d7be0'}" fill-opacity="${active ? '0.32' : '0.13'}" stroke="#ead1a2" stroke-opacity="0.28" stroke-width="1"/>`)
		parts.push(textAt((inner + outer) / 2 + 7, center, ruler.rulerGlyph, { glyph: true, size: 25, color: active ? '#fff1c9' : ruler.rulerColor }))
		parts.push(textAt(inner + 16, center, String(index + 1) + '宫', { size: 11, color: '#a99bc6', opacity: 0.86 }))
	})
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${outer}" fill="none" stroke="#ead1a2" stroke-opacity="0.26" stroke-width="1.1"/>`)
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${inner}" fill="none" stroke="#ead1a2" stroke-opacity="0.3" stroke-width="1.1"/>`)
	// 月小限：从年度宫位起，每月推进一宫
	for (let i = 0; i < 12; i++) {
		const center = 90 - i * 30
		const start = center + 15
		const end = center - 15
		const houseId = ((data.annualHouse - 1 + i) % 12) + 1
		const ruler = yearRulers[houseId - 1] || {}
		const active = i + 1 === data.monthIndex
		parts.push(`<path d="${ringSector(monthInner, monthOuter, start, end)}" fill="${active ? '#4bd8e5' : '#9b86e4'}" fill-opacity="${active ? '0.38' : '0.08'}" stroke="#ead1a2" stroke-opacity="0.2" stroke-width="0.8"/>`)
		parts.push(textAt((monthInner + monthOuter) / 2, center, ruler.rulerGlyph || '', { glyph: true, size: 15, color: active ? '#fff1c9' : (ruler.rulerColor || '#aa9ccb'), opacity: active ? 1 : 0.78 }))
	}
	parts.push(`<circle cx="${SPECIAL_CX}" cy="${SPECIAL_CY}" r="${monthOuter}" fill="none" stroke="#ead1a2" stroke-opacity="0.22" stroke-width="1"/>`)
	parts.push(`<text x="${SPECIAL_CX}" y="${SPECIAL_CY + 44}" text-anchor="middle" font-family="${TEXT_FONT}" font-size="15" fill="#ceb88f" fill-opacity="0.86">年主 ${data.annualRulerName} · 第${data.annualHouse}宫　月主 ${data.monthRulerName} · 第${data.monthHouse}宫</text>`)
	return finishRing(parts)
}

export function buildRingWheelSvg(chart, ring) {
	if (!chart || !ring) return ''
	if (ring.type === 'firdaria') return buildFirdariaSvg(chart, ring)
	if (ring.type === 'profections') return buildProfectionsSvg(chart, ring)
	return buildWheelSvg(chart)
}

export function buildVariantWheelSvg(variant) {
	if (!variant || !variant.chart) return ''
	if (variant.ring) return buildRingWheelSvg(variant.chart, variant.ring)
	return buildWheelSvg(variant.chart, {
		overlayPlacements: variant.overlayChart ? variant.overlayChart.placements : [],
		aspects: variant.wheelAspects || variant.chart.aspects
	})
}

export function getVariantWheelDataUri(variant) {
	return svgToDataUri(buildVariantWheelSvg(variant))
}
