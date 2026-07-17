// import api,{unwrap} from './axios'
// export const reportApi={summary:()=>api.get('/reports/summary').then(unwrap),topBooks:(limit=10)=>api.get('/reports/top-books',{params:{limit}}).then(unwrap)}

// Write again the above code  in structured way 

import api, { unwrap } from './axios';

export const reportApi = {
  summary: () => api.get('/reports/summary').then(unwrap),
  topBooks: (limit = 10) => api.get('/reports/top-books', { params: { limit } }).then(unwrap),
};