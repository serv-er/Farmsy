'use client';

import { useEffect, useState, ReactNode } from 'react';

import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Container,
  Avatar,
  Stack,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';

import StorefrontIcon from '@mui/icons-material/Storefront';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import SellIcon from '@mui/icons-material/Sell';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';

import axios from 'axios';

interface Listing {
  _id: string;
  title: string;
  price: string;
  sellerName: string;
  location: string;
  category: "buy" | "sell" | "rent";
  description: string;
  imageUrl?: string;
}

// ✅ Proper type instead of any
interface CategorySectionProps {
  title: string;
  icon: ReactNode;
  listings: Listing[];
  color: string;
}

export default function MarketplacePage() {

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchListings = async () => {

      try {
        const res = await axios.get("/api/marketplace");
        setListings(res.data);
      }
      catch {
        setError("Failed to load marketplace");
      }
      finally {
        setLoading(false);
      }

    };

    fetchListings();

  }, []);

  const buyListings = listings.filter(l => l.category === "buy");
  const sellListings = listings.filter(l => l.category === "sell");
  const rentListings = listings.filter(l => l.category === "rent");

  const ListingCard = ({ item }: { item: Listing }) => (

    <Card
      sx={{
        borderRadius: 4,
        transition: "0.3s",
        background: "#fff",
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.15)"
        }
      }}
    >

      {item.imageUrl && (

        <CardMedia
          component="img"
          height="180"
          image={item.imageUrl}
          alt={item.title}
        />

      )}

      <CardContent>

        <Typography variant="h6" fontWeight="bold">
          {item.title}
        </Typography>

        <Typography
          variant="h5"
          color="primary"
          fontWeight="bold"
          mt={1}
        >
          {item.price}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          mt={1}
        >
          {item.description}
        </Typography>

        <Divider sx={{ my: 2 }}/>

        <Stack direction="row" justifyContent="space-between">

          <Stack direction="row" spacing={1}>
            <PersonIcon fontSize="small"/>
            <Typography variant="caption">
              {item.sellerName}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1}>
            <LocationOnIcon fontSize="small"/>
            <Typography variant="caption">
              {item.location}
            </Typography>
          </Stack>

        </Stack>

      </CardContent>

    </Card>

  );

  // ✅ Typed component (no any)
  const CategorySection = ({
    title,
    icon,
    listings,
    color
  }: CategorySectionProps) => (

    <Accordion
      defaultExpanded
      sx={{
        mb: 3,
        borderRadius: 4,
        overflow: "hidden",
        "&:before": { display: "none" }
      }}
    >

      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          background: color,
          color: "white",
          py: 2
        }}
      >

        <Stack direction="row" spacing={2} alignItems="center">

          {icon}

          <Typography variant="h5" fontWeight="bold">
            {title}
          </Typography>

          <Chip
            label={`${listings.length} listings`}
            sx={{ ml: 2, bgcolor: "white", color: color }}
          />

        </Stack>

      </AccordionSummary>

      <AccordionDetails sx={{ background: "#f9fafb" }}>

        {listings.length === 0 ? (

          <Typography>No listings yet</Typography>

        ) : (

          <Grid container spacing={3}>

            {listings.map((item) => (

              <Grid item xs={12} sm={6} md={4} key={item._id}>
                <ListingCard item={item}/>
              </Grid>

            ))}

          </Grid>

        )}

      </AccordionDetails>

    </Accordion>

  );

  if (loading)
    return (
      <Box textAlign="center" mt={10}>
        <CircularProgress size={60}/>
      </Box>
    );

  if (error)
    return (
      <Container sx={{ mt: 5 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );

  return (

    <Container maxWidth="lg" sx={{ py: 5 }}>

      <Stack direction="row" spacing={2} alignItems="center" mb={5}>

        <Avatar sx={{ bgcolor: "primary.main", width: 64, height: 64 }}>
          <StorefrontIcon fontSize="large"/>
        </Avatar>

        <Box>

          <Typography variant="h4" fontWeight="bold">
            FarmEasy Marketplace
          </Typography>

          <Typography color="text.secondary">
            Buy inputs • Sell harvest • Rent machinery
          </Typography>

        </Box>

      </Stack>

      <CategorySection
        title="Buy Inputs"
        icon={<ShoppingCartIcon fontSize="large"/>}
        listings={buyListings}
        color="#2e7d32"
      />

      <CategorySection
        title="Sell Your Harvest"
        icon={<SellIcon fontSize="large"/>}
        listings={sellListings}
        color="#1565c0"
      />

      <CategorySection
        title="Rent Machinery"
        icon={<AgricultureIcon fontSize="large"/>}
        listings={rentListings}
        color="#ef6c00"
      />

    </Container>

  );

}