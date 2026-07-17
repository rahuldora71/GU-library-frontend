
// Write again the above code  in structured way 

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, unwrap } from '../../services/api';

export const fetchBooks = createAsyncThunk(
  'library/books',
  async (query = '') => {
    const endpoint = query ? `/books/search?keyword=${encodeURIComponent(query)}` : '/books?limit=50&sort=newest';
    return unwrap(await api.get(endpoint));
  },
  {
    condition: (_, { getState }) => getState().library.status !== 'loading',
  }
);

export const fetchResources = createAsyncThunk(
  'library/resources',
  async () => {
    return unwrap(await api.get('/resources'));
  }
  ,
  {
    condition: (_, { getState }) => getState().library.resourcesStatus !== 'loading',
  }
);

const librarySlice = createSlice({
  name: 'library',
  initialState: {
    books: [],
    resources: [],
    status: 'idle',
    resourcesStatus: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.books = action.payload || [];
      })
      .addCase(fetchBooks.rejected, (state) => {
        state.status = 'failed';
        state.error = 'Unable to load the library collection.';
      })
      .addCase(fetchResources.pending, (state) => {
        state.resourcesStatus = 'loading';
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.resourcesStatus = 'succeeded';
        state.resources = action.payload || [];
      })
      .addCase(fetchResources.rejected, (state) => {
        state.resourcesStatus = 'failed';
      }),
});

export default librarySlice.reducer;



