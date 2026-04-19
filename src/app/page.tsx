import reviews from '../../public/data/reviews.json';
import { getStagesSummary } from '@/data/loader';
import InteractiveViz from '@/components/InteractiveViz';
import type { Review } from '@/data/types';
import styles from './page.module.css';

export default function Home() {
  const stages = getStagesSummary(reviews as Review[]);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <h1>Where do Home Depot customers get stuck?</h1>
        <p>
          An analysis of {reviews.length.toLocaleString()}+ App Store reviews
          mapped to 11 customer journey stages.
        </p>
      </div>
      <InteractiveViz stages={stages} />
    </div>
  );
}
