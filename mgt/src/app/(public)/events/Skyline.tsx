// The cable fans, deck and shoreline scale together on narrow screens.
export default function Skyline() {
  return (
    <svg viewBox="0 0 760 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="absolute right-0 bottom-0 h-full w-full sm:w-[75%] lg:w-[66%]">
      <defs>
        <radialGradient id="dusk" cx="66%" cy="68%" r="72%">
          <stop stopColor="#ffae4c"/><stop offset=".36" stopColor="#d55c27"/><stop offset=".72" stopColor="#60251c"/><stop offset="1" stopColor="#161313"/>
        </radialGradient>
        <linearGradient id="water" x2="0" y2="1"><stop stopColor="#77351e"/><stop offset="1" stopColor="#191315"/></linearGradient>
        <linearGradient id="sunset" x2="0" y2="1"><stop stopColor="#ffe2a0"/><stop offset="1" stopColor="#ff9f27"/></linearGradient>
      </defs>
      <rect width="760" height="300" fill="url(#dusk)"/>
      <circle cx="504" cy="162" r="79" fill="url(#sunset)"/>
      <g fill="none" stroke="#361c1a" strokeWidth="2" strokeLinecap="round">
        <path d="M332 75q8 -2 13 4q4 -9 12 -10M377 56q5 0 9 4q3 -6 8 -7M638 77q6 -2 11 4q3 -6 10 -7"/>
      </g>
      <path fill="#7c3826" d="M0 225Q200 172 310 214T552 207T760 193V242H0Z"/>
      <g fill="#492522">
        {Array.from({ length: 49 }, (_, i) => {
          const h = 12 + (i * 43 % 35) + (i > 38 ? i * 21 % 65 : 0);
          return <rect key={i} x={i*16} y={240-h} width={12 + i%7} height={h}/>;
        })}
      </g>
      <path fill="#29191b" d="M611 240v-69h14v69h22v-98h7v-9h11v9h5v98h22V113h3v-9h6V91h2v13h6v9h5v127h7v-77h25v77z"/>
      <rect y="236" width="760" height="64" fill="url(#water)"/>
      {Array.from({length: 22}, (_,i)=><rect key={i} x={430 + i*47%120} y={238 + i*13%60} width={15+i*11%63} height="1.6" rx="1" fill="#ffa84b" opacity={0.7-i*.025}/>)}
      <g fill="#171315">
        <path d="M0 222Q310 174 760 219v8Q310 187 0 234Z"/>
        {Array.from({length: 14},(_,i)=><path key={i} d={`M${i*59} ${205 + (i-6)**2*.55}l5 9v34h6v-34l5-9Z`}/>)}
        {[{x:356,y:82,span:154},{x:573,y:128,span:107}].map(({x,y,span})=>(
          <g key={x}>
            {Array.from({length: 13},(_,i)=>(
              <path key={i} d={`M${x-span+i*span/16} ${205+(x-365-span+i*span/16)**2*.00013}L${x} ${y+6+i*3}L${x+span-i*span/16} ${201+(x-365+span-i*span/16)**2*.00013}`} stroke="#22171a" strokeWidth="1" fill="none"/>
            ))}
            <path d={`M${x-3} ${y}h6L${x+17} 244h-9L${x} ${y+45}L${x-8} 244h-9Z`}/>
            <rect x={x-20} y="243" width="40" height="5" rx="1"/>
          </g>
        ))}
      </g>
      <path d="M0 220Q310 172 760 217" fill="none" stroke="#ffcc6d" strokeWidth="2.5" strokeDasharray="2 12"/>
    </svg>
  );
}
