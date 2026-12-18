function TrainIntro({ onSkip }) {
  return (
    <div
      className="railreserve-intro"
      role="status"
      aria-label="Welcome to RailReserve"
    >
      <div className="railreserve-intro-copy">
        <span className="railreserve-intro-icon" aria-hidden="true">R</span>
        <h1>Welcome to RailReserve</h1>
      </div>

      <div className="railreserve-track" aria-hidden="true" />
      <svg
        className="railreserve-train"
        viewBox="0 0 800 180"
        role="img"
        aria-label="A RailReserve locomotive pulling three passenger coaches"
      >
        <g className="railreserve-coach">
          <rect x="14" y="52" width="150" height="66" rx="8" />
          <path className="railreserve-coach-roof" d="M25 47h128l-9-10H34z" />
          <path className="railreserve-window" d="M28 63h25v20H28zm34 0h25v20H62zm34 0h25v20H96zm34 0h20v20h-20z" />
          <text x="89" y="103">RailReserve</text>
          <path className="railreserve-coach-stripe" d="M15 88h148v7H15z" />
          <path className="railreserve-coupler" d="M164 91h12v7h-12z" />
          <g className="railreserve-wheel" transform="translate(48 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
          <g className="railreserve-wheel" transform="translate(132 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
        </g>

        <g className="railreserve-coach" transform="translate(164)">
          <rect x="14" y="52" width="150" height="66" rx="8" />
          <path className="railreserve-coach-roof" d="M25 47h128l-9-10H34z" />
          <path className="railreserve-window" d="M28 63h25v20H28zm34 0h25v20H62zm34 0h25v20H96zm34 0h20v20h-20z" />
          <text x="89" y="103">RailReserve</text>
          <path className="railreserve-coach-stripe" d="M15 88h148v7H15z" />
          <path className="railreserve-coupler" d="M164 91h12v7h-12z" />
          <g className="railreserve-wheel" transform="translate(48 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
          <g className="railreserve-wheel" transform="translate(132 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
        </g>

        <g className="railreserve-coach" transform="translate(328)">
          <rect x="14" y="52" width="150" height="66" rx="8" />
          <path className="railreserve-coach-roof" d="M25 47h128l-9-10H34z" />
          <path className="railreserve-window" d="M28 63h25v20H28zm34 0h25v20H62zm34 0h25v20H96zm34 0h20v20h-20z" />
          <text x="89" y="103">RailReserve</text>
          <path className="railreserve-coach-stripe" d="M15 88h148v7H15z" />
          <path className="railreserve-coupler" d="M164 91h12v7h-12z" />
          <g className="railreserve-wheel" transform="translate(48 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
          <g className="railreserve-wheel" transform="translate(132 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
        </g>

        <g className="railreserve-locomotive">
          <path d="M506 57h133v61H506z" />
          <path className="railreserve-engine-nose" d="M639 74h88l31 44H639z" />
          <path className="railreserve-engine-cabin" d="M525 57V28q0-9 10-9h80q10 0 10 9v29z" />
          <path className="railreserve-engine-window" d="M541 28h31v22h-31zm39 0h29v22h-29z" />
          <path className="railreserve-engine-stripe" d="M507 87h211v8H507z" />
          <path className="railreserve-headlight" d="M746 91h10v13h-10z" />
          <text x="586" y="78">RAILRESERVE</text>
          <g className="railreserve-wheel" transform="translate(540 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
          <g className="railreserve-wheel" transform="translate(626 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
          <g className="railreserve-wheel" transform="translate(707 125)">
            <circle r="12" />
            <circle r="4" />
          </g>
        </g>
      </svg>

      <button type="button" className="railreserve-intro-skip" onClick={onSkip}>
        Skip intro
      </button>
    </div>
  );
}

export default TrainIntro;
