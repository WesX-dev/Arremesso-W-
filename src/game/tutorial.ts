const TUTORIAL_STORAGE_KEY = 'arremesso_w_tutorial_done_v1';

export function hasCompletedTutorial(): boolean {
  try {
    return window.localStorage.getItem(TUTORIAL_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markTutorialCompleted(): void {
  try {
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota/privacy failures
  }
}

export function resetTutorial(): void {
  try {
    window.localStorage.removeItem(TUTORIAL_STORAGE_KEY);
  } catch {
    // Ignore storage quota/privacy failures
  }
}

export function shouldAutoShowTutorial(
  matchesPlayed: number,
  characterChangesUsed: number
): boolean {
  return matchesPlayed === 0 && characterChangesUsed > 0 && !hasCompletedTutorial();
}
