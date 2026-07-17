// import api,{unwrap} from './axios'
// export const bookApi={list:(params)=>api.get('/books',{params}).then(unwrap),search:(keyword)=>api.get('/books/search',{params:{keyword}}).then(unwrap),get:(bookId)=>api.get(`/books/${bookId}`).then(unwrap),create:(form)=>api.post('/books',form).then(unwrap),update:(id,form)=>api.patch(`/books/${id}`,form).then(unwrap),remove:(id)=>api.delete(`/books/${id}`).then(unwrap)}

// Write again the above code  in structured way 

import api, { unwrap } from './axios';

export const bookApi = {
  list: (params) => api.get('/books', { params }).then(unwrap),
  search: (keyword) => api.get('/books/search', { params: { keyword } }).then(unwrap),
  get: (bookId) => api.get(`/books/${bookId}`).then(unwrap),
  create: (form) => api.post('/books', form).then(unwrap),
  update: (id, form) => api.patch(`/books/${id}`, form).then(unwrap),
  remove: (id) => api.delete(`/books/${id}`).then(unwrap),
};
