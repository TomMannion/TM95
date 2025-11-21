import { Suspense, lazy, useMemo } from "react";
import { useWindowStore } from "@/stores";
import Window from "./Window";

// loading indicator
function AppLoadingFallback() {
  return (
    <div
      style={{
        padding: "20px",
        textAlign: "center",
        fontFamily: "MS Sans Serif, sans-serif",
        fontSize: "11px",
      }}
    >
      <p>Loading application...</p>
    </div>
  );
}

// Wrapper component to handle lazy-loaded components
function LazyAppWrapper({ component, instanceId, windowId }) {
  const LazyComponent = useMemo(() => {
    // Check if component is a lazy loader function (returns Promise)
    if (typeof component === "function" && component.length === 0) {
      // It's a lazy loader, wrap with React.lazy
      return lazy(() =>
        component().then((module) => ({ default: module.default }))
      );
    }
    // It's a regular component
    return component;
  }, [component]);

  return (
    <Suspense fallback={<AppLoadingFallback />}>
      <LazyComponent instanceId={instanceId} windowId={windowId} />
    </Suspense>
  );
}

function WindowManager() {
  const { getVisibleWindows } = useWindowStore();
  const visibleWindows = getVisibleWindows();

  return (
    <>
      {visibleWindows.map((window) => (
        <Window key={window.id} windowData={window}>
          {window.component && (
            <LazyAppWrapper
              component={window.component}
              instanceId={window.instanceId}
              windowId={window.id}
            />
          )}
          {!window.component && (
            <div style={{ padding: "8px" }}>
              <p>Window: {window.title}</p>
              <p>App ID: {window.appId}</p>
              <p>Instance ID: {window.instanceId}</p>
              <p>This app is not implemented yet.</p>
            </div>
          )}
        </Window>
      ))}
    </>
  );
}

export default WindowManager;
