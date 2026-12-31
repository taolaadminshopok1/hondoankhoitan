import React, { useEffect, useState } from 'react';
import type { DialogueChoice, DialogueLine, InventoryItem } from '../engine/gameplay/QuestManager';
import { horrorAudio } from '../engine/audio/HorrorAudioEngine';
import { CubeIcon, FlameIcon, FlashlightIcon, CompassIcon } from './Icons';

interface DialogueSystemProps {
  lines: DialogueLine[];
  choices?: DialogueChoice[] | null;
  onAdvanceComplete: () => void;
  onSelectChoice?: (choice: DialogueChoice) => void;
}

const assetUrl = (p: string) => `${import.meta.env.BASE_URL}${p}`;

export const DialogueSystem: React.FC<DialogueSystemProps> = ({
  lines,
  choices,
  onAdvanceComplete,
  onSelectChoice,
}) => {
  const [idx, setIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const line = lines[idx];

  useEffect(() => {
    setIdx(0);
    setCharCount(0);
  }, [lines]);

  useEffect(() => {
    if (!line) return;
    setCharCount(0);
    const timer = window.setInterval(() => {
      setCharCount((c) => {
        if (c >= line.text.length) {
          window.clearInterval(timer);
          return c;
        }
        if (c % 3 === 0) horrorAudio.playTypewriterTick();
        return c + 1;
      });
    }, 26);
    return () => window.clearInterval(timer);
  }, [line, idx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!line) return;
      if (choices && idx === lines.length - 1 && charCount >= line.text.length && onSelectChoice) {
        if (e.code === 'Digit1' && choices[0]) onSelectChoice(choices[0]);
        if (e.code === 'Digit2' && choices[1]) onSelectChoice(choices[1]);
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (charCount < line.text.length) {
          setCharCount(line.text.length);
        } else if (idx + 1 < lines.length) {
          setIdx(idx + 1);
        } else if (!choices) {
          onAdvanceComplete();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [line, idx, charCount, lines.length, choices, onAdvanceComplete, onSelectChoice]);

  if (!line) return null;
  const doneTyping = charCount >= line.text.length;
  const showChoices = Boolean(choices && idx === lines.length - 1 && doneTyping);

  return (
    <div className="dialogue-box" role="dialog" aria-live="polite">
      {line.portrait && (
        <img src={assetUrl(line.portrait)} alt={line.speaker} className="dialogue-portrait" />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="dialogue-speaker">{line.speaker}</div>
        <p className="dialogue-text">{line.text.slice(0, charCount)}</p>

        {showChoices && choices && onSelectChoice ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {choices.map((ch, i) => (
              <button
                key={ch.endingId}
                type="button"
                className="btn-primary"
                onClick={() => onSelectChoice(ch)}
              >
                [{i + 1}] {ch.label}
              </button>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                if (!doneTyping) setCharCount(line.text.length);
                else if (idx + 1 < lines.length) setIdx(idx + 1);
                else onAdvanceComplete();
              }}
            >
              {idx + 1 < lines.length ? 'Tiếp tục [Enter]' : 'Đóng [Enter]'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface QuickInventoryBarProps {
  items: InventoryItem[];
  activeIndex: number;
  onSelect: (idx: number) => void;
}

export const QuickInventoryBar: React.FC<QuickInventoryBarProps> = ({ items, activeIndex, onSelect }) => {
  const renderIcon = (id: InventoryItem['id']) => {
    if (id === 'oil_lamp' || id === 'brass_lighter') return <FlameIcon size={16} />;
    if (id === 'red_string_key') return <CompassIcon size={16} />;
    if (id === 'cassette_1999') return <CubeIcon size={16} />;
    return <FlashlightIcon size={16} />;
  };

  return (
    <div className="quick-inventory">
      {[0, 1, 2, 3, 4].map((slot) => {
        const it = items[slot];
        return (
          <button
            key={slot}
            type="button"
            disabled={!it}
            className={`inv-slot ${it && activeIndex === slot ? 'active' : ''}`}
            title={it ? `${it.name} — ${it.desc}` : `Ô trống ${slot + 1}`}
            onClick={() => it && onSelect(slot)}
          >
            <span className="inv-key">{slot + 1}</span>
            {it ? (
              <>
                {renderIcon(it.id)}
                <span className="inv-name">{it.name.split(' ').slice(0, 2).join(' ')}</span>
              </>
            ) : (
              <span className="inv-empty">—</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
