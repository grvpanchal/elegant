import { css } from "lit";

export default css`
.alert {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: var(--spacer-1) var(--spacer-2);
  margin-bottom: var(--spacer-4);
}

.alert .message * { 
  vertical-align: middle;
  line-height: 0;
}

.alert .message img {
  margin-right: var(--spacer-2);
}
`;
