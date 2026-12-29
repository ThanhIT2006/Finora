import { useCallback, useState } from 'react';

export function useUnsavedChanges() {
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedPrompt, setShowUnsavedPrompt] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const markDirty = useCallback(() => setIsDirty(true), []);
  const resetDirty = useCallback(() => setIsDirty(false), []);

  const attemptClose = useCallback(
    (onConfirmClose: () => void) => {
      if (isDirty) {
        setPendingAction(() => onConfirmClose);
        setShowUnsavedPrompt(true);
      } else {
        onConfirmClose();
      }
    },
    [isDirty],
  );

  const stayEditing = useCallback(() => {
    setShowUnsavedPrompt(false);
    setPendingAction(null);
  }, []);

  const discardChanges = useCallback(() => {
    setShowUnsavedPrompt(false);
    setIsDirty(false);
    const act = pendingAction;
    setPendingAction(null);
    act?.();
  }, [pendingAction]);

  return {
    isDirty,
    showUnsavedPrompt,
    markDirty,
    resetDirty,
    attemptClose,
    stayEditing,
    discardChanges,
  };
}
