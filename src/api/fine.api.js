// import api,{unwrap} from './axios'
// export const fineApi={list:()=>api.get('/fines').then(unwrap),unpaid:()=>api.get('/fines/unpaid').then(unwrap),pay:(id,data)=>api.patch(`/fines/${id}/pay`,data).then(unwrap)}

// Write again the above code  in structured way 

import api, { unwrap } from './axios';

export const fineApi = {
  list: () => api.get('/fines').then(unwrap),
  unpaid: () => api.get('/fines/unpaid').then(unwrap),
  pay: (id, data) => api.patch(`/fines/${id}/pay`, data).then(unwrap),
};