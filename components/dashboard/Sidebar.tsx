'use client';

import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Typography,
  Avatar,
  Stack
} from '@mui/material';

import DashboardIcon from '@mui/icons-material/Dashboard';
import StorefrontIcon from '@mui/icons-material/Storefront';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import LocationOnIcon from '@mui/icons-material/LocationOn';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

export const SidebarContent = ({ handleDrawerToggle }: { handleDrawerToggle?: () => void }) => {

  const pathname = usePathname();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Crop Diagnosis', icon: <CameraAltIcon />, path: '/diagnose' },
    { text: 'Marketplace', icon: <StorefrontIcon />, path: '/marketplace' },
  ];

  return (

    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%"
      }}
    >

      {/* Logo */}

      <Box>

        <Toolbar>

          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ fontWeight: 'bold' }}
          >
            🌱 FarmEasy
          </Typography>

        </Toolbar>

        <Divider />

        {/* Menu */}

        <List>

          {menuItems.map((item) => (

            <ListItem key={item.text} disablePadding>

              <ListItemButton
                component={Link}
                href={item.path}
                selected={pathname === item.path}
                onClick={handleDrawerToggle}
              >

                <ListItemIcon>
                  {item.icon}
                </ListItemIcon>

                <ListItemText primary={item.text} />

              </ListItemButton>

            </ListItem>

          ))}

        </List>

      </Box>

      {/* Spacer pushes profile to bottom */}

      <Box sx={{ flexGrow: 1 }} />

      {/* Farmer Profile */}

      <Divider />

      <Box
        sx={{
          p: 2,
          background: "#fafafa"
        }}
      >

        <Stack direction="row" spacing={2} alignItems="center">

          <Avatar
            src="https://randomuser.me/api/portraits/men/32.jpg"
            sx={{ width: 40, height: 40 }}
          />

          <Box>

            <Typography
              variant="body2"
              fontWeight="bold"
            >
              Ramesh Yadav
            </Typography>

            <Stack
              direction="row"
              spacing={0.5}
              alignItems="center"
            >

              <LocationOnIcon sx={{ fontSize: 14 }} />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Lucknow, UP
              </Typography>

            </Stack>

          </Box>

        </Stack>

      </Box>

    </Box>

  );

};