import api,{unwrap} from './axios'
// export const reservationApi={list:()=>api.get('/reservations').then(unwrap),reserve:(bookId)=>api.post(`/reservations/${bookId}`).then(unwrap),cancel:(id)=>api.patch(`/reservations/${id}/cancel`).then(unwrap)}

// Write again the above code  in structured way 



export const reservationApi = {
  list: () => api.get('/reservations').then(unwrap),
  reserve: (bookId) => api.post(`/reservations/${bookId}`).then(unwrap),
  cancel: (id) => api.patch(`/reservations/${id}/cancel`).then(unwrap),
};
