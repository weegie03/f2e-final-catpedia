// 品種介紹頁底部「○○的貓奴們在聊」：最新 3 篇標了這個品種的貼文，連到聊天室（已篩好這個品種）
//   <BreedPosts breed={breed} breeds={breeds} />
import { Link } from 'react-router-dom';
import PostCard from '../PostCard/PostCard';
import Reveal from '../Reveal/Reveal';
import { useI18n } from '../../i18n/useI18n';
import { usePosts } from '../../api/queries';
import styles from './BreedPosts.module.css';

const SHOW = 3;

export default function BreedPosts({ breed, breeds }) {
  const { t, L } = useI18n();
  const name = L(breed, 'name');
  const { data: posts = [], isPending, isError } = usePosts();
  const mine = posts.filter((p) => p.breed === breed.id);

  return (
    <section className={`section ${styles.wrap}`} aria-labelledby="breedPostsTitle">
      <div className="container">
        <Reveal as="header" className={styles.head}>
          <h2 id="breedPostsTitle">{t('community.breedTitle', { name })}</h2>
          <Link className="text-btn" to={`/community?breed=${breed.id}`}>{t('community.breedMore')}</Link>
        </Reveal>

        {isPending && <p className="state-msg">{t('community.loading')}</p>}
        {isError && <p className="state-msg" role="alert">{t('community.loadError')}</p>}
        {!isPending && !isError && mine.length === 0 && (
          <div className={`sketch-card ${styles.empty}`}>
            <p>{t('community.emptyBreed', { name })}</p>
            <Link className="btn btn--paper" to={`/community?breed=${breed.id}`}>{t('community.breedFirst')}</Link>
          </div>
        )}
        <ul className={styles.list}>
          {mine.slice(0, SHOW).map((post, i) => (
            <Reveal as="li" key={post.id} delay={i * 0.05}>
              <PostCard post={post} breeds={breeds} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
