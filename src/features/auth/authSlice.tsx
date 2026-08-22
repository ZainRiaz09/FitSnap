import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  email: string;
  name?: string;
  [key: string]: unknown;
}

export interface AuthState {
  user: AuthUser | null;
}

const initialState: AuthState = {
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
    },
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
