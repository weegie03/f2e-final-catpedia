// 會員頭貼：從有手繪圖的品種（breeds.json 的 scene.image）選一隻
//   <UserAvatar />                     顯示目前登入者的頭貼（我的貓窩、登入頁共用）
//   <UserAvatar breed={b} />           直接顯示某一隻（選頭貼的清單、聊天室貼文用）
// 圓框大小用 CSS 變數 --avatar-size 調（預設 120px）
// 臉的位置寫在 breeds.json 的 scene.avatar："x% y% 倍率"
//   x% y% = 臉在原圖的位置；倍率 = 圖要放大成圓框的幾倍高（臉會被放到圓框中間）
// 沒選過頭貼的人：依帳號算出固定的一隻，每次登入都一樣，不會一直換
import { useSelector } from 'react-redux';
import CatArt from '../CatArt/CatArt';
import { useAvatar, useBreeds } from '../../api/queries';
import { selectUser } from '../../store/authSlice';
import { asset } from '../../utils/storage';
import styles from './UserAvatar.module.css';

const FALLBACK_LOOK = { color: 'var(--surface-paper)', pattern: 'point', fluffy: true };

// 可以當頭貼的品種（有手繪圖的）
export const avatarBreeds = (breeds) => breeds.filter((b) => b.scene?.image);

// 帳號 → 固定的一隻貓（把 uid 的字元加總後取餘數）
export function defaultAvatarId(uid, breeds) {
  const list = avatarBreeds(breeds);
  if (!uid || !list.length) return null;
  const sum = [...String(uid)].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return list[sum % list.length].id;
}

// 某個帳號實際顯示的頭貼：選過、而且還在清單裡就用它，不然用固定的隨機貓
export const resolveAvatarId = (chosen, uid, breeds) =>
  (chosen && avatarBreeds(breeds).some((b) => b.id === chosen) ? chosen : defaultAvatarId(uid, breeds));

// 目前登入者的頭貼品種 id
export function useAvatarId() {
  const user = useSelector(selectUser);
  const { data: breeds = [] } = useBreeds();
  const { data: chosen } = useAvatar();
  return resolveAvatarId(chosen, user?.uid || user?.email, breeds);
}

function AvatarImage({ breed, className }) {
  const [x = '50%', y = '30%', zoom = '1'] = (breed.scene.avatar ?? '').split(' ');
  return (
    <span className={`${styles.avatar} ${className}`} style={{ '--ax': x, '--ay': y, '--az': zoom }} aria-hidden="true">
      <img src={asset(breed.scene.image)} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

export default function UserAvatar({ breed: given, className = '' }) {
  const { data: breeds = [] } = useBreeds();
  const id = useAvatarId();
  const breed = given || breeds.find((b) => b.id === id);
  if (!breed?.scene?.image) {
    return (
      <span className={`${styles.avatar} ${className}`} aria-hidden="true">
        <CatArt look={breed?.look ?? FALLBACK_LOOK} />
      </span>
    );
  }
  return <AvatarImage breed={breed} className={className} />;
}
