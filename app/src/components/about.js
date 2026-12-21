import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const About = () => {
  return (
    <Box
      sx={{
        px: 4,
        py: 4,
        mx: 4,
        my: 2,
        backgroundColor: "#161b22",
        border: "1px solid #30363d",
        borderRadius: 2,
      }}
    >
      <Typography
        variant="h2"
        sx={{
          mb: 2,
          "&::after": {
            content: '""',
            display: "block",
            width: 56,
            height: 3,
            background: "linear-gradient(90deg, #58a6ff, #a78bfa)",
            borderRadius: 2,
            mt: 1,
          },
        }}
      >
        About Me
      </Typography>
      <Typography
        variant="body1"
        sx={{ fontSize: "1.1rem", lineHeight: 1.8, color: "rgba(230, 237, 243, 0.85)" }}
      >
        I'm a <strong>Greenfield Full Stack Developer</strong> at{" "}
        <strong>Boeing</strong>, based in <strong>Richmond, BC</strong>,
        with over <strong>5 years of professional experience</strong> in Full Stack
        Development and a <strong>Full Stack Web Development Diploma</strong> from
        the <strong>University of Alberta</strong>.
        <br />
        <br />
        My work spans greenfield application development, legacy system
        modernization, backend services, and self-hosted Linux infrastructure,
        focused on building reliable, maintainable software with teams that care
        about craft.
      </Typography>
    </Box>
  );
};

export default About;
