// 首頁 /（組員 A 移植：legacy/index.html、legacy/css/home.css、legacy/js/home.js）
// 可以直接用：<CatScene breeds={breeds} />、utils/breedFilters.js 的篩選規則、useBreeds()、useKnowledge()
import PagePlaceholder from '../../components/PagePlaceholder/PagePlaceholder';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function HomePage() {
  usePageTitle('home.title');
  return <PagePlaceholder titleKey="nav.home" owner="組員 A" legacy="legacy/index.html" />;
}
