import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  InputBase,
  Typography,
  CircularProgress,
  Paper,
  Fab
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

import * as pdfjsLib from 'pdfjs-dist';

// Set worker source to the local file we will copy or import
// Vite's import method for workers
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.js?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// --- STYLED COMPONENTS ---

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(1),
    width: 'auto',
  },
  display: 'flex',
  alignItems: 'center',
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('sm')]: {
      width: '20ch',
      '&:focus': {
        width: '30ch',
      },
    },
  },
}));

const PageWrapper = styled('div')(({ theme }) => ({
  position: 'relative',
  backgroundColor: 'white',
  margin: '20px auto',
  boxShadow: theme.shadows[4],
  overflow: 'hidden',
  '& canvas': {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
  '& .textLayer': {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    opacity: 1,
    lineHeight: 1.0,
    transformOrigin: '0 0',
  },
  '& .textLayer > span': {
    color: 'transparent',
    position: 'absolute',
    whiteSpace: 'pre',
    cursor: 'text',
    transformOrigin: '0% 0%',
  },
  '& .textLayer ::selection': {
    background: 'rgba(0, 0, 255, 0.2)',
    color: 'transparent',
  },
  '& .search-highlight': {
    backgroundColor: 'rgba(255, 255, 0, 0.4)',
    borderRadius: '2px',
  },
  '& .search-highlight.selected': {
    backgroundColor: 'rgba(255, 165, 0, 0.6)',
    border: '1px solid orange',
  }
}));

// --- MAIN COMPONENT ---

const PdfViewer = () => {
  const url = '/manual.pdf';
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pages, setPages] = useState([]);

  // Responsive
  const [containerWidth, setContainerWidth] = useState(window.innerWidth);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [matches, setMatches] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);

  // --- PDF LOADING ---
  useEffect(() => {
    const loadPdf = async () => {
      try {
        setLoading(true);
        const loadingTask = pdfjsLib.getDocument(url);
        const doc = await loadingTask.promise;
        setPdfDoc(doc);
        setPages(Array.from({ length: doc.numPages }, (_, i) => i + 1));
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to load PDF");
        setLoading(false);
      }
    };
    loadPdf();
  }, []);

  // --- RESPONSIVE ---
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    // Initial measure
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- SEARCH LOGIC ---
  const handleSearch = useCallback(() => {
    // Basic search logic - clears previous and finds new
    if (!searchQuery) {
      setMatches([]);
      setCurrentMatchIndex(-1);
      clearHighlights();
      return;
    }

    clearHighlights();
    const newMatches = [];
    const textSpans = document.querySelectorAll('.textLayer > span');

    textSpans.forEach(span => {
      const text = span.textContent;
      if (text.toLowerCase().includes(searchQuery.toLowerCase())) {
         const regex = new RegExp(`(${escapeRegExp(searchQuery)})`, 'gi');
         span.innerHTML = text.replace(regex, '<span class="search-highlight">$1</span>');
         const highlights = span.querySelectorAll('.search-highlight');
         highlights.forEach(h => newMatches.push(h));
      }
    });

    setMatches(newMatches);
    if (newMatches.length > 0) {
      setCurrentMatchIndex(0);
      scrollToMatch(newMatches[0]);
    } else {
      setCurrentMatchIndex(-1);
    }
  }, [searchQuery]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const nextMatch = () => {
    if (matches.length === 0) return;
    const nextIndex = (currentMatchIndex + 1) % matches.length;
    setCurrentMatchIndex(nextIndex);
    scrollToMatch(matches[nextIndex]);
  };

  const prevMatch = () => {
    if (matches.length === 0) return;
    const prevIndex = (currentMatchIndex - 1 + matches.length) % matches.length;
    setCurrentMatchIndex(prevIndex);
    scrollToMatch(matches[prevIndex]);
  };

  const scrollToMatch = (element) => {
    matches.forEach(m => m.classList.remove('selected'));
    element.classList.add('selected');
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const clearHighlights = () => {
    const existing = document.querySelectorAll('.search-highlight');
    existing.forEach(mark => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  };

  const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // --- RENDER ---
  return (
    <Box sx={{ flexGrow: 1, height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar position="fixed" elevation={2} color="secondary">
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="back"
            sx={{ mr: 2 }}
            onClick={() => navigate('/')}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}
          >
            DA Lab Manual
          </Typography>

          <Search>
            <SearchIconWrapper>
              <SearchIcon />
            </SearchIconWrapper>
            <StyledInputBase
              placeholder="Find in document…"
              inputProps={{ 'aria-label': 'search' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </Search>

          <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
             <Typography variant="caption" sx={{ minWidth: 60, textAlign: 'center', mx: 1 }}>
                {matches.length > 0 ? `${currentMatchIndex + 1} of ${matches.length}` : '0 of 0'}
             </Typography>
             <IconButton color="inherit" onClick={prevMatch} disabled={matches.length === 0}>
                <KeyboardArrowUpIcon />
             </IconButton>
             <IconButton color="inherit" onClick={nextMatch} disabled={matches.length === 0}>
                <KeyboardArrowDownIcon />
             </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Toolbar /> {/* Spacer */}

      <Box
        id="viewer-container"
        ref={containerRef}
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        {loading && <CircularProgress sx={{ mt: 5 }} />}
        {error && <Typography color="error">{error}</Typography>}

        {!loading && pdfDoc && pages.map(pageNum => (
          <PdfPage
            key={pageNum}
            pdfDoc={pdfDoc}
            pageNum={pageNum}
            containerWidth={containerWidth}
          />
        ))}
      </Box>
    </Box>
  );
};

// --- SINGLE PAGE COMPONENT ---
const PdfPage = React.memo(({ pdfDoc, pageNum, containerWidth }) => {
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const renderPage = async () => {
      const page = await pdfDoc.getPage(pageNum);

      const unscaledViewport = page.getViewport({ scale: 1.0 });
      // Responsive scale: Fit to container width (max 1000px), minus padding
      // If containerWidth is 0 (initial), fallback.
      const safeContainerWidth = containerWidth > 0 ? containerWidth : window.innerWidth;
      const targetWidth = Math.min(safeContainerWidth - 40, 1000);
      const responsiveScale = targetWidth / unscaledViewport.width;

      const displayViewport = page.getViewport({ scale: responsiveScale });

      // Canvas dimensions
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      const pixelRatio = window.devicePixelRatio || 1;

      canvas.width = displayViewport.width * pixelRatio;
      canvas.height = displayViewport.height * pixelRatio;
      canvas.style.width = `${displayViewport.width}px`;
      canvas.style.height = `${displayViewport.height}px`;

      // Wrapper dimensions
      if (wrapperRef.current) {
        wrapperRef.current.style.width = `${displayViewport.width}px`;
        wrapperRef.current.style.height = `${displayViewport.height}px`;
        wrapperRef.current.dataset.pageNum = pageNum; // Useful for potential features
      }

      // Render Canvas
      const renderContext = {
        canvasContext: context,
        viewport: page.getViewport({ scale: responsiveScale * pixelRatio })
      };

      try {
        await page.render(renderContext).promise;
      } catch (e) {
        // Cancelled or error
        return;
      }

      // Render Text Layer
      if (textLayerRef.current) {
        textLayerRef.current.innerHTML = '';
        textLayerRef.current.style.setProperty('--scale-factor', responsiveScale);

        const textContent = await page.getTextContent();
        pdfjsLib.renderTextLayer({
          textContentSource: textContent,
          container: textLayerRef.current,
          viewport: displayViewport,
          textDivs: []
        });
      }

      setRendered(true);
    };

    renderPage();
  }, [pdfDoc, pageNum, containerWidth]);

  return (
    <PageWrapper ref={wrapperRef}>
       <canvas ref={canvasRef} />
       <div className="textLayer" ref={textLayerRef} />
    </PageWrapper>
  );
}, (prevProps, nextProps) => {
  // Optimization: Only re-render if container width changes significantly or doc/page changes
  return prevProps.pageNum === nextProps.pageNum &&
         prevProps.pdfDoc === nextProps.pdfDoc &&
         Math.abs(prevProps.containerWidth - nextProps.containerWidth) < 10;
});


export default PdfViewer;
