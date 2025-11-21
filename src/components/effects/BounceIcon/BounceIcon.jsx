import styled from 'styled-components'

// Classic Windows-style bounce animation - bounces then waits
const BounceIcon = styled.div`
  display: inline-block;
  animation: windowsBounce 3s ease-in-out infinite;

  @keyframes windowsBounce {
    0%, 100% {
      transform: translateY(0);
    }
    5% {
      transform: translateY(-8px);
    }
    10% {
      transform: translateY(0);
    }
    15% {
      transform: translateY(-4px);
    }
    20% {
      transform: translateY(0);
    }
    25% {
      transform: translateY(-2px);
    }
    30% {
      transform: translateY(0);
    }
    /* Wait for 70% of the animation */
    30%, 100% {
      transform: translateY(0);
    }
  }
`

export default BounceIcon
