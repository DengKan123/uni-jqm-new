// Vector paths and bezel from the supplied SVGs, in original design coordinates.
const artwork = [
  [
    "M42.5448 21.267L37.3523 16.4956C36.633 15.8348 35.3663 15.8348 34.6471 16.4956L29.4548 21.267C29.1619 21.5363 29 21.8839 29 22.2437V28.5279C29 29.3411 29.8091 30 30.8076 30H33.6888C34.2415 30 34.6893 29.635 34.6893 29.1848V26.9246C34.6893 26.4153 35.1096 25.9498 35.7216 25.8455C36.5626 25.7021 37.3107 26.2283 37.3107 26.8894V29.1848C37.3107 29.635 37.7588 30 38.3112 30H41.1924C42.1905 30 43 29.3408 43 28.5279V22.2437C42.9997 21.8839 42.8381 21.5363 42.5448 21.267Z"
  ],
  [
    "M36 16.0625C38.5612 16.0625 40.7985 17.4512 42 19.5166C43.399 19.8904 44.3272 20.5612 44.4941 21.5068C44.661 22.4533 44.0178 23.4018 42.8291 24.2324C42.2478 27.4761 39.4113 29.9375 36 29.9375C33.4426 29.9375 31.2089 28.5541 30.0059 26.4951C28.6031 26.1213 27.6732 25.45 27.5059 24.5029C27.339 23.5565 27.982 22.6085 29.1699 21.7783C29.7474 18.5301 32.5857 16.0625 36 16.0625ZM40.249 24.374C40.175 24.3728 40.1011 24.3858 40.0322 24.4131C38.9579 24.8346 37.7252 25.1758 36.4229 25.4053C35.1387 25.6317 33.8816 25.7337 32.7402 25.709C32.5911 25.7058 32.4466 25.762 32.3389 25.8652C32.2312 25.9684 32.1683 26.1097 32.165 26.2588C32.1619 26.4078 32.2182 26.5524 32.3213 26.6602C32.4245 26.7679 32.5666 26.8308 32.7158 26.834C33.9322 26.8602 35.263 26.7525 36.6182 26.5137C37.9925 26.271 39.2981 25.9102 40.4434 25.4609C40.5123 25.4342 40.5755 25.3939 40.6289 25.3428C40.6824 25.2916 40.7251 25.2299 40.7549 25.1621C40.7846 25.0944 40.8003 25.0212 40.8018 24.9473C40.8032 24.8735 40.7905 24.8002 40.7637 24.7314C40.7366 24.6625 40.6959 24.5992 40.6445 24.5459C40.5931 24.4926 40.5318 24.4494 40.4639 24.4199C40.3961 24.3905 40.3229 24.3752 40.249 24.374Z"
  ],
  [
    "M42.3772 18.2099C42.3772 17.1359 41.4983 16.257 40.4243 16.257H31.5755C30.5015 16.257 29.6226 17.1359 29.6226 18.2099L28.7349 27.79C28.7349 28.864 29.6138 29.743 30.6878 29.743H41.312C42.386 29.743 43.2649 28.864 43.2649 27.79L42.3772 18.2099ZM40.5755 20.1471C40.3839 21.2123 39.8355 22.1721 39.0251 22.8594C38.1937 23.5642 37.1196 23.951 35.9999 23.951C34.8802 23.951 33.8062 23.5642 32.9747 22.8594C32.1644 22.1721 31.6142 21.2105 31.4226 20.1453C31.1554 19.9678 30.9919 19.6672 30.9919 19.3455C30.9919 19.0906 31.0903 18.8515 31.2696 18.6723C31.4489 18.493 31.688 18.3945 31.9429 18.3945C32.1978 18.3945 32.4368 18.493 32.6161 18.6723C32.7954 18.8515 32.8938 19.0906 32.8938 19.3455C32.8938 19.6443 32.755 19.9221 32.5159 20.1049C32.8517 21.7062 34.3019 22.8594 35.9999 22.8594C37.6997 22.8594 39.1499 21.7062 39.4821 20.1066C39.2431 19.9238 39.1042 19.6461 39.1042 19.3473C39.1042 19.0924 39.2026 18.8533 39.3819 18.674C39.5612 18.4947 39.8003 18.3963 40.0552 18.3963C40.3101 18.3963 40.5491 18.4947 40.7284 18.674C40.9077 18.8533 41.0062 19.0924 41.0062 19.3473C41.0062 19.6777 40.8462 19.9713 40.5755 20.1471Z"
  ],
  [
    "M36 14.7498C36.8951 14.7498 37.7536 15.1054 38.3865 15.7383C39.0194 16.3713 39.375 17.2297 39.375 18.1248V23C39.375 23.8951 39.0194 24.7536 38.3865 25.3865C37.7536 26.0194 36.8951 26.375 36 26.375C35.1049 26.375 34.2464 26.0194 33.6135 25.3865C32.9806 24.7536 32.625 23.8951 32.625 23V18.1248C32.625 17.2297 32.9806 16.3713 33.6135 15.7383C34.2464 15.1054 35.1049 14.7498 36 14.7498ZM37.0254 17.4982C36.909 17.4051 36.7603 17.362 36.6121 17.3785C36.4639 17.3949 36.3283 17.4696 36.2351 17.5859L34.4357 19.8337L34.3991 19.8849C34.3454 19.97 34.3154 20.068 34.3125 20.1686C34.3095 20.2692 34.3335 20.3688 34.3822 20.4569C34.4308 20.545 34.5021 20.6185 34.5888 20.6697C34.6755 20.7208 34.7743 20.7478 34.875 20.7478H35.9544L34.8857 22.0865L34.8446 22.1444C34.7701 22.2666 34.7448 22.4125 34.7741 22.5525C34.8033 22.6926 34.8849 22.8162 35.002 22.8983C35.1192 22.9804 35.2633 23.0147 35.4049 22.9943C35.5465 22.9739 35.675 22.9003 35.7643 22.7885L37.5643 20.5363L37.6009 20.4856C37.6548 20.4005 37.6848 20.3025 37.6879 20.2018C37.6909 20.1011 37.6669 20.0014 37.6183 19.9132C37.5697 19.8249 37.4982 19.7514 37.4114 19.7002C37.3247 19.649 37.2257 19.6221 37.125 19.6222H36.045L37.1137 18.2885L37.1543 18.2306C37.2257 18.1137 37.2521 17.9747 37.2284 17.8398C37.2047 17.7048 37.1325 17.5831 37.0254 17.4976V17.4982Z",
    "M41.6248 21.875C42.0388 21.875 42.3746 22.2108 42.3746 22.6248C42.3746 26.1461 39.5205 29.0002 35.9998 29.0002C32.4786 29.0002 29.625 26.1461 29.625 22.6248C29.625 22.4259 29.704 22.2352 29.8446 22.0946C29.9852 21.954 30.1759 21.875 30.3748 21.875C30.5737 21.875 30.7644 21.954 30.905 22.0946C31.0456 22.2352 31.1246 22.4259 31.1246 22.6248C31.1246 23.9178 31.6383 25.1578 32.5525 26.0721C33.4668 26.9864 34.7068 27.5 35.9998 27.5C37.2928 27.5 38.5328 26.9864 39.4471 26.0721C40.3614 25.1578 40.875 23.9178 40.875 22.6248C40.875 22.2108 41.2108 21.875 41.6248 21.875Z",
    "M35.9998 27.5C36.3896 27.5 36.7102 27.7976 36.7462 28.1778L36.7496 28.2498V30.4998C36.75 30.6926 36.6761 30.8782 36.5432 31.018C36.4104 31.1577 36.2287 31.2409 36.0361 31.2503C35.8435 31.2596 35.6547 31.1944 35.5089 31.0681C35.3632 30.9419 35.2716 30.7643 35.2534 30.5724L35.25 30.4998V28.2498C35.25 27.8358 35.5858 27.5 35.9998 27.5Z"
  ]
]
const frameDefs = `<filter id="filter0_dii_1678_117190" x="9.72748e-05" y="-2.47955e-05" width="315.2" height="71.2" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="4.8"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.05 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1678_117190"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1678_117190" result="shape"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="shape" result="effect2_innerShadow_1678_117190"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="-8"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="effect2_innerShadow_1678_117190" result="effect3_innerShadow_1678_117190"/>
</filter>
<filter id="filter1_dii_1678_117190" x="306" y="-2.47955e-05" width="71.2" height="71.2" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="4.8"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.05 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1678_117190"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1678_117190" result="shape"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="shape" result="effect2_innerShadow_1678_117190"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="-8"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="effect2_innerShadow_1678_117190" result="effect3_innerShadow_1678_117190"/>
</filter>
<filter id="filter2_dii_1678_117190" x="306" y="-2.47955e-05" width="71.2" height="71.2" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="4.8"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.05 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1678_117190"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1678_117190" result="shape"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="shape" result="effect2_innerShadow_1678_117190"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="-8"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
<feBlend mode="normal" in2="effect2_innerShadow_1678_117190" result="effect3_innerShadow_1678_117190"/>
</filter>

<linearGradient id="paint0_linear_1678_117190" x1="157.6" y1="5.59998" x2="157.6" y2="57.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#F8F8F8"/>
<stop offset="0.245701" stop-color="#F8F8FA"/>
<stop offset="1" stop-color="#FDFDFD"/>
</linearGradient>
<linearGradient id="paint1_linear_1678_117190" x1="9.6001" y1="31.6" x2="305.6" y2="31.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#AEAEAE"/>
<stop offset="0.235577" stop-color="#E4E4E4"/>
<stop offset="0.783654" stop-color="#E4E4E4"/>
<stop offset="1" stop-color="#AEAEAE"/>
</linearGradient>
<linearGradient id="paint2_linear_1678_117190" x1="341.6" y1="5.59998" x2="341.6" y2="57.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#F8F8F8"/>
<stop offset="0.245701" stop-color="#F8F8FA"/>
<stop offset="1" stop-color="#FDFDFD"/>
</linearGradient>
<linearGradient id="paint3_linear_1678_117190" x1="315.6" y1="31.6" x2="367.6" y2="31.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#AEAEAE"/>
<stop offset="0.235577" stop-color="#E4E4E4"/>
<stop offset="0.783654" stop-color="#E4E4E4"/>
<stop offset="1" stop-color="#AEAEAE"/>
</linearGradient>
<linearGradient id="paint4_linear_1678_117190" x1="341.6" y1="5.59998" x2="341.6" y2="57.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#F8F8F8"/>
<stop offset="0.245701" stop-color="#F8F8FA"/>
<stop offset="1" stop-color="#FDFDFD"/>
</linearGradient>
<linearGradient id="paint5_linear_1678_117190" x1="315.6" y1="31.6" x2="367.6" y2="31.6" gradientUnits="userSpaceOnUse">
<stop stop-color="#AEAEAE"/>
<stop offset="0.235577" stop-color="#E4E4E4"/>
<stop offset="0.783654" stop-color="#E4E4E4"/>
<stop offset="1" stop-color="#AEAEAE"/>
</linearGradient>`
const bezel = `<g filter="url(#filter0_dii_1678_117190)">
<rect x="9.8501" y="5.84998" width="295.5" height="51.5" rx="25.75" fill="url(#paint0_linear_1678_117190)" stroke-width="0.5" stroke="url(#paint1_linear_1678_117190)"/>
</g>
<g filter="url(#filter1_dii_1678_117190)">
<rect x="315.85" y="5.84998" width="51.5" height="51.5" rx="25.75" fill="url(#paint2_linear_1678_117190)" stroke-width="0.5" stroke="url(#paint3_linear_1678_117190)"/>
</g>
<g filter="url(#filter2_dii_1678_117190)">
<rect x="315.85" y="5.84998" width="51.5" height="51.5" rx="25.75" fill="url(#paint4_linear_1678_117190)" stroke-width="0.5" stroke="url(#paint5_linear_1678_117190)"/>
</g>`


