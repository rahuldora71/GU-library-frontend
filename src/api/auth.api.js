// import api,{unwrap} from './axios'
// export const authApi={login:(data)=>api.post('/auth/login',data).then(unwrap),register:(data)=>api.post('/auth/register',data).then(unwrap),me:()=>api.get('/auth/me').then(unwrap),logout:()=>api.post('/auth/logout').then(unwrap)}


// Write again the above code  in structured way 

import api, { unwrap } from './axios';

export const authApi = {
  login: (data) => api.post('/auth/login', data).then(unwrap),
  register: (data) => api.post('/auth/register', data).then(unwrap),
  me: () => api.get('/auth/me').then(unwrap),
  logout: () => api.post('/auth/logout').then(unwrap),
};

