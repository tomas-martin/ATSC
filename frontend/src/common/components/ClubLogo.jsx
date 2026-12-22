import { useState } from "react";
import { Box, Typography } from "@mui/material";
import logo from "@/assets/logo.png";

const SIZE_STYLES = {
  sm: { height: 42, maxWidth: 48, shadow: "0 3px 10px rgba(217, 39, 54, 0.45)" },
  md: { height: 60, maxWidth: 70, shadow: "0 8px 22px rgba(217, 39, 54, 0.45)" },
  lg: { height: 110, maxWidth: 140, shadow: "0 10px 28px rgba(217, 39, 54, 0.45)" },
};

export const ClubLogo = ({ size = "md", sx = {} }) => {
  const [failed, setFailed] = useState(false);
  const cfg = SIZE_STYLES[size] || SIZE_STYLES.md;

  if (failed) {
    return (
      <Box
        aria-label="Andes Talleres"
        sx={{
          height: cfg.height,
          width: Math.round(cfg.height * 0.86),
          clipPath: "polygon(0 0, 100% 0, 92% 76%, 50% 100%, 8% 76%)",
          bgcolor: "#d92736",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 800,
          lineHeight: 1,
          boxShadow: "0 4px 14px rgba(217, 39, 54, 0.45)",
          flexShrink: 0,
          ...sx,
        }}
      >
        <Typography component="span" fontSize={cfg.height * 0.36} fontWeight={800}>
          AT
        </Typography>
        <Typography component="small" fontSize={cfg.height * 0.2} letterSpacing={1}>
          SC
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={logo}
      alt="Andes Talleres Sport Club"
      onError={() => setFailed(true)}
      sx={{
        height: cfg.height,
        width: "auto",
        maxWidth: cfg.maxWidth,
        objectFit: "contain",
        filter: `drop-shadow(${cfg.shadow})`,
        transition: "transform 0.2s",
        flexShrink: 0,
        ...sx,
      }}
    />
  );
};