// A single SVG coordinate system keeps the lens and hit targets aligned at any scale.
const extraDefs = `
  <linearGradient id="glass" x2="0" y2="1">
    <stop stop-color="#fff"/>
    <stop offset=".15" stop-color="#f7f8fa" stop-opacity=".9"/>
    <stop offset=".54" stop-color="#fff" stop-opacity=".95"/>
    <stop offset=".87" stop-color="#f4f5f7" stop-opacity=".96"/>
    <stop offset="1" stop-color="#fff"/>
  </linearGradient>
  <linearGradient id="edge" x1=".05" y1="0" x2=".93" y2=".92">
    <stop stop-color="#fff"/>
    <stop offset=".16" stop-color="#fff"/>
    <stop offset=".42" stop-color="#a0a3ac" stop-opacity=".36"/>
    <stop offset=".7" stop-color="#fff"/>
    <stop offset="1" stop-color="#d7d9dc"/>
  </linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="1" y2=".18">
    <stop stop-color="#707580" stop-opacity=".21"/>
    <stop offset=".08" stop-color="white" stop-opacity=".25"/>
    <stop offset=".28" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".72" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".93" stop-color="#fff" stop-opacity=".44"/>
    <stop offset="1" stop-color="#707580" stop-opacity=".17"/>
  </linearGradient>
  <radialGradient id="press"><stop stop-color="white"/><stop offset=".6" stop-color="white" stop-opacity=".95"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
  <filter id="lift" x="-40%" y="-60%" width="180%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.4"/></filter>
  <clipPath id="roof"><rect x="23" y="6" width="26" height="16.67"/></clipPath>
  <clipPath id="floor"><rect x="23" y="22.53" width="26" height="12"/></clipPath>
  <clipPath id="portrait"><circle cx="332" cy="26" r="24"/></clipPath>`

