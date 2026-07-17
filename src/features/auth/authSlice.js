import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api, unwrap } from '../../services/api'

const saved = JSON.parse(localStorage.getItem('libraryos-session') || 'null')
export const login = createAsyncThunk('auth/login', async (credentials) => unwrap(await api.post('/auth/login', credentials)))
export const register = createAsyncThunk('auth/register', async (payload) => unwrap(await api.post('/auth/register', payload)))
export const refreshProfile = createAsyncThunk('auth/profile', async () => unwrap(await api.get('/auth/me')))
const persist = (state) => localStorage.setItem('libraryos-session', JSON.stringify({ user: state.user, token: state.token }))
const clearSession = (state) => { state.user = null; state.token = ''; localStorage.removeItem('libraryos-session') }
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: saved?.token || '', status: 'idle', error: null, checked: !saved?.token },
  reducers: {
    logout: (state) => { clearSession(state); state.checked = true },
    authChecked: (state) => { state.checked = true },
  },
  extraReducers: (builder) => builder
    .addCase(login.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(register.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(login.fulfilled, (state, action) => { state.status = 'succeeded'; state.user = action.payload.user; state.token = action.payload.accessToken; state.checked = true; persist(state) })
    .addCase(register.fulfilled, (state, action) => { state.status = 'succeeded'; state.user = action.payload.user; state.token = action.payload.accessToken; state.checked = true; persist(state) })
    .addCase(refreshProfile.fulfilled, (state, action) => { state.user = action.payload; state.checked = true; persist(state) })
    .addCase(refreshProfile.rejected, (state) => { clearSession(state); state.checked = true })
    .addMatcher((action) => action.type.endsWith('/rejected'), (state, action) => { if (action.type.startsWith('auth/') && action.type !== refreshProfile.rejected.type) { state.status = 'failed'; state.error = action.error.message || 'Unable to authenticate.'; state.checked = true } }),
})
export const { logout, authChecked } = authSlice.actions
export default authSlice.reducer
