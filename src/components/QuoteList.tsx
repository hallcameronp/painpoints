import type { Review } from '@/data/types';
import styles from './QuoteList.module.css';

type Props = { quotes: Review[] };

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className={styles.stars}
      aria-label={`${rating} out of 5 stars`}
    >
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  );
}

export default function QuoteList({ quotes }: Props) {
  return (
    <div className={styles.list}>
      <div className={styles.listLabel}>Top Quotes</div>
      {quotes.length === 0 && (
        <div className={styles.empty}>No quotes available.</div>
      )}
      {quotes.map(review => (
        <div key={review.review_id} className={styles.card}>
          <blockquote className={styles.quote}>"{review.quote}"</blockquote>
          <div className={styles.meta}>
            <Stars rating={review.star_rating} />
            <span>👍 {review.helpfulness_count.toLocaleString()} found helpful</span>
          </div>
        </div>
      ))}
    </div>
  );
}