const glyph = (i,j=0) => `<path fill-rule="evenodd" d="${artwork[i][j]}"/>`
const spark = '<path d="M0-4.8Q.55-.55 4.2 0Q.55.55 0 4.8Q-.55.55-4.2 0Q-.55-.55 0-4.8"/>' 
const groups = [
  `<g data-part="house">
      <g data-part="cap" clip-path="url(#roof)">${glyph(0)}</g>
      <g data-part="wall" clip-path="url(#floor)">${glyph(0)}</g>
    </g>
    <g data-part="ticks" fill="none" stroke="currentColor" stroke-width="1.28" stroke-linecap="round">
      <path d="M42.4 11.6l1.4-2.6M44.9 14.15l2.75-1.32"/>
    </g>`,
  `<g data-part="planet">${glyph(1)}</g>
    <g data-part="moon"><circle r="1.82"/></g>`,
  `<g data-part="tote"><path data-part="bagPath" fill-rule="evenodd" d="${artwork[2][0]}"/></g>
    <g data-part="spark">${spark}</g>
    <g data-part="starlet">${spark}</g>`,
  `<g data-part="voice">${glyph(3)}</g>
    <g data-part="stand">${glyph(3,1)}${glyph(3,2)}</g>
    <g data-part="waves" stroke="currentColor" fill="none" stroke-width="1.48" stroke-linecap="round">
      ${[0,1,2].map(k=>`<path data-part="wave${k}" d="M${26.6-3*k} 19.5v1M${45.4+3*k} 19.5v1"/>`).join('')}
    </g>`
]
const labels = ['首页','星球','商城','语音','我的']
const centers = [39,111,183,255]
let serial = 0
const val = n => Math.round(n*1000)/1000
const set = (el,attrs) => { for (const key in attrs) el.setAttribute(key,attrs[key]) }
const move = (el,str) => el.setAttribute('transform',str)
const shift = (x,y) => `translate(${val(x)} ${val(y)})`
const size = (x,y=x) => `scale(${val(x)} ${val(y)})`
const spin = a => `rotate(${val(a)})`
const pivot = (s,x=36,y=23) => shift(x,y)+s+shift(-x,-y)
const show = (el,v) => el.setAttribute('opacity',val(v))
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
const lerp=(a,b,t)=>a+(b-a)*t
const smooth = t => (t=clamp(t),t*t*(3-2*t))
const ramp = (t,a,b) => smooth((t-a)/(b-a))
const bump = (t,a,b,c) => ramp(t,a,b)*(1-ramp(t,b,c))
function curve(t,...kv){
  if(t<=kv[0]) return kv[1]
  for(let i=2;i<kv.length;i+=2)
    if(t<kv[i])return lerp(kv[i-1],kv[i+1],ramp(t,kv[i-2],kv[i]))
  return kv[kv.length-1]
}

