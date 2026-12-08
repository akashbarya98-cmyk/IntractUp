'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ActiveViewMode, Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { ImpactBar } from '@/components/ImpactBar';
import { GrowthPromiseBento } from '@/components/GrowthPromiseBento';
import { ActiveCompetitions } from '@/components/ActiveCompetitions';
import {
  SkillStudioSection,
  StudioTabId,
} from '@/components/skill-studio/SkillStudioSection';
import { CircleFinderQuiz } from '@/components/CircleFinderQuiz';
import { LiveExperienceGallery } from '@/components/LiveExperienceGallery';
import { LiveHubConsole } from '@/components/LiveHubConsole';
import { NationalCoreCommittee } from '@/components/NationalCoreCommittee';
import { ImmersionBannerCard } from '@/components/ImmersionBannerCard';
import { RegistrationDrawer } from '@/components/RegistrationDrawer';
import { TeamLoginModal } from '@/components/TeamLoginModal';
import { QuickCommandMenu } from '@/components/QuickCommandMenu';
import { Footer } from '@/components/Footer';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { SpatialHudRail } from '@/components/ui/SpatialHudRail';
import { XrayBlueprintOverlay } from '@/components/ui/XrayBlueprintOverlay';
import { ToastProvider } from '@/components/ui/ToastProvider';
import {
  SpatialExperienceProvider,
  useSpatialExperience,
} from '@/components/SpatialExperienceProvider';
import { RegistrationTarget } from '@/lib/interactup-data';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { NeuralIntentBar } from '@/components/NeuralIntentBar';
import { CoreCopilotOrb } from '@/components/CoreCopilotOrb';
import type {
  NeuralIntentId,
  NeuralIntentJumpTarget,
} from '@/lib/neural-intent-data';

const PersistentStage3D = dynamic(
  () =>
    import('@/components/PersistentStage3D').then(
      (mod) => mod.PersistentStage3D
    ),
  { ssr: false }
);

const UniversityImmersionView = dynamic(
  () =>
    import('@/components/UniversityImmersionView').then(
      (mod) => mod.UniversityImmersionView
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
      </div>
    ),
  }
);

const VIEW_HASH_EVENT = 'interactup-view-hash';

function readViewModeFromHash(): ActiveViewMode {
  if (typeof window === 'undefined') return 'community';
  const hash = window.location.hash.toLowerCase();
  if (hash === '#immersion' || hash.startsWith('#immersion-')) {
    return 'immersion';
  }
  return 'community';
}

function subscribeViewModeHash(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('hashchange', onStoreChange);
  window.addEventListener('popstate', onStoreChange);
  window.addEventListener(VIEW_HASH_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('hashchange', onStoreChange);
    window.removeEventListener('popstate', onStoreChange);
    window.removeEventListener(VIEW_HASH_EVENT, onStoreChange);
  };
}

function getServerViewMode(): ActiveViewMode {
  return 'community';
}

function pushViewModeHash(mode: ActiveViewMode, sectionId?: string) {
  if (typeof window === 'undefined') return;
  const targetHash =
    mode === 'immersion'
      ? sectionId && sectionId.startsWith('immersion')
        ? `#${sectionId}`
        : '#immersion'
      : sectionId
        ? `#${sectionId}`
        : '#home';

  if (window.location.hash !== targetHash) {
    try {
      window.history.pushState({ viewMode: mode }, '', targetHash);
    } catch {
      window.location.hash = targetHash;
    }
  }
  window.dispatchEvent(new Event(VIEW_HASH_EVENT));
}

