import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXPRESSION_MODES, SIGNING_ZONES } from '../data/signingExplorerData';
import { ArrowRightIcon, CameraIcon, CheckIcon, RotateIcon } from './Icons';
import StatusBadge from './StatusBadge';

const SVG_WIDTH = 360;
const SVG_HEIGHT = 310;

const DEFAULT_FRAME = {
  x: 52,
  y: 16,
  scale: 1,
};

function getFrameDimensions(scale) {
  const width = Math.round(256 / scale);
  const height = Math.round(264 / scale);
  return {
    width: Math.min(width, SVG_WIDTH - 12),
    height: Math.min(height, SVG_HEIGHT - 12),
  };
}

function clampFramePosition(x, y, scale) {
  const { width, height } = getFrameDimensions(scale);
  return {
    x: Math.max(6, Math.min(x, SVG_WIDTH - width - 6)),
    y: Math.max(14, Math.min(y, SVG_HEIGHT - height - 6)),
  };
}

function evaluateFraming(frame) {
  const { width, height } = getFrameDimensions(frame.scale);
  const left = frame.x;
  const right = frame.x + width;
  const top = frame.y;
  const bottom = frame.y + height;

  if (frame.scale > 1.2) {
    return {
      variant: 'warning',
      status: 'Too Close — Hands Clipped',
      feedback:
        'Zoomed too close: hands and elbows may fall outside the frame. Slide Distance back toward Ideal.',
    };
  }
  if (frame.scale < 0.85) {
    return {
      variant: 'info',
      status: 'Far View — Smaller Hand Detail',
      feedback:
        'You fit inside the frame, though sitting slightly closer gives clearer finger and facial detail.',
    };
  }
  if (top > 42) {
    return {
      variant: 'warning',
      status: 'Face / Eyebrows Cut Off',
      feedback:
        'Move the camera frame up so your face, eyebrows, and forehead stay visible.',
    };
  }
  if (bottom < 256) {
    return {
      variant: 'warning',
      status: 'Hands Cut Off at Bottom',
      feedback:
        'Move the camera frame lower so both hands and wrists remain visible.',
    };
  }
  if (left > 68 || right < 292) {
    return {
      variant: 'warning',
      status: 'Off-Center — Edge Clipped',
      feedback:
        'Center yourself horizontally so wide two-handed signs stay inside the frame.',
    };
  }
  return {
    variant: 'success',
    status: 'Optimal ISL Framing',
    feedback:
      'Great framing: face, upper torso, wrists, and all fingers are centered inside the signing space.',
  };
}

/**
 * Detailed anatomical SVG hand (palm, thumb, and 4 articulated fingers).
 */
function HandFigure({ side, isHighlighted, onSelect, onKeySelect }) {
  const transform =
    side === 'left'
      ? 'translate(96, 172) rotate(-8)'
      : 'translate(264, 172) scale(-1, 1) rotate(-8)';

  const fill = isHighlighted ? '#dbeafe' : '#ffffff';
  const stroke = isHighlighted ? '#2563eb' : '#475569';
  const strokeWidth = isHighlighted ? 2 : 1.5;

  return (
    <g
      transform={transform}
      role="button"
      tabIndex={0}
      aria-pressed={isHighlighted}
      aria-label={`Inspect Hands & Fingers (${side} hand)`}
      className="explorer-hotspot"
      onClick={onSelect}
      onKeyDown={onKeySelect}
    >
      <rect x="-26" y="-38" width="54" height="56" rx="12" fill="transparent" />

      <path
        d={[
          'M -12 24',
          'L -15 8',
          'L -20 -13',
          'C -20.5 -17 -15 -17.5 -14 -13',
          'L -10 1',
          'L -10 -24',
          'C -10 -28.5 -4 -28.5 -3.5 -24',
          'L -3 0',
          'L -2 -29',
          'C -2 -34 4.5 -34 4.5 -29',
          'L 5 0',
          'L 7 -24',
          'C 7.5 -28.5 13.5 -28 13.5 -23.5',
          'L 12 4',
          'L 20 -6',
          'C 23.5 -9.5 27.5 -5 24.5 -1',
          'L 15 15',
          'L 12 24',
          'Z',
        ].join(' ')}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <path
        d="M -9 9 Q 2 5 10 11"
        fill="none"
        stroke={isHighlighted ? '#3b82f6' : '#94a3b8'}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M -14 -2 H 10"
        fill="none"
        stroke={isHighlighted ? '#93c5fd' : '#cbd5e1'}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  );
}

