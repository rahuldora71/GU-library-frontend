// import api,{unwrap} from './axios'
// export const issueApi={list:()=>api.get('/issues').then(unwrap),issue:(data)=>api.post('/issues',data).then(unwrap),returnBook:(id,data)=>api.patch(`/issues/${id}/return`,data).then(unwrap),memberHistory:(id)=>api.get(`/issues/member/${id}`).then(unwrap)}

// Write again the above code  in structured way 

import api, { unwrap } from './axios';

export const issueApi = {
  list: () => api.get('/issues').then(unwrap),
  issue: (data) => api.post('/issues', data).then(unwrap),
  returnBook: (id, data) => api.patch(`/issues/${id}/return`, data).then(unwrap),
  memberHistory: (id) => api.get(`/issues/member/${id}`).then(unwrap),
};