function InteractUpShellContent() {
  const prefersReducedMotion = useSafeReducedMotion();
  const {
    playClick,
    playPortalSweep,
    setNeuralIntent,
    triggerWarpPulse,
  } = useSpatialExperience();
  const lastStudentIntentRef = useRef<NeuralIntentId>('builder');
  const viewMode = useSyncExternalStore(
    subscribeViewModeHash,
    readViewModeFromHash,
    getServerViewMode
  );
  const prevViewModeRef = useRef<ActiveViewMode>(viewMode);
  const [studioTab, setStudioTab] = useState<StudioTabId>('speaker-booth');
  const [registrationTarget, setRegistrationTarget] =
    useState<RegistrationTarget | null>(null);
  const [teamLoginOpen, setTeamLoginOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Sync Neural Intent & portal feedback when browser Back/Forward or direct #immersion URL changes viewMode
  useEffect(() => {
    const syncFromBrowserNavigation = () => {
      const nextMode = readViewModeFromHash();
      if (nextMode !== prevViewModeRef.current) {
        prevViewModeRef.current = nextMode;
        triggerWarpPulse();
        playPortalSweep(nextMode);
        setNeuralIntent(
          nextMode === 'immersion' ? 'dean' : lastStudentIntentRef.current
        );
      }
    };

    // Handle initial deep link to #immersion cleanly
    if (readViewModeFromHash() === 'immersion') {
      prevViewModeRef.current = 'immersion';
      queueMicrotask(() => setNeuralIntent('dean'));
    }

    window.addEventListener('popstate', syncFromBrowserNavigation);
    window.addEventListener('hashchange', syncFromBrowserNavigation);
    return () => {
      window.removeEventListener('popstate', syncFromBrowserNavigation);
      window.removeEventListener('hashchange', syncFromBrowserNavigation);
    };
  }, [playPortalSweep, setNeuralIntent, triggerWarpPulse]);

  const scrollToElementById = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const commitViewMode = (mode: ActiveViewMode, sectionId?: string) => {
    prevViewModeRef.current = mode;
    pushViewModeHash(mode, sectionId);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (viewMode !== 'community') {
      setNeuralIntent(lastStudentIntentRef.current);
      triggerWarpPulse();
      playPortalSweep('community');
      commitViewMode('community', sectionId);
      setTimeout(() => scrollToElementById(sectionId), 260);
    } else {
      scrollToElementById(sectionId);
    }
  };

  const handleJumpToStudioTab = (tab: StudioTabId) => {
    setStudioTab(tab);
    handleNavigateSection('skill-studio');
  };

  const handleChangeViewMode = (mode: ActiveViewMode) => {
    if (mode !== viewMode) {
      playPortalSweep(mode);
      triggerWarpPulse();
    }
    if (mode === 'immersion') {
      setNeuralIntent('dean');
    } else {
      setNeuralIntent(lastStudentIntentRef.current);
    }
    commitViewMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterImmersion = (targetSectionId?: string) => {
    setNeuralIntent('dean');
    if (viewMode !== 'immersion') {
      triggerWarpPulse();
      playPortalSweep('immersion');
      commitViewMode('immersion', targetSectionId);
      if (targetSectionId) {
        setTimeout(() => scrollToElementById(targetSectionId), 280);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (targetSectionId) {
      scrollToElementById(targetSectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectIntent = (intent: NeuralIntentId) => {
    if (intent === 'dean') {
      setNeuralIntent('dean');
      triggerWarpPulse();
      if (viewMode !== 'immersion') {
        playPortalSweep('immersion');
        commitViewMode('immersion');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        playClick();
      }
      return;
    }

    lastStudentIntentRef.current = intent;
    setNeuralIntent(intent);
    if (intent === 'orator') {
      setStudioTab('speaker-booth');
    } else if (intent === 'builder') {
      setStudioTab('linkedin-builder');
    }

    if (viewMode !== 'community') {
      triggerWarpPulse();
      playPortalSweep('community');
      commitViewMode('community');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      playClick();
    }
  };

  const handleExecuteNeuralJump = (
    target: NeuralIntentJumpTarget,
    intent?: NeuralIntentId
  ) => {
    if (intent) {
      if (intent !== 'dean') {
        lastStudentIntentRef.current = intent;
      }
      setNeuralIntent(intent);
    }

    if (target.type === 'immersion') {
      handleEnterImmersion(target.sectionId);
      return;
    }

    if (target.type === 'studio' && target.studioTab) {
      setStudioTab(target.studioTab);
    }

    handleNavigateSection(target.sectionId);
  };

  return (
    <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'never'}>
      <ToastProvider>
        <div className="relative flex min-h-[100dvh] flex-col overflow-x-clip bg-transparent text-[#0F172A] transition-colors dark:text-[#F4F4F8]">
          {/* Persistent Full-Screen 3D WebGL Stage (fixed inset-0 z-0 pointer-events-none) */}
          <PersistentStage3D viewMode={viewMode} />

          <ScrollProgressBar variant={viewMode} />
          <SpatialHudRail viewMode={viewMode} />
          <XrayBlueprintOverlay />

          <Navbar
            viewMode={viewMode}
            onChangeViewMode={handleChangeViewMode}
            onOpenTeamLogin={() => setTeamLoginOpen(true)}
            onOpenCommandMenu={() => setCommandOpen(true)}
            onNavigateSection={handleNavigateSection}
          />

          <main className="relative z-10 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              {viewMode === 'community' ? (
                <motion.div
                  id="home"
                  key="community-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <HeroSection
                    onFindCircle={() =>
                      handleNavigateSection('find-your-circle')
                    }
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <NeuralIntentBar
                    placement="inline"
                    onSelectIntent={handleSelectIntent}
                    onExecuteJump={handleExecuteNeuralJump}
                  />
                  <ImpactBar />
                  <SectionDivider />
                  <GrowthPromiseBento
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <SectionDivider />
                  <ActiveCompetitions
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <SectionDivider />
                  <SkillStudioSection
                    activeTab={studioTab}
                    onChangeTab={setStudioTab}
                  />
                  <SectionDivider />
                  <CircleFinderQuiz
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <SectionDivider />
                  <LiveExperienceGallery
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <SectionDivider />
                  <LiveHubConsole onOpenRegistration={setRegistrationTarget} />
                  <SectionDivider />
                  <NationalCoreCommittee
                    onOpenRegistration={setRegistrationTarget}
                  />
                  <SectionDivider />
                  <ImmersionBannerCard
                    onEnterImmersion={() => handleEnterImmersion()}
                    onOpenBudgetEstimator={() =>
                      handleEnterImmersion('immersion-budget-estimator')
                    }
                  />
                </motion.div>
              ) : (
                <UniversityImmersionView
                  key="immersion-view"
                  onBackToCommunity={() => handleChangeViewMode('community')}
                />
              )}
            </AnimatePresence>
          </main>

          <div className="relative z-10">
            <Footer
              onNavigateSection={handleNavigateSection}
              onJumpToStudioTab={handleJumpToStudioTab}
              onEnterImmersion={handleEnterImmersion}
              onOpenRegistration={setRegistrationTarget}
              onOpenTeamLogin={() => setTeamLoginOpen(true)}
            />
          </div>

          <NeuralIntentBar
            placement="docked"
            onSelectIntent={handleSelectIntent}
            onExecuteJump={handleExecuteNeuralJump}
          />

          <CoreCopilotOrb onExecuteJump={handleExecuteNeuralJump} />

          <QuickCommandMenu
            open={commandOpen}
            onOpenChange={setCommandOpen}
            viewMode={viewMode}
            onChangeViewMode={handleChangeViewMode}
            onJumpToStudioTab={handleJumpToStudioTab}
            onNavigateSection={handleNavigateSection}
            onEnterImmersion={handleEnterImmersion}
            onOpenRegistration={setRegistrationTarget}
            onOpenTeamLogin={() => setTeamLoginOpen(true)}
          />

          <RegistrationDrawer
            target={registrationTarget}
            onClose={() => setRegistrationTarget(null)}
          />

          <TeamLoginModal
            open={teamLoginOpen}
            onClose={() => setTeamLoginOpen(false)}
          />
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}

export function InteractUpShell() {
  return (
    <SpatialExperienceProvider>
      <InteractUpShellContent />
    </SpatialExperienceProvider>
  );
}
