import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: string;
  email: string;
  image: string | null;
  submerchantId: string | null;
  fullname: string;
  update_flag: string;
  branchId: string;
  accountNo: string;
  city: string | null;
  state: string | null;
  accountName: string;
  dateOfBirth: string | null;
  gender: string | null;
  bank: string;
  bankcode: string;
  bvn: string;
  message: string;
  website?: string; // Optional
  facebook?: string; // Optional
  twitter?: string; // Optional
  instagram?: string; // Optional
  date: string;
  dateCreated: string;
  phone: string | null;
  country: string;
}

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  update_flag: number; // 0 or 1 based on form submission success
}

// The server returns the host record with "sn" as its key and "img" for the
// picture, while the rest of the site reads "id" and "image". Every place that
// stores the user goes through this, so the host id is never lost (that caused
// "Host ID not found" and being sent back to the login page). The password hash
// and pin are never kept in the browser.
const normalizeUser = (incoming: any, previous: any): any => {
  if (!incoming) return null;
  const incomingId = incoming.id ?? incoming.sn;
  const samePerson =
    previous &&
    incomingId !== undefined &&
    String(previous.id ?? previous.sn) === String(incomingId);
  const merged: any = { ...(samePerson ? previous : {}), ...incoming };
  const id = incomingId ?? (samePerson ? previous.id : undefined);
  if (id !== undefined && id !== null) merged.id = String(id);
  merged.image =
    incoming.image ?? incoming.img ?? (samePerson ? previous.image : null) ?? null;
  if (!merged.fullname && merged.hostname) merged.fullname = merged.hostname;
  delete merged.password;
  delete merged.pin;
  return merged;
};

const storedUser = normalizeUser(
  JSON.parse(localStorage.getItem("user") || "null"),
  null
);
if (storedUser) {
  try {
    localStorage.setItem("user", JSON.stringify(storedUser));
  } catch (e) {}
}

const initialState: UserState = {
  user: storedUser,
  isAuthenticated: JSON.parse(
    localStorage.getItem("isAuthenticated") || "false"
  ),
  loading: false,
  update_flag: 0,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<any>) {
      const user = normalizeUser(action.payload, state.user);
      state.user = user;
      const flag = parseInt(user?.update_flag);
      state.update_flag = isNaN(flag) ? state.update_flag : flag;
      localStorage.setItem("user", JSON.stringify(user));
      // If there's an image, update the avatar URL in the AvatarContext as well
      if (user?.image) {
        localStorage.setItem("avatarUrl", user.image);
      }
    },
    setIsAuthenticated(state, action: PayloadAction<boolean>) {
      state.isAuthenticated = action.payload;
      localStorage.setItem("isAuthenticated", JSON.stringify(action.payload));
    },
    setUpdateFlag(state, action: PayloadAction<number>) {
      if (state.user) {
        state.user.update_flag = action.payload.toString();
      }
      state.update_flag = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.update_flag = 0;
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");
    },
  },
});

export const {
  setUser,
  setIsAuthenticated,
  setUpdateFlag,
  setLoading,
  logout,
} = userSlice.actions;

export default userSlice.reducer;
