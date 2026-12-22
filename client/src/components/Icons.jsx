const paths = {
  box: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8M7.5 5.5l9 5"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  camera: <><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></>,
  audio: <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/></>,
  laptop: <><rect x="4" y="4" width="16" height="12" rx="2"/><path d="m4 16-2 3a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1l-2-3"/></>,
  tool: <><path d="M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4 3-3Z"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  loan: <><path d="M4 8h14l-4-4M20 16H6l4 4M18 8l-4 4M6 16l4-4"/></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  down: <><path d="m7 10 5 5 5-5"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  return: <><path d="M9 6 4 11l5 5M4 11h10a6 6 0 0 1 6 6v2"/></>,
};
export function Icon({ name, size = 20, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.box}</svg>;
}
export const categoryIcon = { Camera: 'camera', Audio: 'audio', Computing: 'laptop', Accessories: 'tool', Other: 'box' };

export function HeroArtwork() {
  return <svg className="hero-art" viewBox="0 0 330 170" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="caseFace" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#70a39b"/><stop offset="1" stopColor="#42776f"/></linearGradient>
    </defs>
    <g stroke="#78a59e" strokeOpacity=".22" strokeWidth="1">
      <path d="m0 130 160-82 170 85M0 148l160-82 170 85M0 166l160-82 170 85M30 170l146-75M65 170l127-65M100 170l108-56M135 170l89-46M170 170l70-36M205 170l51-26M240 170l32-17"/>
    </g>
    <g stroke="#a4c5b9" strokeWidth="1.5" strokeLinejoin="round">
      <path d="m60 99 119-55 101 38-119 58Z" fill="#82aaa0"/>
      <path d="M60 99v30l101 38v-27Z" fill="url(#caseFace)"/>
      <path d="m161 140 119-58v30l-119 55Z" fill="#376960"/>
      <path d="m60 110 101 38 119-57" stroke="#244f49"/>
      <path d="m81 110 13 5v12l-13-5zM130 129l13 5v12l-13-5z" fill="#e9b36b" stroke="#f3ca8f"/>
      <path d="m92 84 88-41 73 27-89 43Z" fill="#abc5b6"/>
      <path d="M92 84v17l72 28v-16Z" fill="#609087"/>
      <path d="m164 113 89-43v17l-89 42Z" fill="#47766d"/>
      <path d="m120 81 49-23 43 16-50 24Z" fill="#315c55"/>
      <path d="m139 76 25-12 27 10-25 12Z" fill="#dca65e" stroke="#f2c68b"/>
      <path d="m193 132 24-12v9l-24 12z" fill="#264f49"/>
    </g>
    <g fill="#edb96f"><circle cx="48" cy="61" r="2"/><circle cx="270" cy="40" r="2"/><path d="M286 57h10m-5-5v10" stroke="#edb96f" strokeWidth="1.5"/></g>
  </svg>;
}
