import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { applyTheme, getInitialTheme } from './utils/theme';

// Set the theme before the first paint so the page doesn't flash.
applyTheme(getInitialTheme());

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);