import React from 'react';
import { PortraitFrame, RadarChart } from './ResultVisuals';
import { getMbtiTypeInfo } from '../data/mbtiTypes';

// ชื่อด้านทั้ง 4 คู่ ใช้เป็นหัวข้อในแผง "สัญญาณการเอาชีวิตรอด"
const PAIR_LABELS = {
  'I-E': 'พลังงาน',
  'S-N': 'การรับรู้',
  'T-F': 'การตัดสินใจ',
  'J-P': 'รูปแบบการใช้ชีวิต'
};

function pairLabel(pair, index) {
  return PAIR_LABELS[`${pair.dim1}-${pair.dim2}`] || `ด้านที่ ${index + 1}`;
}

/**
 * รายงานผลลัพธ์ฉบับเต็ม ใช้ร่วมกันระหว่างหน้าผลลัพธ์ตอนจบเกม
 * และหน้าต่างดูผลย้อนหลังในหน้าโปรไฟล์
 *
 * ข้อมูลเชิงบรรยาย (ชื่อประเภท, สรุปตัวตน, ตัวละครคาปิบาร่า, จุดแข็ง/จุดอ่อน,
 * ความเข้ากันได้, best match, team role) ดึงมาจากตาราง MBTI ทั้ง 16 ประเภท
 * ใน src/data/mbtiTypes.js
 */
export default function ResultSummary({
  finalType,
  pairs,
  playerName,
  meta,
  crew = [],
  actions,
  titleId,
  characterSrc
}) {
  const list = Array.isArray(pairs) ? pairs : [];
  const crewList = Array.isArray(crew) ? crew : [];
  const typeInfo = getMbtiTypeInfo(finalType);
  const typeCode = finalType ? String(finalType).trim().toUpperCase() : '';
  // วิดีโอตัวละครแยกตาม MBTI type — ไฟล์อยู่ใน public/videos/characters/<TYPE>.mp4
  const typeVideoSrc = typeCode ? `/videos/characters/${typeCode}.mp4` : undefined;
  const typePosterSrc = typeCode ? `/videos/characters/posters/${typeCode}.jpg` : undefined;
  const portraitVideoSrc = characterSrc || typeVideoSrc;

  return (
    <article className="report">
      <h2 id={titleId} className="report-banner">ผลการวิเคราะห์ตัวตนฉบับสมบูรณ์</h2>
      <p className="report-subtitle">
        บันทึกพฤติกรรมการเอาชีวิตรอดของ: <strong>{playerName || ''}</strong>
      </p>
      {meta && <p className="report-meta">{meta}</p>}

      <div className="report-top">
        <PortraitFrame
          videoSrc={portraitVideoSrc}
          poster={typePosterSrc}
          alt={`วิดีโอตัวละครคาปิบาร่าประจำประเภท ${typeCode}`.trim()}
        />

        <div className="report-identity">
          <div className="report-type-row">
            <div className="report-type-badge">
              <span className="report-type-code">{finalType}</span>
              <span className="report-type-tag">MBTI TYPE</span>
            </div>

            <div className="report-type-copy">
              {typeInfo ? (
                <>
                  <p className="report-type-name">
                    {typeInfo.enName} — {typeInfo.thName}
                  </p>
                  <p className="report-type-en">
                    ชื่อประเภทอ้างอิงจาก 16Personalities: {typeInfo.reference}
                  </p>
                  <p className="report-type-alias">
                    ฉายาบนเกาะ · {typeInfo.alias}
                  </p>
                  <p className="report-type-traits">
                    {typeInfo.keywords.map((keyword) => (
                      <span className="report-keyword" key={keyword}>
                        {keyword}
                      </span>
                    ))}
                  </p>
                </>
              ) : (
                <>
                  <p className="report-type-name" />
                  <p className="report-type-en" />
                  <p className="report-type-traits" />
                </>
              )}
            </div>
          </div>

          <section className="report-panel report-summary">
            <h3 className="report-panel-title">บันทึกสรุปตัวตน</h3>
            <p className="report-summary-text">{typeInfo?.summary || ''}</p>
            {typeInfo && (
              <p className="report-character">
                <span className="report-character-label">ตัวละคร</span>
                {typeInfo.character}
              </p>
            )}
          </section>

          <div className="report-traits">
            <section className="report-panel report-strengths">
              <h3 className="report-panel-title">จุดแข็ง</h3>
              <ul className="report-bullets">
                {(typeInfo?.strengths || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="report-panel report-weaknesses">
              <h3 className="report-panel-title">จุดอ่อน</h3>
              <ul className="report-bullets">
                {(typeInfo?.weaknesses || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div className="report-middle">
        <section className="report-panel report-radar">
          <h3 className="report-panel-title">สัดส่วนของแต่ละด้าน (0-100%)</h3>
          <RadarChart pairs={list} finalType={finalType} />
        </section>

        <section className="report-panel report-signals">
          <h3 className="report-panel-title">สัญญาณการเอาชีวิตรอด</h3>

          <div className="report-signal-list">
            {list.map((pair, index) => {
              const firstDominant = pair.dominant === pair.dim1;
              return (
                <div className="report-signal" key={`${pair.dim1}-${pair.dim2}-${index}`}>
                  <div className="report-signal-head">
                    <span className="report-signal-label">{pairLabel(pair, index)}</span>
                    <span className="report-signal-values">
                      <span className={firstDominant ? 'is-dim1' : 'is-muted'}>
                        {pair.dim1} {pair.pct1}%
                      </span>
                      <span className={firstDominant ? 'is-muted' : 'is-dim2'}>
                        {pair.dim2} {pair.pct2}%
                      </span>
                    </span>
                  </div>

                  <div
                    className="report-signal-track"
                    role="img"
                    aria-label={`${pairLabel(pair, index)}: ${pair.dim1} ${pair.pct1}% และ ${pair.dim2} ${pair.pct2}%`}
                  >
                    <span className="report-signal-fill-1" style={{ width: `${pair.pct1}%` }} />
                    <span className="report-signal-fill-2" style={{ width: `${pair.pct2}%` }} />
                  </div>

                  {/* TODO: คำอธิบายสั้นใต้แถบ */}
                  <p className="report-signal-note" />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="report-bottom">
        <section className="report-panel report-compat">
          <h3 className="report-panel-title">ความเข้ากันได้บนเกาะ</h3>
          <p className="report-compat-text">
            {typeInfo ? (
              <>
                <strong>
                  {typeInfo.compatible.type} • {typeInfo.compatible.name}
                </strong>
                {' — '}
                {typeInfo.compatible.description}
              </>
            ) : null}
          </p>
        </section>

        <section className="report-panel report-mini">
          <h3 className="report-mini-title">BEST TEAM MATCH</h3>
          <p className="report-mini-text">
            {typeInfo
              ? `${typeInfo.compatible.type} — ${typeInfo.compatible.name}`
              : ''}
          </p>
        </section>

        <section className="report-panel report-mini">
          <h3 className="report-mini-title">TEAM ROLE</h3>
          <p className="report-mini-text">{typeInfo?.teamRole || ''}</p>
        </section>
      </div>

      {crewList.length > 0 && (
        <section className="report-panel report-crew">
          <h3 className="report-panel-title">ผลการสำรวจของลูกเรือร่วมทริป</h3>
          <ul className="report-crew-list">
            {crewList.map((member, index) => (
              <li className="report-crew-row" key={`${member.playerName}-${index}`}>
                <span>{member.playerName}</span>
                <strong>{member.result}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      {actions && <div className="report-actions">{actions}</div>}
    </article>
  );
}
