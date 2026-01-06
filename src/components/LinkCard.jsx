import React from 'react';
import { Card, CardContent, Typography, CardActionArea, Box } from '@mui/material';
import { Link } from 'react-router-dom';

const LinkCard = ({ title, url, icon, isInternal }) => {
  return (
    <Card sx={{ maxWidth: 345, width: '100%', m: 1 }}>
      <CardActionArea
        component={isInternal ? Link : 'a'}
        {...(isInternal ? { to: url } : { href: url })}
        target={!isInternal ? "_blank" : undefined}
        rel={!isInternal ? "noopener noreferrer" : undefined}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
          textAlign: 'center'
        }}
      >
        <Box sx={{ fontSize: 60, color: 'primary.main', mb: 2 }}>
          {icon}
        </Box>
        <CardContent>
          <Typography gutterBottom variant="h5" component="div">
            {title}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default LinkCard;
