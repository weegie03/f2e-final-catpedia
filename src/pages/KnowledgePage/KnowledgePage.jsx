// 冷知識 /knowledge（組員 A 移植：legacy/knowledge.html、legacy/css/knowledge.css、legacy/js/knowledge.js）
// 資料用 useKnowledge() 取得
import PagePlaceholder from '../../components/PagePlaceholder/PagePlaceholder';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function KnowledgePage() {
  usePageTitle('kn.pageTitle');
  return <PagePlaceholder titleKey="nav.knowledge" owner="組員 A" legacy="legacy/knowledge.html" />;
}