function makeView(el,avatar,names) {
  const prefix='rk'+(++serial)+'-'+Math.random().toString(36).slice(2,8)+'-'
  const css=`
    .rkMotion{position:relative;display:block;width:100%;aspect-ratio:358/52;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none;isolation:isolate;line-height:0}
    .rkMotion svg{position:absolute;display:block;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
    .rkMotion button{position:absolute;top:0;height:100%;min-width:0;min-height:0;appearance:none;-webkit-appearance:none;cursor:pointer;background:transparent;border:0;border-radius:100px;margin:0;padding:0;outline:none;touch-action:none}
    .rkMotion button:focus-visible{outline:2px solid #448aca;outline-offset:1px}
    .rkMotion .rkTargets{position:absolute;left:0;top:0;bottom:0;width:82.68156%;cursor:pointer}
    .rkMotion .rkMe{left:85.47486%;width:14.52514%}`
  const panel=document.createElement('nav')
  panel.className='rkMotion'
  panel.setAttribute('aria-label','主导航')
  const svg=`<svg viewBox="0 0 358 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>${frameDefs}${extraDefs}
    ${centers.map((_,i)=>`<clipPath id="fill${i}"><circle data-part="fill${i}" cx="36" cy="23" r="0"/></clipPath>`).join('')}</defs>
    <g transform="translate(-9.6 -5.6)">${bezel}
      <rect x="9.85" y="5.85" width="295.5" height="51.5" rx="25.75" fill="none" stroke="url(#paint1_linear_1678_117190)" stroke-width=".5"/>
      <rect x="315.85" y="5.85" width="51.5" height="51.5" rx="25.75" fill="none" stroke="url(#paint5_linear_1678_117190)" stroke-width=".5"/>
    </g>
    <g data-part="lens">
      <rect x="-36" y="-23" width="72" height="46" rx="23" fill="#EBEBEB"/>
      <g data-part="clear">
        <rect x="-35" y="-20" width="70" height="46" rx="23" fill="#222a38" opacity=".13" filter="url(#lift)"/>
        <rect x="-36" y="-23" width="72" height="46" rx="23" fill="url(#glass)" stroke="url(#edge)" stroke-width=".82"/>
        <rect x="-35.25" y="-22.25" width="70.5" height="44.5" rx="22.25" fill="url(#shade)" stroke="white" stroke-width=".66"/>
        <path d="M-32-11Q-26-21-14-21H4M20 20Q30 17 33 9" stroke-linecap="round" fill="none" stroke="#fff" stroke-width="1.4"/>
      </g>
    </g>
    <ellipse data-part="spot" cx="0" cy="26" rx="43" ry="26" fill="url(#press)"/>
    ${groups.map((art,i)=>`<g transform="translate(${centers[i]-36} 3)"><g data-part="g${i}" fill="currentColor">
      <g id="body${i}"><g data-part="raw${i}">${artwork[i].map((d,j)=>glyph(i,j)).join('')}</g><g data-part="motion${i}">${art}</g></g>
      <use href="#body${i}" data-part="paint${i}" clip-path="url(#fill${i})"/>
    </g></g>`).join('')}
    <g data-part="avatar">
      <image data-part="face" x="308" y="2" width="48" height="48" clip-path="url(#portrait)" preserveAspectRatio="xMidYMid slice"/>
      <circle data-part="ring" cx="332" cy="26" r="25.15" fill="none" stroke-width="1.3"/>
    </g>
  </svg>`.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix).replaceAll('href="#','href="#'+prefix)
  panel.innerHTML=`<style>${css}</style>${svg}
    <div class="rkTargets">${centers.map((x,i)=>`<button type="button" style="left:${(x-36)/296*100}%;width:${72/296*100}%"></button>`).join('')}</div>
    <button class="rkMe" type="button"></button>`
  const parts={}
  panel.querySelectorAll('[data-part]').forEach(node=>parts[node.dataset.part]=node)
  const btn=[...panel.querySelectorAll('button')]
  btn.forEach((b,i)=>b.setAttribute('aria-label',names[i]||labels[i]))
  parts.face.setAttribute('href',avatar)
  el.appendChild(panel)
  return {panel,p:parts,btn,track:panel.querySelector('.rkTargets'),me:btn[4]}
}

