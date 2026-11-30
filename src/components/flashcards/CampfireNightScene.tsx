// مشهد المخيّم الليلي — يظهر بسلاسة في وضع «مراجعة المساء» خلف البطاقات الذكية.

import type { CSSProperties } from 'react';

interface Props {
  actif: boolean;
}

export default function CampfireNightScene({ actif }: Props) {
  return (
    <div
      className={`fc-scene-night ${actif ? 'fc-scene-night-on' : ''}`}
      aria-hidden="true"
    >
      <svg className="fc-night-stars" viewBox="0 0 800 220" preserveAspectRatio="xMidYMin slice">
        <circle className="fc-star" style={{ '--t': '2.6s', '--dl': '0s' } as CSSProperties} cx="70" cy="34" r="1.6" />
        <circle className="fc-star" style={{ '--t': '3.4s', '--dl': '.7s' } as CSSProperties} cx="165" cy="72" r="1.2" />
        <circle className="fc-star" style={{ '--t': '2.9s', '--dl': '1.4s' } as CSSProperties} cx="265" cy="26" r="1.9" />
        <circle className="fc-star" style={{ '--t': '4.0s', '--dl': '.4s' } as CSSProperties} cx="385" cy="58" r="1.3" />
        <circle className="fc-star" style={{ '--t': '3.1s', '--dl': '2.0s' } as CSSProperties} cx="490" cy="32" r="1.7" />
        <circle className="fc-star" style={{ '--t': '2.4s', '--dl': '1.0s' } as CSSProperties} cx="610" cy="64" r="1.4" />
        <circle className="fc-star" style={{ '--t': '3.8s', '--dl': '.2s' } as CSSProperties} cx="725" cy="24" r="1.6" />
        <circle className="fc-star" style={{ '--t': '3.2s', '--dl': '1.7s' } as CSSProperties} cx="545" cy="96" r="1.1" />
        <circle className="fc-star" style={{ '--t': '2.8s', '--dl': '.9s' } as CSSProperties} cx="220" cy="108" r="1.2" />
      </svg>

      <div className="fc-moon" />

      <svg className="fc-tree-line" viewBox="0 0 800 130" preserveAspectRatio="none">
        <path
          fill="#040d07"
          d="M0 130V80l22-18 11 15 15-28 16 25 13-11 18 18 10-24 18 28 14-14 21 20 12-30 19 30 13-11 17 17 14-26 16 27 11-15 22 22 12-28 18 26 13-12 20 19 13-22 17 24 15-13 20 21 15-26 18 26 14-12 18 18 12-24 19 25 14-14 22 22 12-28 18 27 13-11 20 19 13-22 18 24 16-14 22 22 14-27 19 27 14-12 20 19 14-23 19 25 16-13 24 23V130Z"
        />
      </svg>

      <div className="fc-campfire">
        <svg width="124" height="134" viewBox="0 0 118 128">
          <ellipse cx="18" cy="112" rx="8.4" ry="6" fill="#5a5f58" />
          <ellipse cx="40" cy="117" rx="9.4" ry="6.4" fill="#474c45" />
          <ellipse cx="64" cy="117" rx="9.4" ry="6.2" fill="#5a5f58" />
          <ellipse cx="88" cy="112" rx="8.4" ry="6" fill="#474c45" />
          <rect x="26" y="96" width="66" height="10" rx="5" fill="#4a2c14" transform="rotate(-8 59 101)" />
          <rect x="26" y="96" width="66" height="10" rx="5" fill="#5d3a1c" transform="rotate(8 59 101)" />
          <path
            className="fc-flame"
            style={{ '--t': '.5s', '--dl': '0s' } as CSSProperties}
            d="M59 98 C 44 84 47 55 59 37 C 71 55 74 84 59 98Z"
            fill="#f26d1d"
            opacity=".95"
          />
          <path
            className="fc-flame"
            style={{ '--t': '.38s', '--dl': '.12s' } as CSSProperties}
            d="M59 96 C 49 84 51 62 59 48 C 67 62 69 84 59 96Z"
            fill="#ffc46b"
          />
          <path
            className="fc-flame"
            style={{ '--t': '.3s', '--dl': '.22s' } as CSSProperties}
            d="M59 92 C 53 84 55 68 59 58 C 63 68 65 84 59 92Z"
            fill="#fff3c4"
          />
        </svg>
        <span className="fc-cmp-spark" style={{ '--t': '2s', '--dl': '0s', left: '46px', '--dx': '-16px' } as CSSProperties} />
        <span className="fc-cmp-spark" style={{ '--t': '2.5s', '--dl': '.8s', left: '62px', '--dx': '9px' } as CSSProperties} />
        <span className="fc-cmp-spark" style={{ '--t': '2.2s', '--dl': '1.5s', left: '74px', '--dx': '19px' } as CSSProperties} />
      </div>

      <span className="fc-firefly" style={{ '--t': '9s', '--dl': '0s', left: '22%', bottom: '160px' } as CSSProperties} />
      <span className="fc-firefly" style={{ '--t': '11s', '--dl': '2.4s', left: '72%', bottom: '210px' } as CSSProperties} />
      <span className="fc-firefly" style={{ '--t': '10s', '--dl': '4.8s', left: '48%', bottom: '126px' } as CSSProperties} />
    </div>
  );
}
