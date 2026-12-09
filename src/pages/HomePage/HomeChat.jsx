// ④ 首頁最下面：貓咪聊天室最新 3 篇貼文（沒登入也看得到）
//   沒登入 → 下面一顆「快速註冊／登入一起來聊」，登入後直接帶去聊天室
//   已登入 → 下面一顆「去貓咪聊天室看看最新消息」
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PostCard from '../../components/PostCard/PostCard';
import Reveal from '../../components/Reveal/Reveal';
import { useBreeds, usePosts } from '../../api/queries';
import { Html, useI18n } from '../../i18n/useI18n';
import { selectUser } from '../../store/authSlice';
import styles from './HomeChat.module.css';

const SHOW = 3;
const latest = (posts) => posts.slice(0, SHOW); // 貼文本來就是新的在前面

export default function HomeChat() {
  const { t } = useI18n();
  const user = useSelector(selectUser);
  const { data: breeds = [] } = useBreeds();
  const { data: posts = [], isPending, isError } = usePosts(latest);

  return (
    <section className={`section ${styles.chat}`} aria-labelledby="homeChatTitle">
      <div className="container">
        <Reveal as="header" className="section-head">
          <span className="eyebrow">Chat room</span>
          <Html as="h2" id="homeChatTitle" k="home.chatTitle" />
          <p>{t('home.chatDesc')}</p>
        </Reveal>

        {isPending && <p className="state-msg">{t('community.loading')}</p>}
        {isError && <p className="state-msg" role="alert">{t('community.loadError')}</p>}
        {!isPending && !isError && posts.length === 0 && <p className="state-msg">{t('community.empty')}</p>}

        <ul className={styles.list}>
          {posts.map((post, i) => (
            <Reveal as="li" key={post.id} delay={i * 0.08}>
              <PostCard post={post} breeds={breeds} className={styles.card} />
            </Reveal>
          ))}
        </ul>

        <Reveal className={styles.cta}>
          {user ? (
            <Link className="btn" to="/community">{t('home.chatGo')}</Link>
          ) : (
            <Link className="btn" to="/signin" state={{ from: '/community' }}>{t('home.chatJoin')}</Link>
          )}
        </Reveal>
      </div>
    </section>
  );
}
