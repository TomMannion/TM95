import React from "react";
import styled from "styled-components";

// Checkmark Icon - For menu selections
const CheckmarkSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Checkmark = ({ size, color = "currentColor", ...props }) => (
  <CheckmarkSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <path
      d="M2 6L5 9L10 3"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </CheckmarkSvg>
);

// Plus Icon - For tree expand buttons
const PlusSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "9px"};
  height: ${({ $size }) => $size || "9px"};
`;

export const Plus = ({ size, color = "currentColor", ...props }) => (
  <PlusSvg $size={size} viewBox="0 0 9 9" fill="none" {...props}>
    <rect x="4" y="0" width="1" height="9" fill={color} />
    <rect x="0" y="4" width="9" height="1" fill={color} />
  </PlusSvg>
);

// Minus Icon - For tree collapse buttons
const MinusSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "9px"};
  height: ${({ $size }) => $size || "9px"};
`;

export const Minus = ({ size, color = "currentColor", ...props }) => (
  <MinusSvg $size={size} viewBox="0 0 9 9" fill="none" {...props}>
    <rect x="0" y="4" width="9" height="1" fill={color} />
  </MinusSvg>
);

// Play Icon - Media control
const PlaySvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Play = ({ size, color = "currentColor", ...props }) => (
  <PlaySvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <path d="M3 2L3 10L9 6L3 2Z" fill={color} />
  </PlaySvg>
);

// Pause Icon - Media control
const PauseSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Pause = ({ size, color = "currentColor", ...props }) => (
  <PauseSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <rect x="3" y="2" width="2" height="8" fill={color} />
    <rect x="7" y="2" width="2" height="8" fill={color} />
  </PauseSvg>
);

// Stop Icon - Media control
const StopSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Stop = ({ size, color = "currentColor", ...props }) => (
  <StopSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <rect x="3" y="3" width="6" height="6" fill={color} />
  </StopSvg>
);

// Record Icon - Media control
const RecordSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Record = ({ size, color = "#CC0000", ...props }) => (
  <RecordSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <circle cx="6" cy="6" r="4" fill={color} />
  </RecordSvg>
);

// Fast Forward Icon - Media control
const FastForwardSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const FastForward = ({ size, color = "currentColor", ...props }) => (
  <FastForwardSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <path d="M2 2L2 10L6 6L2 2Z" fill={color} />
    <path d="M6 2L6 10L10 6L6 2Z" fill={color} />
  </FastForwardSvg>
);

// Rewind Icon - Media control
const RewindSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Rewind = ({ size, color = "currentColor", ...props }) => (
  <RewindSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <path d="M10 2L10 10L6 6L10 2Z" fill={color} />
    <path d="M6 2L6 10L2 6L6 2Z" fill={color} />
  </RewindSvg>
);

// Eject Icon - Media control
const EjectSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

export const Eject = ({ size, color = "currentColor", ...props }) => (
  <EjectSvg $size={size} viewBox="0 0 12 12" fill="none" {...props}>
    <path d="M6 2L10 7L2 7L6 2Z" fill={color} />
    <rect x="2" y="8" width="8" height="1.5" fill={color} />
  </EjectSvg>
);

// Dot Icon - For bullet points
const DotContainer = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $size }) => $size || "12px"};
  height: ${({ $size }) => $size || "12px"};
`;

const DotCircle = styled.div`
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: ${({ $color }) => $color || "currentColor"};
`;

export const Dot = ({ size, color, ...props }) => (
  <DotContainer $size={size} {...props}>
    <DotCircle $color={color} />
  </DotContainer>
);

// Warning Icon
const WarningSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "16px"};
  height: ${({ $size }) => $size || "16px"};
`;

export const Warning = ({ size, color = "#FFCC00", ...props }) => (
  <WarningSvg $size={size} viewBox="0 0 16 16" fill="none" {...props}>
    <path d="M8 1L15 14L1 14L8 1Z" fill={color} stroke="#000" strokeWidth="1" />
    <rect x="7.5" y="5" width="1" height="5" fill="#000" />
    <rect x="7.5" y="11" width="1" height="1" fill="#000" />
  </WarningSvg>
);

// Error Icon
const ErrorSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "16px"};
  height: ${({ $size }) => $size || "16px"};
`;

export const Error = ({ size, color = "#CC0000", ...props }) => (
  <ErrorSvg $size={size} viewBox="0 0 16 16" fill="none" {...props}>
    <circle cx="8" cy="8" r="7" fill={color} stroke="#000" strokeWidth="1" />
    <path
      d="M5 5L11 11M11 5L5 11"
      stroke="#FFF"
      strokeWidth="2"
      strokeLinecap="square"
    />
  </ErrorSvg>
);

// Success Icon
const SuccessSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "16px"};
  height: ${({ $size }) => $size || "16px"};
`;

export const Success = ({ size, color = "#00AA00", ...props }) => (
  <SuccessSvg $size={size} viewBox="0 0 16 16" fill="none" {...props}>
    <circle cx="8" cy="8" r="7" fill={color} stroke="#000" strokeWidth="1" />
    <path
      d="M4 8L7 11L12 5"
      stroke="#FFF"
      strokeWidth="2"
      strokeLinecap="square"
    />
  </SuccessSvg>
);

// Info Icon
const InfoSvg = styled.svg`
  display: inline-block;
  vertical-align: middle;
  width: ${({ $size }) => $size || "16px"};
  height: ${({ $size }) => $size || "16px"};
`;

export const Info = ({ size, color = "#0066CC", ...props }) => (
  <InfoSvg $size={size} viewBox="0 0 16 16" fill="none" {...props}>
    <circle cx="8" cy="8" r="7" fill={color} stroke="#000" strokeWidth="1" />
    <rect x="7.5" y="4" width="1" height="1" fill="#FFF" />
    <rect x="7.5" y="6.5" width="1" height="5.5" fill="#FFF" />
  </InfoSvg>
);
