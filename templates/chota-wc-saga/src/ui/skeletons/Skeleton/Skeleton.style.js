import { css } from "lit";

export default css`
.skeleton {
  animation: skeleton-loading var(--animate-duration) linear var(--animate-delay) var(--animate-repeat) alternate;
  display: block;
}

@keyframes skeleton-loading {
  0% {
    background-color: var(--color-skeleton);
  }
  100% {
    background-color: var(--color-skeleton-light);
  }
}

.skeleton-text {
  width: 100%;
  height: 1rem;
  margin-bottom: var(--spacer-1);
  border-radius: var(--base-radius);
}

.skeleton-circle {
  border-radius: 50%;
}
`;