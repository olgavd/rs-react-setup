import { Link } from 'react-router';
import type { Character } from '../types/character';
import styles from '../pages/CharactersPage.module.css';

interface CharacterCardProps {
  character: Character;
  isSelected: boolean;
  queryString: string;
}

export function CharacterCard({ character, isSelected, queryString }: CharacterCardProps) {
  const detailPath = queryString
    ? `/characters/${character.id}?${queryString}`
    : `/characters/${character.id}?page=1`;

  return (
    <li>
      <Link
        to={detailPath}
        className={isSelected ? `${styles.cardLink} ${styles.activeCard}` : styles.cardLink}
      >
        <img src={character.image} alt={character.name} className={styles.cardImage} />
        <div className={styles.cardBody}>
          <h2 className={styles.cardTitle}>{character.name}</h2>
          <p className={styles.cardMeta}>
            {character.status} — {character.species}
          </p>
        </div>
      </Link>
    </li>
  );
}
