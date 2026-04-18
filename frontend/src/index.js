import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import { getApiBaseUrl } from './config/api';
import App from './App';

axios.defaults.baseURL = getApiBaseUrl();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
