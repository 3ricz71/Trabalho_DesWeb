export default function CircuitBackground() {
  return (
    <div className="circuit-bg" aria-hidden="true">
      <svg
        className="circuit-bg__svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="circuit-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="circuit-vignette" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.85" />
          </radialGradient>
        </defs>

        {/* Trilhas estáticas (base do circuito) */}
        <g className="circuit-bg__base">
          <path d="M 0 120 H 220 L 280 180 H 520 L 580 120 H 860" />
          <path d="M 0 320 H 160 L 210 270 H 420 L 490 340 H 710" />
          <path d="M 0 680 H 260 L 330 610 H 610 L 670 670 H 950" />
          <path d="M 1440 160 H 1180 L 1110 230 H 860 L 800 170 H 620" />
          <path d="M 1440 480 H 1220 L 1160 420 H 920 L 850 490 H 640" />
          <path d="M 1440 760 H 1140 L 1060 680 H 780 L 720 740 H 480" />
          <path d="M 280 0 V 180 M 210 900 V 680 L 280 610 V 450" />
          <path d="M 1110 0 V 230 M 1160 900 V 420" />
          <path d="M 520 180 V 340 L 580 400 V 610" />
          <path d="M 920 230 V 420 M 850 490 V 680" />
        </g>

        {/* Pulsos azuis animados percorrendo as trilhas */}
        <g className="circuit-bg__pulses" filter="url(#circuit-glow)">
          <path
            className="circuit-pulse circuit-pulse--1"
            d="M 0 120 H 220 L 280 180 H 520 L 580 120 H 860"
          />
          <path
            className="circuit-pulse circuit-pulse--2"
            d="M 0 320 H 160 L 210 270 H 420 L 490 340 H 710"
          />
          <path
            className="circuit-pulse circuit-pulse--3"
            d="M 0 680 H 260 L 330 610 H 610 L 670 670 H 950"
          />
          <path
            className="circuit-pulse circuit-pulse--4"
            d="M 1440 160 H 1180 L 1110 230 H 860 L 800 170 H 620"
          />
          <path
            className="circuit-pulse circuit-pulse--5"
            d="M 1440 480 H 1220 L 1160 420 H 920 L 850 490 H 640"
          />
          <path
            className="circuit-pulse circuit-pulse--6"
            d="M 1440 760 H 1140 L 1060 680 H 780 L 720 740 H 480"
          />
          <path
            className="circuit-pulse circuit-pulse--7"
            d="M 210 900 V 680 L 280 610 V 450"
          />
          <path
            className="circuit-pulse circuit-pulse--8"
            d="M 1160 900 V 420"
          />
        </g>

        {/* Nós / pontos de solda do circuito */}
        <g className="circuit-bg__nodes">
          <circle cx="280" cy="180" r="4" />
          <circle cx="520" cy="180" r="4" />
          <circle cx="860" cy="120" r="5" className="circuit-node--glow" />
          <circle cx="210" cy="270" r="4" />
          <circle cx="710" cy="340" r="5" className="circuit-node--glow" />
          <circle cx="330" cy="610" r="4" />
          <circle cx="950" cy="670" r="5" className="circuit-node--glow" />
          <circle cx="1110" cy="230" r="4" />
          <circle cx="620" cy="170" r="5" className="circuit-node--glow" />
          <circle cx="1160" cy="420" r="4" />
          <circle cx="640" cy="490" r="5" className="circuit-node--glow" />
          <circle cx="1060" cy="680" r="4" />
          <circle cx="480" cy="740" r="5" className="circuit-node--glow" />
          <circle cx="280" cy="450" r="5" className="circuit-node--glow" />
          <circle cx="580" cy="610" r="4" />
          <circle cx="850" cy="680" r="4" />
        </g>

        <rect width="1440" height="900" fill="url(#circuit-vignette)" />
      </svg>
    </div>
  );
}