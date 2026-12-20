import React, { useState } from 'react';
import ResultSummary from '../components/ResultSummary';
import ShareCardDialog from '../components/ShareCardDialog';

function RetryIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 1 0-2.3 6.3" />
      <path d="M20 4v7h-7" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15V4" />
      <path d="M8 8l4-4 4 4" />
      <path d="M5 14v5h14v-5" />
    </svg>
  );
}

export default function Result({
  detailedStats,
  playerName,
  roomResults,
  handleRestart,
  onOpenProfile
}) {
  const [isShareOpen, setIsShareOpen] = useState(false);

  if (!detailedStats) return null;

  return (
    <>
      <div className="screen-scroll sky-bg">
        <div className="result-page">
          <ResultSummary
            finalType={detailedStats.finalType}
            pairs={detailedStats.pairs}
            playerName={playerName}
            crew={roomResults}
            actions={
              <>
                <button type="button" onClick={handleRestart} className="report-action report-action-primary">
                  <RetryIcon />
                  ออกผจญภัยใหม่อีกครั้ง (Retry Adventure)
                </button>

                {onOpenProfile && (
                  <button type="button" onClick={onOpenProfile} className="report-action">
                    <HistoryIcon />
                    ดูประวัติการทำแบบทดสอบ (History)
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsShareOpen(true)}
                  className="report-action"
                  aria-haspopup="dialog"
                >
                  <ShareIcon />
                  แชร์ผลลัพธ์ (Share)
                </button>
              </>
            }
          />
        </div>
      </div>

      <ShareCardDialog
        open={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        finalType={detailedStats.finalType}
        pairs={detailedStats.pairs}
        playerName={playerName}
      />
    </>
  );
}
