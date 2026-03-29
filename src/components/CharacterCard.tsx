import { Link } from 'react-router-dom';
import type { Character } from '../api/types';

function statusClasses(status: Character['status']) {
  if (status === 'Alive') {
    return { dot: 'cc-dot--alive', text: 'cc-status--alive' };
  }
  if (status === 'Dead') {
    return { dot: 'cc-dot--dead', text: 'cc-status--dead' };
  }
  return { dot: 'cc-dot--unknown', text: 'cc-status--unknown' };
}

interface Props {
  character: Character;
}

export function CharacterCard({ character }: Props) {
  const sc = statusClasses(character.status);

  return (
    <Link to={`/character/${character.id}`} className="cc-card">
      <div className="cc-image-wrap">
        <img
          className="cc-image"
          src={character.image}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          width={300}
          height={300}
        />
      </div>
      <div className="cc-body">
        <h2 className="cc-name">{character.name}</h2>
        <p className="cc-meta">{character.species}</p>
        <div className="cc-status-row">
          <span className={`cc-dot ${sc.dot}`} aria-hidden />
          <span className={`cc-status-text ${sc.text}`}>
            {character.status}
          </span>
        </div>
      </div>
    </Link>
  );
}
