import { configureStore } from '@reduxjs/toolkit'
import libraryReducer from './features/library/librarySlice'
import authReducer from './features/auth/authSlice'
export const store = configureStore({ reducer: { library: libraryReducer, auth: authReducer } })
