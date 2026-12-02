// 關於 /about（組員 A 移植：legacy/about.html、legacy/css/about.css）
import PagePlaceholder from '../../components/PagePlaceholder/PagePlaceholder';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function AboutPage() {
  usePageTitle('about.pageTitle');
  return <PagePlaceholder titleKey="nav.about" owner="組員 A" legacy="legacy/about.html" />;
}
