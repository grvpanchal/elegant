import { css } from "lit";

export default css`
.todo-item {
  vertical-align: middle;
  clear: both;
  list-style-type: none;
}

.todo-item input {
  margin-right: var(--spacer-3);
  vertical-align: middle;
  height: 36px;
}

.todo-item .icon-buttons {
  float: right;
}
`;
