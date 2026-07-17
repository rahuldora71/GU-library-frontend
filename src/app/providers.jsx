// import { useEffect } from 'react'
// import { Provider, useDispatch, useSelector } from 'react-redux'
// import { BrowserRouter } from 'react-router-dom'
// import { store } from './store'
// import { authChecked, refreshProfile } from '../features/auth/authSlice'
// function AuthBootstrap({ children }) { const dispatch = useDispatch(); const { token, checked } = useSelector((state) => state.auth); useEffect(() => { if (!checked) { if (token) dispatch(refreshProfile()); else dispatch(authChecked()) } }, [checked, token, dispatch]); return children }
// export function AppProviders({children}){return <Provider store={store}><BrowserRouter><AuthBootstrap>{children}</AuthBootstrap></BrowserRouter></Provider>}

// Write again the above code  in structured way 

import { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './store';
import { authChecked, refreshProfile } from '../features/auth/authSlice';

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();
  const { token, checked } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!checked) {
      if (token) {
        dispatch(refreshProfile());
      } else {
        dispatch(authChecked());
      }
    }
  }, [checked, token, dispatch]);

  return children;
}

export function AppProviders({ children }) {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthBootstrap>{children}</AuthBootstrap>
      </BrowserRouter>
    </Provider>
  );
}   
