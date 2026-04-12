import { Box, Typography, Stack, Card, Avatar } from "@mui/material";

// ✅ Types
interface StepListProps {
  title: string;
  text: string;
}

const parseSteps = (text: string): string[] => {
  if (!text) return [];

  return text
    .split(/\d+\./)
    .map(s => s.trim())
    .filter(Boolean);
};

export default function StepList({ title, text }: StepListProps) {

  const steps = parseSteps(text);

  if (steps.length === 0) {
    return (
      <Typography sx={{ mt: 2 }}>
        {text}
      </Typography>
    );
  }

  return (
    <Box mt={3}>

      <Typography variant="h6" fontWeight="bold" mb={1}>
        {title}
      </Typography>

      <Stack spacing={2}>

        {steps.map((step, index) => (

          <Card
            key={index}
            sx={{
              p: 2,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              gap: 2,
              boxShadow: "0 3px 10px rgba(0,0,0,0.08)"
            }}
          >

            <Avatar
              sx={{
                bgcolor: "primary.main",
                width: 32,
                height: 32,
                fontSize: 14
              }}
            >
              {index + 1}
            </Avatar>

            <Typography>
              {step}
            </Typography>

          </Card>

        ))}

      </Stack>

    </Box>
  );
}