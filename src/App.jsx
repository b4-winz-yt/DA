import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import Home from './pages/Home';
import PdfViewer from './pages/PdfViewer';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pdf-viewer" element={<PdfViewer />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
