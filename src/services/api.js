import axios from 'axios'
export const api = axios.create({ baseURL: 'https://gu-library-backend.onrender.com/api', withCredentials: false })
export const unwrap = (response) => response.data?.data ?? response.data
api.interceptors.request.use((config) => { const session=JSON.parse(localStorage.getItem('libraryos-session')||'null'); if(session?.token) config.headers.Authorization=`Bearer ${session.token}`; return config })
