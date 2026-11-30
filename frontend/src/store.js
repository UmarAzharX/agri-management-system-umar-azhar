import axios from "axios";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import resources from "./resources.json";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});
export const imageURL = (path) =>
  new URL(api.defaults.baseURL, location.origin).origin + path;
let saved = null;
try {
  saved = JSON.parse(localStorage.getItem("user"));
} catch {}
const slice = createSlice({
  name: "farm",
  initialState: { user: saved, records: {} },
  reducers: {
    session(state, action) {
      state.user = action.payload;
      state.records = {};
    },
    loaded(state, action) {
      state.records[action.payload.key] = action.payload.rows;
    },
  },
});
export const store = configureStore({ reducer: slice.reducer });
export function setUser(user) {
  if (user) localStorage.setItem("user", JSON.stringify(user));
  else localStorage.removeItem("user");
  store.dispatch(slice.actions.session(user));
}
api.interceptors.request.use((config) => {
  const user = store.getState().user;
  if (user) config.headers.Authorization = "Bearer " + user.token;
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      error.response?.status === 401 &&
      store.getState().user &&
      error.config.url !== "/users/login"
    )
      setUser(null);
    return Promise.reject(error);
  },
);
export const refresh = (key) => async (dispatch, getState) => {
  const session = getState().user;
  const { data } = await api.get("/" + key);
  if (getState().user === session)
    dispatch(
      slice.actions.loaded({
        key,
        rows: key === "users" ? data.data.users : data.data,
      }),
    );
};
export const refreshAll = (user) => (dispatch) =>
  Promise.all(
    Object.keys(resources)
      .filter((key) => key !== "users" || user.role === "admin")
      .map((key) => dispatch(refresh(key))),
  );
export const message = (error) =>
  error.response?.data?.message || error.message;
