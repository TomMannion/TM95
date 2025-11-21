import { useState, useCallback, useEffect } from 'react';
import FabricShutdown from '../FabricShutdown';
import MatrixRain from '../MatrixRain';
import CRTShutdown from '../CRTShutdown';

/**
 * ShutdownSequence - Orchestrates the complete shutdown animation
 *
 * Sequence: Fabric falls → Matrix rain → CRT turn-off
 *
 * All three effects stay mounted throughout to prevent remounting issues.
 * Visibility is controlled via CSS/props based on current stage.
 */
export default function ShutdownSequence({ screenshot, onComplete, onReady }) {
  const [stage, setStage] = useState('fabric'); // 'fabric' | 'matrix' | 'crt' | 'complete'
  const [matrixVisible, setMatrixVisible] = useState(false); // Start hidden to prevent flash

  useEffect(() => {
    console.log('[SEQUENCE] 🎬 ShutdownSequence mounted - Starting at fabric stage');
    return () => {
      console.log('[SEQUENCE] 🗑️  ShutdownSequence unmounting');
    };
  }, []);

  // Fabric handlers
  const handleFabricReady = useCallback(() => {
    console.log('[SEQUENCE] 🖼️  Fabric ready - Matrix now visible behind it');
    // Fabric is now covering the screen, safe to show Matrix behind it
    setMatrixVisible(true);
    // Tell parent (so dialog can close)
    if (onReady) {
      onReady();
    }
  }, [onReady]);

  const handleFabricComplete = useCallback(() => {
    console.log('[SEQUENCE] ✅ Fabric complete - Transitioning to Matrix stage');
    setStage('matrix');
  }, []);

  // Matrix handlers
  const handleMatrixComplete = useCallback(() => {
    console.log('[SEQUENCE] ✅ Matrix complete - Transitioning to CRT stage');
    setStage('crt');
  }, []);

  // CRT handlers
  const handleCRTComplete = useCallback(() => {
    console.log('[SEQUENCE] ✅ CRT complete - Sequence finished');
    setStage('complete');
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  // Don't render if stage is complete
  if (stage === 'complete') {
    return null;
  }

  return (
    <>
      {/* Matrix Rain - Always mounted, visible from fabric through CRT stage */}
      <MatrixRain
        visible={matrixVisible && stage !== 'complete'}
        duration={2500}
        onComplete={handleMatrixComplete}
      />

      {/* Fabric - Only visible during fabric stage */}
      {stage === 'fabric' && (
        <FabricShutdown
          screenshot={screenshot}
          onReady={handleFabricReady}
          onComplete={handleFabricComplete}
        />
      )}

      {/* CRT - Only visible during CRT stage */}
      {stage === 'crt' && (
        <CRTShutdown
          onComplete={handleCRTComplete}
        />
      )}
    </>
  );
}
