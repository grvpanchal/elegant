import { css } from "lit";

export default css`
.loader {
  width: 48px;
  height: 48px;
  border: 5px solid var(--font-color);
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  box-sizing: border-box;
  animation: rotation var(--animate-duration) linear var(--animate-delay) var(--animate-repeat);
}

@keyframes rotation {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
`;