// The bag handle follows the change in direction with a short delay.
// The first path contour stays rigid. Only the handle's lower curve flexes.
const tote=artwork[2][0]
const split=tote.indexOf('ZM')+1
function bagD(flex){
  let n=0
  return tote.slice(0,split)+tote.slice(split).replace(/[0-9.]+/g,s=>
    (n++%2===1)?String(val(+s+flex*clamp((+s-19.9)/4))):s)
}
function iconAction(p,i,t){
  if(i===0){
    const lift=curve(t,0,0,78,-.65,216,3.8,330,-.45,424,.65,555,0)
    const angle=curve(t,0,0,82,3,198,-11,318,3,467,-1,560,0)
    const y=curve(t,0,0,76,1.3,232,-1.6,336,.35,478,0)
    move(p.house,shift(0,y)+pivot(size(1+.06*bump(t,0,82,169),1-.09*bump(t,0,82,170)),36,30))
    move(p.wall,pivot(size(1,1+.11*bump(t,120,212,334)),36,30))
    move(p.cap,shift(0,-lift)+pivot(spin(angle),36,21))
    const a=bump(t,118,206,351)
    show(p.ticks,a)
    move(p.ticks,shift(1.2*ramp(t,130,340),-1.6*ramp(t,130,340))+pivot(size(.54+.52*a),41,14))
  } else if(i===1){
    const k=ramp(t,60,472)
    const rotation=360*k-14*bump(t,0,77,162)+13*bump(t,316,432,512)-3*bump(t,464,518,590)
    const s=curve(t,0,1,71,.8,214,1.19,372,1.09,504,.97,590,1)
    move(p.planet,pivot(spin(rotation)+size(s)))
    const phi=Math.PI*(1.07+1.96*ramp(t,30,536))
    const a=bump(t,45,148,471)
    move(p.moon,shift(36,23)+spin(-26)+shift(14.4*Math.cos(phi),13.55*Math.sin(phi))+size(.36+.76*a))
    show(p.moon,clamp(a*2.7))
  } else if(i===2){
    const tilt=curve(t,0,0,66,6,170,-17,309,12,435,-5,515,2,625,0)
    const y=curve(t,0,0,60,1.1,184,-3.4,324,.95,431,-.54,546,0)
    const stretch=curve(t,0,1,64,.82,163,1.14,324,.9,423,1.055,534,1)
    move(p.tote,shift(0,y)+pivot(spin(tilt)+size(1+(1-stretch)*.5,stretch),36,19))
    p.bagPath.setAttribute('d',bagD(curve(t,0,0,93,.48,218,-1.64,343,.91,458,-.3,540,0)))
    const a=bump(t,120,235,402),b=bump(t,198,300,465)
    move(p.spark,shift(47.4,17.5-6.5*ramp(t,115,420))+spin(-21+42*ramp(t,120,370))+size(a*.98))
    move(p.starlet,shift(50,21-4*ramp(t,190,460))+size(.46*b))
  } else {
    const y=curve(t,0,0,62,.9,180,-1.8,265,.25,357,-1,492,0)
    move(p.voice,shift(0,y)+pivot(spin(8*bump(t,0,78,200)-7*bump(t,180,262,364)+3*bump(t,280,369,469)),36,23))
    move(p.stand,pivot(size(1,1-.12*bump(t,0,83,170)+.08*bump(t,104,183,312)),36,31))
    for(let j=0;j<3;j++){
      const u=t-j*42
      const amp=(bump(u,55,159,258)+.78*bump(u,216,311,461))
      const x=8.9+2.95*j+1.2*ramp(u,60,449)
      const h=amp*[3.4,5.2,2.4][j]
      set(p['wave'+j],{d:`M${val(36-x)} ${val(20-h)}v${val(2*h)}M${val(36+x)} ${val(20-h)}v${val(2*h)}`,opacity:val(clamp(amp*4))})
    }
  }
}


