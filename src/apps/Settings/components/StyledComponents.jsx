import styled from "styled-components";

// Authentic Windows 95 GroupBox (like fieldset)
export const GroupBox = styled.fieldset`
  border: 2px groove #dfdfdf;
  padding: 12px 16px 16px 16px;
  margin-bottom: 16px;
  background: #c0c0c0;
`;

export const Legend = styled.legend`
  font-weight: bold;
  font-size: 11px;
  padding: 0 4px;
  color: #000;
  font-family: "MS Sans Serif", sans-serif;
`;

// Classic List Box
export const ListBox = styled.div`
  border: 2px inset #808080;
  background: white;
  height: ${(props) => props.$height || "120px"};
  overflow-y: auto;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
`;

export const ListItem = styled.div`
  padding: 2px 4px;
  cursor: pointer;
  user-select: none;
  background: ${(props) => (props.$selected ? "#000080" : "white")};
  color: ${(props) => (props.$selected ? "white" : "black")};

  &:hover {
    background: ${(props) => (props.$selected ? "#000080" : "#c0c0c0")};
    color: ${(props) => (props.$selected ? "white" : "black")};
  }

  &:active {
    background: #000080;
    color: white;
  }
`;

// Radio Group (vertical list)
export const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 0;
`;

export const RadioOption = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 4px;
  cursor: pointer;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
  border-radius: 0;

  input[type="radio"] {
    width: 13px;
    height: 13px;
    margin: 0;
    cursor: pointer;
  }

  &:hover {
    background: #e8e8e8;
  }
`;

// Sunken field (read-only display)
export const SunkenField = styled.div`
  border: 2px inset #808080;
  background: white;
  padding: 4px 6px;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
  min-height: 20px;
`;

// Info grid for property display
export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: ${(props) => props.$columns || "120px 1fr"};
  gap: 8px 12px;
  font-size: 11px;
  align-items: center;
`;

export const InfoLabel = styled.div`
  font-weight: bold;
  text-align: right;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
`;

export const InfoValue = styled.div`
  color: #000;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
`;

// Classic Windows 95 Progress Bar
export const ProgressBarContainer = styled.div`
  border: 2px inset #808080;
  background: white;
  height: 24px;
  position: relative;
  margin: 8px 0;
`;

export const ProgressFill = styled.div`
  height: 100%;
  background: #000080;
  width: ${(props) => props.$percentage || 0}%;
  position: relative;
  transition: width 0.3s ease;

  /* Classic Win95 hash pattern */
  background-image: repeating-linear-gradient(
    45deg,
    #000080,
    #000080 4px,
    #0000c0 4px,
    #0000c0 8px
  );
`;

export const ProgressText = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 11px;
  font-weight: bold;
  font-family: "MS Sans Serif", sans-serif;
  color: black;
  text-shadow: 1px 1px 0 white, -1px -1px 0 white, 1px -1px 0 white,
    -1px 1px 0 white;
  z-index: 1;
`;

// Monitor preview (Display Properties style)
export const PreviewMonitor = styled.div`
  border: 3px outset #c0c0c0;
  background: #808080;
  padding: 12px;
  margin: 16px auto;
  max-width: 280px;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
`;

export const PreviewScreen = styled.div`
  border: 2px inset #000;
  height: 140px;
  background: ${(props) => {
    if (props.$backgroundType === "image" && props.$backgroundValue) {
      return `url(${props.$backgroundValue})`;
    }
    return props.$backgroundValue || "#008080";
  }};
  background-size: ${(props) => {
    if (props.$backgroundType === "image") {
      const modes = {
        cover: "cover",
        center: "auto",
        "tile-small": "10%",
        "tile-medium": "20%",
        "tile-large": "35%",
      };
      return modes[props.$repeatMode] || "cover";
    }
    return "auto";
  }};
  background-repeat: ${(props) => {
    if (props.$backgroundType === "image") {
      return props.$repeatMode === "center" || props.$repeatMode === "cover"
        ? "no-repeat"
        : "repeat";
    }
    return "no-repeat";
  }};
  background-position: ${(props) => {
    if (props.$backgroundType === "image" && props.$repeatMode === "center") {
      return "center";
    }
    return "top left";
  }};
`;

// Warning/System Message Box
export const MessageBox = styled.div`
  background: #c0c0c0;
  border: 2px solid
    ${(props) => (props.$type === "error" ? "#ff0000" : "#808080")};
  padding: 12px;
  margin: 12px 0;
  display: flex;
  gap: 12px;
  box-shadow: ${(props) =>
    props.$type === "error" ? "2px 2px 0 rgba(255,0,0,0.3)" : "none"};
`;

export const MessageIcon = styled.div`
  font-size: 32px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const MessageText = styled.div`
  flex: 1;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
  line-height: 1.4;
`;

// Button row (aligned right, Windows style)
export const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding-top: 12px;
  margin-top: 12px;
  border-top: 1px solid #808080;
`;

// Color swatch for radio buttons
export const ColorSwatch = styled.span`
  display: inline-block;
  width: 20px;
  height: 14px;
  border: 1px solid #000;
  background-color: ${(props) => props.$color};
  flex-shrink: 0;
  box-shadow: inset -1px -1px 0 rgba(0, 0, 0, 0.3);
`;
