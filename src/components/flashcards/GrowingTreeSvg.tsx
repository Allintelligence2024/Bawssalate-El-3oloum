// الشجرة النامية ذات المراحل الستّ (بذرة → شجرة مثمرة) لحصيلة جلسة البطاقات الذكية.

import { STADES_ARBRE } from '../../utils/flashcardsUI';

interface Props {
  stage: number; // 0..5
}

export default function GrowingTreeSvg({ stage }: Props) {
  const safeStage = Math.max(0, Math.min(STADES_ARBRE.length - 1, stage));

  return (
    <svg
      className="fc-tree-holder mx-auto"
      width="176"
      height="154"
      viewBox="0 0 120 110"
      role="img"
      aria-label={`الشجرة نمت إلى مرحلة: ${STADES_ARBRE[safeStage]}`}
    >
      <ellipse cx="60" cy="102" rx="35" ry="6" fill="#a9835a" />
      <ellipse cx="60" cy="99.5" rx="27" ry="4" fill="#c2a173" />

      <g className={`fc-tree-stage ${safeStage === 0 ? 'fc-tree-stage-show' : ''}`}>
        <ellipse cx="60" cy="96" rx="6.5" ry="4.6" fill="#5e3f0c" />
      </g>

      <g className={`fc-tree-stage ${safeStage === 1 ? 'fc-tree-stage-show' : ''}`}>
        <path d="M60 97C60 89 59 83 60 76" stroke="#3f8a24" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M60 79C54 76 52 69 53 64 59 66 61 73 60 79Z" fill="#57ad34" />
        <path d="M60 79C66 76 68 69 67 64 61 66 59 73 60 79Z" fill="#7ec24a" />
      </g>

      <g className={`fc-tree-stage ${safeStage === 2 ? 'fc-tree-stage-show' : ''}`}>
        <path d="M60 97C60 85 58 71 60 57" stroke="#3f8a24" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M60 75C51 72 47 62 48 55 56 58 60 66 60 75Z" fill="#4e9c2e" />
        <path d="M60 75C69 72 73 62 72 55 64 58 60 66 60 75Z" fill="#6fbf3f" />
      </g>

      <g className={`fc-tree-stage ${safeStage === 3 ? 'fc-tree-stage-show' : ''}`}>
        <path d="M60 97C60 81 57 59 60 41" stroke="#35701d" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M60 69C47 66 40 54 41 44 53 47 59 58 60 69Z" fill="#35701d" />
        <path d="M60 69C73 66 80 54 79 44 67 47 61 58 60 69Z" fill="#4e9c2e" />
        <path d="M60 49C53 46 50.5 37 51.5 31 58.5 34 60.5 42 60 49Z" fill="#57ad34" />
        <path d="M60 49C67 46 69.5 37 68.5 31 61.5 34 59.5 42 60 49Z" fill="#7ec24a" />
      </g>

      <g className={`fc-tree-stage ${safeStage === 4 ? 'fc-tree-stage-show' : ''}`}>
        <path d="M60 99C59 81 58 65 60 47" stroke="#6e4d15" strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <path d="M60 77C52 73 49 65 50 58M60 65C68 61 71 53 70 46" stroke="#6e4d15" strokeWidth="3.3" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="37" r="14.5" fill="#35701d" />
        <circle cx="43" cy="44" r="10.5" fill="#4e9c2e" />
        <circle cx="77" cy="44" r="10.5" fill="#4e9c2e" />
        <circle cx="52" cy="30" r="8.6" fill="#57ad34" />
        <circle cx="68" cy="30" r="8.6" fill="#57ad34" />
      </g>

      <g className={`fc-tree-stage ${safeStage === 5 ? 'fc-tree-stage-show' : ''}`}>
        <path d="M60 100C59 80 58 62 60 42" stroke="#5e3f0c" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M60 78C52 74 49 66 50 59M60 66C68 62 71 54 70 47" stroke="#5e3f0c" strokeWidth="3.6" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="36" r="15.5" fill="#2f6b1b" />
        <circle cx="42" cy="43" r="11.5" fill="#35701d" />
        <circle cx="78" cy="43" r="11.5" fill="#35701d" />
        <circle cx="51" cy="29" r="9.5" fill="#4e9c2e" />
        <circle cx="69" cy="29" r="9.5" fill="#4e9c2e" />
        <circle cx="50" cy="41" r="2.7" fill="#f2c15c" />
        <circle cx="70" cy="39" r="2.7" fill="#f2c15c" />
        <circle cx="60" cy="27" r="2.7" fill="#f2c15c" />
        <circle cx="60" cy="44" r="2.5" fill="#ffd98a" />
      </g>
    </svg>
  );
}
