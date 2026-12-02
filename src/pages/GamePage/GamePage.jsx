// 布偶貓養成遊戲 /game/ragdoll（組員 B 移植：legacy/ragdoll_game.html、legacy/css/ragdoll_game.css、legacy/js/ragdoll_game.js）
// ▶ 遊戲進行中的狀態：store/gameSlice.js（Redux）
//     const game = useSelector((s) => s.game);  dispatch(applyChoice({ effects, good }));
// ▶ 遊戲結束時存紀錄到會員資料（react-query），「我的貓窩」就會出現：
//     const saveRecord = useSaveGameRecord();
//     saveRecord.mutate({ grown: true, goodChoices: game.goodChoices, total: 6, stats: game.stats });
import PagePlaceholder from '../../components/PagePlaceholder/PagePlaceholder';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function GamePage() {
  usePageTitle('game.pageTitle');
  return <PagePlaceholder titleKey="game.title" owner="組員 B" legacy="legacy/ragdoll_game.html" />;
}