// Each instance uses one animation clock. Switching targets samples the live pose,
// so a tap can interrupt a spring or drag without jumping back to the last tab.
const idle = i => ({x:centers[i],w:72,h:46,lift:0,spot:0,hit:i,down:0,
   colors:centers.map((_,j)=>+(i===j))})
const indexAt=x=>clamp(Math.round((x-39)/72),0,3)
const activeHex = h=>/^#[a-f\d]{6}$/i.test(h)?h:'#333333'
function mixColor(color,amount) {
  const values=[188,186,186].map((a,i)=>Math.round(lerp(a,parseInt(color.slice(1+i*2,3+i*2),16),amount)))
  return 'rgb('+values.join(',')+')'
}
function sample(initial,mode,selected,hit,dragX,t,quick){
  const target=centers[selected],dist=Math.abs(target-initial.x)
  const diff=target-initial.x
  if(mode==='rest'||quick) return idle(selected)
  if(mode==='press'){
    const u=1-(1-clamp(t/113))**3,same=selected===hit
    return {...initial,hit,spot:lerp(initial.spot,same ? .24 : 1,u),down:lerp(initial.down,1,u),
      x:lerp(initial.x,target,u),w:lerp(initial.w,same?77:70,u),h:lerp(initial.h,same?52:44.5,u),
      lift:lerp(initial.lift,same ? .94 : .34,u),
      colors:initial.colors.map((v,j)=>lerp(v,j===hit ? (same?1:.72) : +(j===selected),u))}
  }
  if(mode==='drag'){
    const u=ramp(t,0,70)
    return {x:dragX,w:lerp(initial.w,80,u),h:lerp(initial.h,54,u),lift:1,
      spot:0,hit:indexAt(dragX),down:0,
      colors:centers.map(x=>smooth(1-Math.abs(x-dragX)/64))}
  }
  // Fast leading edge and slower tail. Keep the glass inside the near and far end caps.
  const span=mode==='release'?145:216+42*clamp(dist/216)
  const u=clamp(t/span)
  const run=1-(1-u)**3*(1+2.5*u)
  const ring=(mode==='release'?1.05:1.55)*bump(t,span*.63,span*.99,span+94)
  const x=initial.x+diff*run+Math.sign(diff)*ring*clamp(dist/23)
  const flash=ramp(t,0,78)*(1-ramp(t,152,440))
  const lift=lerp(initial.lift,1,ramp(t,0,82))*(1-ramp(t,135,435))
  const stretch=4*run*(1-run)*Math.min(dist*.28,35)
  const w=lerp(initial.w,72,ramp(t,0,197))+stretch+4.6*flash-1.5*bump(t,234,312,417)
  const h=lerp(initial.h,46,ramp(t,0,195))+6.2*flash-1.55*bump(t,48,107,172)
  const tint=ramp(t,0,155)
  return {x,w:Math.min(w,2*(Math.min(x,296-x)+4.6)),h,lift,
    spot:lerp(initial.spot,.8,ramp(t,0,40))*(1-ramp(t,40,195)),hit:selected,down:initial.down*(1-ramp(t,0,92)),
    colors:initial.colors.map((v,j)=>lerp(v,+(j===selected),tint))}
}

