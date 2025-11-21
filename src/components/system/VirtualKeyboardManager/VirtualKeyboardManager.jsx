/**
 * Virtual Keyboard Manager
 * Handles virtual keyboard detection and window adjustments on mobile devices
 */

import { useEffect } from "react";
import { useVirtualKeyboard } from "@/hooks/system/useResponsive";
import { useWindowStore } from "@/stores";

function VirtualKeyboardManager() {
  const { isOpen, keyboardHeight } = useVirtualKeyboard();
  const adjustWindowsForKeyboard = useWindowStore(
    (state) => state.adjustWindowsForKeyboard
  );

  useEffect(() => {
    // Adjust windows when keyboard state changes
    adjustWindowsForKeyboard(keyboardHeight);
  }, [isOpen, keyboardHeight, adjustWindowsForKeyboard]);

  return null;
}

export default VirtualKeyboardManager;
