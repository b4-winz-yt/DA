import React from 'react';
import { Container, Grid, Typography, Box } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import LinkCard from '../components/LinkCard';

const Home = () => {
  // DATA STRUCTURE FOR LINKS - Add new links here
  const links = [
    {
      title: "Download Manual",
      url: "https://drive.google.com/file/d/1VaiOoIhLjmQgiKarKra4KLJkXaOwA5jK/view?usp=drivesdk",
      icon: <CloudDownloadIcon fontSize="inherit" />,
      isInternal: false
    },
    {
      title: "PDF Viewer",
      url: "/pdf-viewer",
      icon: <PictureAsPdfIcon fontSize="inherit" />,
      isInternal: true
    }
  ];

  return (
    <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', py: 4 }}>
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h2" component="h1" gutterBottom color="primary" fontWeight="bold">
          DA LAB MANUAL
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Select an option below
        </Typography>
      </Box>

      <Grid container spacing={4} justifyContent="center">
        {links.map((link, index) => (
          <Grid item xs={12} sm={6} md={4} key={index} display="flex" justifyContent="center">
            <LinkCard {...link} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Home;