const validIndex=i=>Number.isInteger(i)&&i>=0&&i<4
/**
 * Mount in a width-constrained DOM element or an array of synchronized preview hosts.
 * onChange(index) only fires on a user commit. setIndex(index) is silent.
 * The separate avatar triggers onProfile() and never changes the four-tab model.
 */
export function mountRikalmBar(host, options={}){
  const views=(Array.isArray(host)?host:[host]).map(el=>makeView(el,options.avatar||'',options.labels||labels))
  const rm=window.matchMedia('(prefers-reduced-motion: reduce)')
  const reduced=()=>options.reducedMotion??rm.matches
  let selected=validIndex(options.index)?options.index:0
  let initial=idle(selected),mode='rest',hit=selected,dragX=0,gesture=null
  let accent=activeHex(options.activeColor),rate=1,clock=0,prev=performance.now(),frame=0,disposed=false
  let start=0,actionAt=-Infinity,acting=-1,profileAt=-Infinity,pressedAt=-Infinity,profileHeld=false
  function now(){
    const actual=performance.now()
    clock+=(actual-prev)*rate
    prev=actual
    return clock
  }
  const get=t=>sample(initial,mode,selected,hit,dragX,t-start,reduced())
  function paint(){
    if(disposed)return
    const time=now(),t=time-start,quiet=reduced()
    if(quiet||((mode==='glide'||mode==='release')&&t>=460))mode='rest'
    const pose=get(time),a=time-actionAt,pt=time-profileAt
    const profileScale=quiet?1:profileHeld?lerp(1,.89,ramp(time-pressedAt,0,104)):
      curve(pt,0,.91,134,1.083,277,.979,414,1)
    const profileTilt=quiet||profileHeld?0:curve(pt,0,0,119,-7,239,3,399,0)
    for (const {p,btn} of views) {
      move(p.lens,shift(pose.x,26)+size(pose.w/72,pose.h/46))
      show(p.clear,pose.lift)
      set(p.spot,{cx:centers[pose.hit],opacity:val(pose.spot)})
      for(let i=0;i<4;i++){
        const part=p['g'+i]
        const playing=i===acting&&a<634&&!quiet
        const press=i===pose.hit?pose.down:0
        const lens=pose.lift*smooth(1-Math.abs(pose.x-centers[i])/47)
        const kick=playing?curve(a,0,0,65,-.095,195,.109,335,-.018,458,.023,570,0):0
        const mag=1-.125*press+.074*lens+kick
        const pull=(pose.x-centers[i])*lens*.075
        move(part,shift(pull,0)+pivot(size(mag)))
        const amt=pose.colors[i]
        const reveal=playing&&accent!=='#333333'
        const tone=mixColor(reveal||(mode==='press'&&hit===i&&i!==selected)?'#333333':accent,amt)
        part.setAttribute('color',tone)
        const top=p['paint'+i]
        top.style.display=reveal?'':'none'
        if(reveal) {
          p['fill'+i].setAttribute('r',val(20*ramp(a,197,470)))
          top.setAttribute('color',accent)
        }
        p['raw'+i].style.display=playing?'none':''
        p['motion'+i].style.display=playing?'':'none'
        if(playing)iconAction(p,i,a)
        if(i===selected)btn[i].setAttribute('aria-current','page')
        else btn[i].removeAttribute('aria-current')
      }
      move(p.avatar,pivot(spin(profileTilt)+size(profileScale),332,26))
      set(p.ring,{stroke:accent,opacity:quiet?0:profileHeld ? .6 : val(.68*(1-ramp(pt,125,396)))})
    }
    if(!quiet&&((mode==='press'&&t<115)||(mode==='drag'&&t<72)||mode==='glide'||mode==='release'||
       a<650||pt<430||(profileHeld&&time-pressedAt<108)))queue()
  }
  function queue(){
    if(!frame&&!disposed)frame=requestAnimationFrame(()=>{frame=0;paint()})
  }
  function begin(i){
    const time=now()
    initial=get(time);hit=i;start=time;mode='press'
    acting=-1;actionAt=-Infinity
    paint()
  }
  function settle(i,notify=true,play=true,short=false){
    if(!validIndex(i)||disposed)return
    const time=now()
    initial=get(time);start=time;mode=short?'release':'glide'
    const old=selected
    selected=hit=i;acting=play?i:-1;actionAt=play?time:-Infinity
    paint()
    if(notify){
      if(old===i) options.onReselect?.(i)
      else options.onChange?.(i)
    }
  }
  function drag(x){
    dragX=clamp(x,38,257)
    if(mode!=='drag'){
      const time=now()
      initial=get(time);mode='drag';start=time;acting=-1;actionAt=-Infinity
    }
    paint()
  }
  function profile(notify=true){
    profileHeld=false;profileAt=now()
    paint()
    if(notify)options.onProfile?.()
  }
  const bindings=[]
  function on(target,type,fn){
    target.addEventListener(type,fn)
    bindings.push(()=>target.removeEventListener(type,fn))
  }
  const locate=(panel,e)=>(e.clientX-panel.getBoundingClientRect().left)*358/panel.getBoundingClientRect().width
  function cancel(){
    const g=gesture
    gesture=null
    if(!g)return
    if(g.me){profileHeld=false;profileAt=-Infinity;paint()}
    else settle(selected,false,false,true)
    if(g.element.hasPointerCapture(g.id))g.element.releasePointerCapture(g.id)
  }
  for(const {panel,btn,track,me} of views){
    on(panel,'contextmenu',e=>e.preventDefault())
    for(const element of [track,me]){
      on(element,'pointerdown',e=>{
        if(e.button!==0||!e.isPrimary||gesture)return
        e.preventDefault()
        options.onInteract?.()
        const x=locate(panel,e)
        const i=indexAt(x)
        gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dragging:false,i,element,me:element===me}
        element.setPointerCapture(e.pointerId)
        if(element===me){profileHeld=true;pressedAt=now();paint()}
        else begin(i)
      })
      on(element,'pointermove',e=>{
        const g=gesture
        if(!g||e.pointerId!==g.id||g.me||element!==g.element)return
        if(Math.abs(e.clientX-g.x)>4)g.dragging=true
        if(g.dragging)drag(locate(panel,e))
      })
      on(element,'pointerup',e=>{
        const g=gesture
        if(!g||e.pointerId!==g.id||element!==g.element)return
        const r=element.getBoundingClientRect()
        if(e.clientY<r.top-28||e.clientY>r.bottom+28||e.clientX<r.left-25||e.clientX>r.right+25){cancel();return}
        gesture=null
        if(g.me)profile()
        else settle(g.dragging?indexAt(locate(panel,e)):g.i,true,true,g.dragging)
      })
      on(element,'pointercancel',e=>{if(e.pointerId===gesture?.id)cancel()})
      on(element,'lostpointercapture',e=>{if(e.pointerId===gesture?.id)cancel()})
    }
    btn.forEach((b,i)=>{
      on(b,'click',e=>{
        if(e.detail!==0)return
        options.onInteract?.()
        i===4?profile():settle(i)
      })
      on(b,'keydown',e=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
        e.preventDefault()
        options.onInteract?.()
        const next=e.key==='Home'?0:e.key==='End'?3:(Math.min(i,3)+(e.key==='ArrowRight'?1:3))%4
        btn[next].focus({preventScroll:true})
        settle(next)
      })
    })
  }
  on(window,'blur',cancel)
  paint()
  return {
    get index(){return selected},
    setIndex(i,animate=true){
      if(!validIndex(i))return
      if(gesture)cancel()
      if(animate)settle(i,false)
      else{selected=hit=i;mode='rest';acting=-1;actionAt=-Infinity;paint()}
    },
    setActiveColor(hex){accent=activeHex(hex);paint()},
    setAvatar(src){views.forEach(v=>v.p.face.setAttribute('href',src||''))},
    setRate(speed){now();rate=clamp(+speed||1,.2,3)},
    animateProfile(){profile(false)},
    destroy(){
      cancel();disposed=true
      cancelAnimationFrame(frame);bindings.forEach(fn=>fn())
      views.forEach(v=>v.panel.remove())
    }
  }
}
