import styled from 'styled-components'

// Subtle sway animation for Email
const SwayIcon = styled.div`
  display: inline-block;
  animation: windowsSway 6s ease-in-out infinite;

  @keyframes windowsSway {
    0%, 100% {
      transform: translateX(0) rotate(0deg);
    }
    4% {
      transform: translateX(-3px) rotate(-2deg);
    }
    8% {
      transform: translateX(3px) rotate(2deg);
    }
    12% {
      transform: translateX(-2px) rotate(-1deg);
    }
    16% {
      transform: translateX(2px) rotate(1deg);
    }
    20% {
      transform: translateX(0) rotate(0deg);
    }
    /* Wait for 80% of the animation */
    20%, 100% {
      transform: translateX(0) rotate(0deg);
    }
  }
`

export default SwayIcon
