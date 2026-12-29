import initialAccountState from "elegant/state/account/account.initial.js";
import {
  CLEAR_NOTICE,
  READ_PROFILES,
  SET_IDENTITY,
  SUBMIT_FORM,
  SUBMIT_FORM_ERROR,
  SUBMIT_FORM_SUCCESS,
} from "elegant/state/account/account.type.js";

export default function account(state = initialAccountState, action) {
  switch (action.type) {
    case READ_PROFILES:
    case SET_IDENTITY:
      return { ...state, ...action.payload };
    case SUBMIT_FORM:
      return { ...state, pendingForm: action.payload.form, notice: null };
    case SUBMIT_FORM_SUCCESS:
    case SUBMIT_FORM_ERROR:
      return { ...state, pendingForm: null, notice: action.payload };
    case CLEAR_NOTICE:
      return { ...state, notice: null };
    default:
      return state;
  }
}
