import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useToast } from '../../components/Toast/ToastProvider';
import { useSaveGameRecord } from '../../api/queries';
import { applyChoice, nextStage, finishGame, resetGame } from '../../store/gameSlice';
import { asset } from '../../utils/storage';
import { createGoodChoiceIndexes, getEarlyEnding, getEnding } from './gameData';
import { GAME_CONFIGS } from './gameConfigs';
import GameMeters from './GameMeters';
import { ChoiceFeedbackDialog, EndingDialog } from './GameDialogs';
import styles from './GamePage.module.css';

export default function GamePage() {
  const { breedId } = useParams();
  const normalizedId = breedId === 'british' ? 'british-shorthair' : (breedId || 'ragdoll');
  const config = GAME_CONFIGS[normalizedId];

  usePageTitle(config ? `${config.prefix}.pageTitle` : 'game.pageTitle');
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { breed, stage, stats, goodChoices, finished } = useSelector((s) => s.game);
  const saveRecord = useSaveGameRecord();

  const [choiceOrder, setChoiceOrder] = useState(createGoodChoiceIndexes);
  const [feedbackKey, setFeedbackKey] = useState(null);
  const [endingModalOpen, setEndingModalOpen] = useState(false);
  const savedRef = useRef(false);

  const activeBreed = config?.breedId;

  useEffect(() => {
    if (!activeBreed) return;
    const wantsNew = searchParams.get('new') === '1';
    if (wantsNew || breed !== activeBreed) {
      dispatch(resetGame(activeBreed));
      setChoiceOrder(createGoodChoiceIndexes());
      setFeedbackKey(null);
      setEndingModalOpen(false);
      savedRef.current = false;
      if (wantsNew) {
        searchParams.delete('new');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, setSearchParams, dispatch, breed, activeBreed]);

  const ending = useMemo(() => {
    if (!config || !finished) return null;
    return getEnding(stats, stage, config.prefix, config.stages.length);
  }, [config, finished, stats, stage]);

  const displayedChoices = useMemo(() => {
    if (!config) return [];
    const current = config.stages[stage];
    if (!current) return [];
    const good = current.choices.find((c) => c.good);
    const bad = current.choices.find((c) => !c.good);
    return choiceOrder[stage] === 0 ? [good, bad] : [bad, good];
  }, [config, stage, choiceOrder]);

  if (!config) {
    return <Navigate to="/breeds" replace />;
  }

  const { prefix, returnTo, babyImg, matureImg, babyPos, maturePos, stages } = config;

  const handleChoose = (choice) => {
    if (finished || feedbackKey) return;
    dispatch(applyChoice({ effects: choice.effects, good: choice.good }));
    setFeedbackKey(choice.feedback);
  };

  const handleFeedbackContinue = () => {
    if (!feedbackKey) return;
    const nextIdx = stage + 1;
    setFeedbackKey(null);
    dispatch(nextStage());
    if (getEarlyEnding(stats, nextIdx, prefix, stages.length) || nextIdx >= stages.length) {
      dispatch(finishGame());
      setEndingModalOpen(true);
      if (!savedRef.current) {
        savedRef.current = true;
        saveRecord.mutate({
          breed: activeBreed,
          grown: nextIdx >= stages.length && !getEarlyEnding(stats, nextIdx, prefix, stages.length),
          goodChoices,
          total: stages.length,
          stats,
        });
      }
    }
  };

  const handleRestart = () => {
    dispatch(resetGame(activeBreed));
    setChoiceOrder(createGoodChoiceIndexes());
    setFeedbackKey(null);
    setEndingModalOpen(false);
    savedRef.current = false;
    toast(t(`${prefix}.restarted`), 'success');
  };

  const isKitten = stage < 3 && !finished;
  const endedEarly = finished && stage < stages.length;
  const currentStage = stages[stage];

  return (
    <div className={`container ${styles.gamePage}`}>
      <section className={`sketch-card ${styles.gameWindow}`} aria-labelledby="gameTitle">
        <header className={styles.gameToolbar}>
          <button className={styles.gameToolbarRestart} type="button" onClick={handleRestart}>
            {t('game.restart')}
          </button>
          <h1 id="gameTitle">{t(`${prefix}.title`)}</h1>
          <button
            className={styles.gameToolbarClose}
            type="button"
            aria-label={t('game.closeLabel')}
            onClick={() => navigate(returnTo)}
          >
            ×
          </button>
        </header>

        <div className={styles.gameContent}>
          <div className={styles.gameStage}>
            <GameMeters keys={['health', 'hunger']} stats={stats} side="left" />

            <section className={styles.gamePetPanel} aria-label={t('game.petPanelLabel')}>
              <div className={styles.gamePetFrame}>
                <div
                  className={styles.gamePetArt}
                  role="img"
                  aria-label={t(isKitten ? `${prefix}.kittenAlt` : `${prefix}.adultAlt`)}
                >
                  <img
                    className={styles.gamePetPhoto}
                    src={asset(isKitten ? babyImg : matureImg)}
                    alt=""
                    style={{ '--pos': isKitten ? babyPos : maturePos }}
                  />
                </div>
              </div>
              <div className={styles.gameStory}>
                <p className={styles.gameStageCount} aria-live="polite">
                  {finished
                    ? t(endedEarly ? 'game.endedEarly' : 'game.completed')
                    : `${t(stage < 3 ? 'game.phaseJuvenile' : 'game.phaseAdult')} · ${t('game.stageCount', { current: stage + 1, total: stages.length })}`}
                </p>
                <h2>{finished ? t(endedEarly ? 'game.endedEarlyTitle' : 'game.grownTitle') : t(currentStage.title)}</h2>
                <p aria-live="polite">
                  {finished ? (ending ? t(ending.summaryKey) : t('game.completedText')) : t(currentStage.prompt)}
                </p>
                {finished && (
                  <div className={styles.gameEndInline}>
                    <button className="btn btn--paper" type="button" onClick={() => setEndingModalOpen(true)}>
                      {t('game.viewEnding')}
                    </button>
                    <button className="btn" type="button" onClick={handleRestart}>
                      {t('game.restartFromStart')}
                    </button>
                    <Link className="btn btn--paper" to={returnTo}>
                      {t(`${prefix}.returnBreed`)}
                    </Link>
                  </div>
                )}
              </div>
            </section>

            <GameMeters keys={['bond', 'happy']} stats={stats} side="right" />
          </div>

          {!finished && (
            <section className={styles.gameActions} aria-label={t('game.actionsLabel')}>
              {displayedChoices.map((choice, idx) => (
                <button
                  key={idx}
                  className={`btn btn--paper ${styles.gameChoice}`}
                  type="button"
                  disabled={Boolean(feedbackKey)}
                  onClick={() => handleChoose(choice)}
                >
                  <span className={styles.gameChoiceLetter} aria-hidden="true">{idx === 0 ? 'A' : 'B'}</span>
                  <span className={styles.gameChoiceText}>{t(choice.label)}</span>
                </button>
              ))}
            </section>
          )}
        </div>
      </section>

      <ChoiceFeedbackDialog
        open={Boolean(feedbackKey)}
        feedbackKey={feedbackKey}
        onContinue={handleFeedbackContinue}
      />
      <EndingDialog
        open={endingModalOpen}
        ending={ending}
        stats={stats}
        prefix={prefix}
        returnTo={returnTo}
        onClose={() => setEndingModalOpen(false)}
        onRestart={handleRestart}
      />
    </div>
  );
}