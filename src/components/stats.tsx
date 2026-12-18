import { useEffect, useRef } from "react";
import { getTotalFollowers, numberFormat, type Stat } from "../data/stats";
import "./stats.css";

const CLOSE_DURATION = 200;

type StatsDialogProps = {
  stats: Stat[];
  open: boolean;
  onClose: () => void;
};

function StatsDialog({ stats, open, onClose }: StatsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.classList.remove("stats-dialog-closing");
      if (!dialog.open) dialog.showModal();
      return;
    }

    if (!dialog.open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }

    dialog.classList.add("stats-dialog-closing");
    const finish = () => {
      dialog.classList.remove("stats-dialog-closing");
      dialog.close();
    };
    const timer = window.setTimeout(finish, CLOSE_DURATION);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="stats-dialog"
      aria-labelledby="stats-title"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="stats-dialog-inner">
        <div className="stats-dialog-head">
          <h2 id="stats-title">Stats</h2>
          <button type="button" className="stats-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <p className="stats-total">
          {numberFormat.format(getTotalFollowers(stats))} <span>followers across socials</span>
        </p>

        <ul className="stats-list">
          {stats.map((stat) => (
            <li key={`${stat.network}-${stat.label}`}>
              <a href={stat.href} target="_blank" rel="noreferrer" className="stat">
                <span className="stat-value">{numberFormat.format(stat.value)}</span>
                <span className="stat-label">{stat.label}</span>
                <span className="stat-network">{stat.network} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

export default StatsDialog;