export default function SigningSpaceExplorer() {
  const [activeTab, setActiveTab] = useState('zones'); // 'zones' | 'expressions'
  const [selectedZoneId, setSelectedZoneId] = useState('hands');
  const [expressionId, setExpressionId] = useState('statement');
  const [frame, setFrame] = useState(DEFAULT_FRAME);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef(null);
  const dragStateRef = useRef(null);

  const activeZone =
    SIGNING_ZONES.find((zone) => zone.id === selectedZoneId) || SIGNING_ZONES[0];
  const activeExpression =
    EXPRESSION_MODES.find((mode) => mode.id === expressionId) || EXPRESSION_MODES[0];

  const { width: frameWidth, height: frameHeight } = getFrameDimensions(frame.scale);
  const { x: clampedX, y: clampedY } = clampFramePosition(frame.x, frame.y, frame.scale);
  const framingResult = evaluateFraming({ ...frame, x: clampedX, y: clampedY });

  function selectZone(zoneId) {
    setSelectedZoneId(zoneId);
    setActiveTab('zones');
  }

  function selectExpressionTab() {
    setActiveTab('expressions');
    setSelectedZoneId('face');
  }

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0 || !stageRef.current) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);

      const rect = stageRef.current.getBoundingClientRect();
      dragStateRef.current = {
        startClientX: event.clientX,
        startClientY: event.clientY,
        startFrameX: clampedX,
        startFrameY: clampedY,
        scaleX: SVG_WIDTH / rect.width,
        scaleY: SVG_HEIGHT / rect.height,
      };
      setIsDragging(true);
    },
    [clampedX, clampedY]
  );

  const handlePointerMove = useCallback((event) => {
    const drag = dragStateRef.current;
    if (!drag || !event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const dx = (event.clientX - drag.startClientX) * drag.scaleX;
    const dy = (event.clientY - drag.startClientY) * drag.scaleY;

    setFrame((prev) => {
      const next = clampFramePosition(
        drag.startFrameX + dx,
        drag.startFrameY + dy,
        prev.scale
      );
      return { ...prev, ...next };
    });
  }, []);

  const handleLostCapture = useCallback(() => {
    dragStateRef.current = null;
    setIsDragging(false);
  }, []);

  function handleFrameKeyDown(event) {
    const step = 12;
    let dx = 0;
    let dy = 0;
    if (event.key === 'ArrowLeft') dx = -step;
    if (event.key === 'ArrowRight') dx = step;
    if (event.key === 'ArrowUp') dy = -step;
    if (event.key === 'ArrowDown') dy = step;
    if (dx === 0 && dy === 0) return;

    event.preventDefault();
    setFrame((prev) => {
      const next = clampFramePosition(prev.x + dx, prev.y + dy, prev.scale);
      return { ...prev, ...next };
    });
  }

  function handleResetFrame() {
    setFrame(DEFAULT_FRAME);
  }

  function makeKeyHandler(zoneId) {
    return (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectZone(zoneId);
      }
    };
  }

  const headTransform =
    expressionId === 'wh'
      ? 'rotate(-4 180 86)'
      : expressionId === 'yesno'
        ? 'translate(0 -2.5)'
        : undefined;

  const leftBrowPath =
    expressionId === 'yesno'
      ? 'M158 61 Q166 54 174 60'
      : expressionId === 'wh'
        ? 'M158 63 Q166 66 174 68'
        : 'M158 63 Q166 61 174 63';

  const rightBrowPath =
    expressionId === 'yesno'
      ? 'M186 60 Q194 54 202 61'
      : expressionId === 'wh'
        ? 'M186 68 Q194 66 202 63'
        : 'M186 63 Q194 61 202 63';

  const frameAccent = framingResult.variant === 'warning' ? '#d97706' : '#2563eb';
  const isZone = (id) => selectedZoneId === id;

  return (
    <div className="card explorer-card">
      <div className="explorer-header">
        <div>
          <span className="section-eyebrow">Interactive Studio</span>
          <h2 className="section-title">Signing Space &amp; Expression Guide</h2>
          <p className="step-card__text">
            Tap any body part on the person or drag the blue box—details update right beside the
            figure with no scrolling needed.
          </p>
        </div>
        <StatusBadge variant={framingResult.variant} label={framingResult.status} />
      </div>

      <div className="explorer-grid">
        {/* Left Column: Person SVG + Framing Slider */}
        <div className="explorer-stage-col">
          <div className="explorer-stage" ref={stageRef}>
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="explorer-svg"
              role="img"
              aria-label="Interactive upper-body signing space diagram with articulated hands, clickable body zones, and draggable camera frame handle"
            >
              <rect x="0" y="0" width={SVG_WIDTH} height={SVG_HEIGHT} rx="10" fill="#f8fafc" />

              {/* Neutral ISL Signing Space Zone */}
              <g
                role="button"
                tabIndex={0}
                aria-pressed={isZone('chest')}
                aria-label="Inspect Neutral Signing Space"
                className="explorer-hotspot"
                onClick={() => selectZone('chest')}
                onKeyDown={makeKeyHandler('chest')}
              >
                <ellipse
                  cx="180"
                  cy="190"
                  rx="132"
                  ry="92"
                  fill={isZone('chest') ? 'rgba(37, 99, 235, 0.14)' : '#eff6ff'}
                  stroke={isZone('chest') ? '#2563eb' : '#dbeafe'}
                  strokeWidth={isZone('chest') ? 2.25 : 1.5}
                  strokeDasharray={isZone('chest') ? 'none' : '5 4'}
                />
                <text
                  x="180"
                  y="297"
                  fontSize="10.5"
                  fontWeight={isZone('chest') ? '700' : '500'}
                  fill={isZone('chest') ? '#1e3a8a' : '#64748b'}
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  Neutral ISL Signing Space
                </text>
              </g>

              {/* Torso & Shoulders */}
              <g
                role="button"
                tabIndex={0}
                aria-pressed={isZone('chest')}
                aria-label="Inspect Chest and Neutral Signing Space"
                className="explorer-hotspot"
                onClick={() => selectZone('chest')}
                onKeyDown={makeKeyHandler('chest')}
              >
                <path
                  d="M114 150 C114 132 140 124 180 124 C220 124 246 132 246 150 L252 272 L108 272 Z"
                  fill={isZone('chest') ? '#dbeafe' : '#e2e8f0'}
                  stroke={isZone('chest') ? '#2563eb' : '#64748b'}
                  strokeWidth={isZone('chest') ? 2 : 1.5}
                />
                <path
                  d="M158 126 Q180 142 202 126"
                  fill="none"
                  stroke={isZone('chest') ? '#2563eb' : '#94a3b8'}
                  strokeWidth="1.5"
                />
              </g>

              {/* Neck */}
              <rect
                x="167"
                y="106"
                width="26"
                height="24"
                rx="8"
                fill="#ffffff"
                stroke="#64748b"
                strokeWidth="1.5"
              />

              {/* Arms */}
              <g>
                <path
                  d="M120 148 L74 216 L96 196"
                  fill="none"
                  stroke={isZone('wrists') ? '#2563eb' : '#64748b'}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M120 148 L74 216 L96 196"
                  fill="none"
                  stroke={isZone('wrists') ? '#eff6ff' : '#f1f5f9'}
                  strokeWidth="18.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M240 148 L286 216 L264 196"
                  fill="none"
                  stroke={isZone('wrists') ? '#2563eb' : '#64748b'}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M240 148 L286 216 L264 196"
                  fill="none"
                  stroke={isZone('wrists') ? '#eff6ff' : '#f1f5f9'}
                  strokeWidth="18.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Wrists & Motion Arcs */}
              <g
                role="button"
                tabIndex={0}
                aria-pressed={isZone('wrists')}
                aria-label="Inspect Wrists & Forearms"
                className="explorer-hotspot"
                onClick={() => selectZone('wrists')}
                onKeyDown={makeKeyHandler('wrists')}
              >
                <path
                  d="M120 148 L74 216 L96 200"
                  fill="none"
                  stroke="transparent"
                  strokeWidth="28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M240 148 L286 216 L264 200"
                  fill="none"
                  stroke="transparent"
                  strokeWidth="28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="96"
                  cy="200"
                  rx="14"
                  ry="7"
                  transform="rotate(-8 96 200)"
                  fill={isZone('wrists') ? '#bfdbfe' : '#e2e8f0'}
                  stroke={isZone('wrists') ? '#2563eb' : '#64748b'}
                  strokeWidth={isZone('wrists') ? 2 : 1.25}
                />
                <ellipse
                  cx="264"
                  cy="200"
                  rx="14"
                  ry="7"
                  transform="rotate(8 264 200)"
                  fill={isZone('wrists') ? '#bfdbfe' : '#e2e8f0'}
                  stroke={isZone('wrists') ? '#2563eb' : '#64748b'}
                  strokeWidth={isZone('wrists') ? 2 : 1.25}
                />
                {isZone('wrists') && (
                  <>
                    <path
                      d="M54 216 Q50 183 68 162"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M306 216 Q310 183 292 162"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  </>
                )}
              </g>

              {/* Detailed Hands */}
              <HandFigure
                side="left"
                isHighlighted={isZone('hands')}
                onSelect={() => selectZone('hands')}
                onKeySelect={makeKeyHandler('hands')}
              />
              <HandFigure
                side="right"
                isHighlighted={isZone('hands')}
                onSelect={() => selectZone('hands')}
                onKeySelect={makeKeyHandler('hands')}
              />

              {/* Head, Hair, Chin & Face */}
              <g transform={headTransform} style={{ transition: 'transform 180ms ease' }}>
                <ellipse cx="147" cy="76" rx="4.5" ry="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.4" />
                <ellipse cx="213" cy="76" rx="4.5" ry="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.4" />

                <g
                  role="button"
                  tabIndex={0}
                  aria-pressed={isZone('head')}
                  aria-label="Inspect Chin & Forehead"
                  className="explorer-hotspot"
                  onClick={() => selectZone('head')}
                  onKeyDown={makeKeyHandler('head')}
                >
                  <path
                    d="M150 66 C150 42 162 34 180 34 C198 34 210 42 210 66 C210 90 197 112 180 112 C163 112 150 90 150 66 Z"
                    fill={isZone('head') ? '#eff6ff' : '#ffffff'}
                    stroke={isZone('head') ? '#2563eb' : '#64748b'}
                    strokeWidth={isZone('head') ? 2.25 : 1.6}
                  />
                  <path
                    d="M150 64 C150 40 163 30 180 30 C197 30 210 40 210 64 C204 50 192 46 180 46 C168 46 156 50 150 64 Z"
                    fill="#334155"
                  />
                </g>

                <g
                  role="button"
                  tabIndex={0}
                  aria-pressed={isZone('face')}
                  aria-label="Inspect Face & Eyebrows"
                  className="explorer-hotspot"
                  onClick={() => selectZone('face')}
                  onKeyDown={makeKeyHandler('face')}
                >
                  <rect
                    x="154"
                    y="52"
                    width="52"
                    height="48"
                    rx="12"
                    fill={isZone('face') ? 'rgba(37, 99, 235, 0.1)' : 'transparent'}
                    stroke={isZone('face') ? '#2563eb' : 'transparent'}
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <path d={leftBrowPath} fill="none" stroke="#1e3a8a" strokeWidth="2.4" strokeLinecap="round" />
                  <path d={rightBrowPath} fill="none" stroke="#1e3a8a" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="166" cy="72" r="2.7" fill="#0f172a" />
                  <circle cx="194" cy="72" r="2.7" fill="#0f172a" />
                  <path
                    d="M180 72 L178.5 81 L182 82"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={
                      expressionId === 'yesno'
                        ? 'M171 91 Q180 95 189 91'
                        : expressionId === 'wh'
                          ? 'M172 92 L188 92'
                          : 'M170 90 Q180 96 190 90'
                    }
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              </g>

              {/* Camera Frame Boundary */}
              <rect
                x={clampedX}
                y={clampedY}
                width={frameWidth}
                height={frameHeight}
                rx="8"
                fill="none"
                stroke={frameAccent}
                strokeWidth="2.25"
                strokeDasharray="6 4"
                pointerEvents="none"
              />

              {/* Dedicated Draggable Handle Pill */}
              <g
                transform={`translate(${clampedX + 8}, ${clampedY - 10})`}
                className={`drag-handle ${isDragging ? 'dragging' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Camera frame handle. Drag or use arrow keys to move."
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onLostPointerCapture={handleLostCapture}
                onKeyDown={handleFrameKeyDown}
              >
                <rect x="0" y="0" width="122" height="22" rx="5" fill={frameAccent} />
                <text
                  x="61"
                  y="14.5"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#ffffff"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  Drag Camera Frame
                </text>
              </g>
            </svg>
          </div>

          <div className="explorer-frame-controls">
            <label htmlFor="camera-distance-slider" className="explorer-slider-label">
              <span>Camera Zoom / Distance</span>
              <span className="result-count">
                {frame.scale > 1.2 ? 'Too Close' : frame.scale < 0.85 ? 'Far' : 'Ideal'}
              </span>
            </label>
            <div className="explorer-slider-row">
              <input
                id="camera-distance-slider"
                type="range"
                min="0.78"
                max="1.4"
                step="0.02"
                value={frame.scale}
                onChange={(e) =>
                  setFrame((prev) => {
                    const nextScale = parseFloat(e.target.value);
                    const nextPos = clampFramePosition(prev.x, prev.y, nextScale);
                    return { scale: nextScale, ...nextPos };
                  })
                }
                className="explorer-range"
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minBlockSize: '2.1rem', padding: '0.25rem 0.7rem', fontSize: '0.8125rem' }}
                onClick={handleResetFrame}
              >
                <RotateIcon size={14} />
                <span>Reset</span>
              </button>
            </div>
            <p className="explorer-framing-note" aria-live="polite">
              {framingResult.feedback}
            </p>
          </div>
        </div>

        {/* Right Column: Clean Segmented Tabs (Body Zones | Facial Expressions) */}
        <div className="explorer-info-col">
          <div className="explorer-tabs" role="tablist" aria-label="Signing guide sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'zones'}
              className={`explorer-tab-btn ${activeTab === 'zones' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('zones')}
            >
              Body Zones
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'expressions'}
              className={`explorer-tab-btn ${activeTab === 'expressions' ? 'is-active' : ''}`}
              onClick={selectExpressionTab}
            >
              Facial Expressions
            </button>
          </div>

          {activeTab === 'zones' ? (
            <div className="explorer-tab-panel" role="tabpanel">
              <div>
                <p className="output-label" style={{ marginBlockEnd: '0.5rem' }}>
                  Select Body Zone
                </p>
                <div className="zone-pills" role="group" aria-label="Signing body zones">
                  {SIGNING_ZONES.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      className="filter-pill"
                      aria-pressed={zone.id === selectedZoneId}
                      onClick={() => selectZone(zone.id)}
                    >
                      {zone.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="explorer-detail-box" aria-live="polite">
                <div className="explorer-detail-box__head">
                  <h3>{activeZone.label}</h3>
                  <span className="vocab-category-tag">{activeZone.role}</span>
                </div>
                <p className="step-card__text">{activeZone.description}</p>
                <div className="explorer-tip-row">
                  <span className="footer-check-icon">
                    <CheckIcon size={14} />
                  </span>
                  <span>
                    <strong>Camera Tip:</strong> {activeZone.cameraTip}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="explorer-tab-panel" role="tabpanel">
              <div>
                <p className="output-label" style={{ marginBlockEnd: '0.5rem' }}>
                  Try Expression Mode
                </p>
                <div className="zone-pills" role="group" aria-label="Expression grammar modes">
                  {EXPRESSION_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      className="filter-pill"
                      aria-pressed={mode.id === expressionId}
                      onClick={() => {
                        setExpressionId(mode.id);
                        setSelectedZoneId('face');
                      }}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="explorer-detail-box" aria-live="polite">
                <div className="explorer-detail-box__head">
                  <h3>{activeExpression.label}</h3>
                  <span className="vocab-category-tag">Watch the face on the left</span>
                </div>
                <div className="expression-preview">
                  <div className="expression-gloss-row">
                    {activeExpression.glossExample.map((token) => (
                      <span key={token} className="gloss-token">
                        {token}
                      </span>
                    ))}
                  </div>
                  <p className="expression-sentence">
                    &ldquo;{activeExpression.englishOutput}&rdquo;
                  </p>
                </div>
                <div className="explorer-tip-row">
                  <span className="footer-check-icon">
                    <CheckIcon size={14} />
                  </span>
                  <span>
                    <strong>Posture:</strong> {activeExpression.eyebrowDesc} &mdash;{' '}
                    {activeExpression.note}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="explorer-cta-row">
            <Link to="/translator" className="btn btn-primary">
              <CameraIcon size={18} />
              <span>Try Framing in Live Translator</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
