import {
  CLEAR_NOTICE,
  READ_PROFILES,
  SET_IDENTITY,
  SUBMIT_FORM,
  SUBMIT_FORM_ERROR,
  SUBMIT_FORM_SUCCESS,
} from "elegant/state/account/account.type.js";

export const readProfiles = (payload) => ({ type: READ_PROFILES, payload });
export const setIdentity = (identity, recovering = false) => ({
  type: SET_IDENTITY,
  payload: { identity, recovering },
});

export const submitForm = (form) => ({ type: SUBMIT_FORM, payload: { form } });
export const submitFormSuccess = (form, text = "", detail = {}) => ({
  type: SUBMIT_FORM_SUCCESS,
  payload: { form, tone: "pass", text, ...detail },
});
export const submitFormError = (form, error) => ({
  type: SUBMIT_FORM_ERROR,
  payload: { form, tone: "fail", text: error.message || "That did not work.", code: error.code },
});
export const clearNotice = () => ({ type: CLEAR_NOTICE });
