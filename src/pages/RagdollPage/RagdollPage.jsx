// 布偶貓介紹頁 /breeds/ragdoll（組員 B 移植：legacy/ragdoll.html、legacy/css/ragdoll.css、legacy/js/ragdoll.js）
// 照片在 public/assets/images/ragdoll-seal.jpg 等，用 asset('assets/images/ragdoll-seal.jpg') 取得路徑
// 「布偶貓養成小遊戲」按鈕連到 /game/ragdoll
import PagePlaceholder from '../../components/PagePlaceholder/PagePlaceholder';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function RagdollPage() {
  usePageTitle('ragdoll.pageTitle');
  return <PagePlaceholder titleKey="ragdoll.crumb" owner="組員 B" legacy="legacy/ragdoll.html" />;
}
