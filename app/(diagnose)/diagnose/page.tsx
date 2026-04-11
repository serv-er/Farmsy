'use client';

import { useState, useEffect } from "react";
import axios from "axios";

import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Alert,
  Stack,
  Avatar,
  Divider,
  Fade
} from "@mui/material";
import StepList from "../../../components/diagnosis/stepList";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import PsychologyIcon from "@mui/icons-material/Psychology";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import { VolumeDown } from "@mui/icons-material";

// Define the shape of the API response
interface DiagnosisResult {
  disease: string;
  confidence: string | number;
  severity: string;
  description: string;
  descriptionHindi: string;
  treatment: string;
  treatmentHindi: string;
  prevention: string;
  preventionHindi: string;
  error?: string;
}

// Define the shape of the Hindi translation object
interface HindiTranslation {
  disease: string;
  confidence: string | number;
  severity: string;
  description: string;
  treatment: string;
  prevention: string;
}

export default function DiagnosisPage() {

  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [hindiResult, setHindiResult] = useState<HindiTranslation | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    window.speechSynthesis.getVoices();
  }, []);

  const speakHindi = (text: string) => {

    if (!window.speechSynthesis) return;

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "hi-IN";
    speech.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang === "hi-IN");

    if (hindiVoice) speech.voice = hindiVoice;

    speech.onstart = () => setIsSpeaking(true);
    speech.onend = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

  };

  const pauseVoice = () => {
    window.speechSynthesis.pause();
    setIsSpeaking(false);
  };

  // helper to detect crop
  const isCropImage = (data: DiagnosisResult) => {

    if (!data) return false;

    const invalidWords = [
      "no crop",
      "not a crop",
      "unknown object",
      "not plant",
      "unable to detect"
    ];

    const disease = (data.disease || "").toLowerCase();

    return !invalidWords.some(word => disease.includes(word));

  };

  const translateToHindi = (data: DiagnosisResult): HindiTranslation => {

    return {
      disease: data.disease,
      confidence: data.confidence,
      severity: data.severity,
      description: `इस बीमारी का विवरण: ${data.descriptionHindi}`,
      treatment: `उपचार: ${data.treatmentHindi}`,
      prevention: `बचाव के उपाय: ${data.preventionHindi}`
    };

  };

  const handleUpload = async (file: File) => {

    setPreview(URL.createObjectURL(file));
    setResult(null);
    setHindiResult(null);

    const form = new FormData();
    form.append("image", file);

    try {

      setLoading(true);

      const res = await axios.post<DiagnosisResult>("/api/crop-diagnosis", form);

      const data = res.data;

      // crop validation
      if (!isCropImage(data)) {

        const msg = `
        आपने जो फोटो अपलोड की है उसमें कोई फसल दिखाई नहीं दे रही है।
        कृपया फसल की पत्ती या पौधे की साफ फोटो अपलोड करें।
        `;

        speakHindi(msg);

        setResult({
          error: "No crop detected"
        } as DiagnosisResult);

        return;

      }

      const hindi = translateToHindi(data);
      console.log(hindi);

      setResult(data);
      setHindiResult(hindi);

      const voiceMessage = `
      आपकी फसल में ${hindi.disease} नाम की बीमारी पाई गई है।
      इसकी गंभीरता ${hindi.severity} स्तर की है।
      ${hindi.treatment}.
      ${hindi.prevention}.
      `;

      speakHindi(voiceMessage);

    } catch {

      speakHindi(`
      माफ़ कीजिए, इस समय फसल का विश्लेषण नहीं हो पाया।
      कृपया थोड़ी देर बाद फिर से प्रयास करें।
      `);

      alert("Diagnosis failed");

    } finally {

      setLoading(false);

    }

  };

  return (

    <Container maxWidth="md" sx={{ py: 6 }}>

      {/* Header */}

      <Stack direction="row" spacing={2} alignItems="center" mb={4}>

        <Avatar sx={{ bgcolor: "primary.main", width: 60, height: 60 }}>
          <PsychologyIcon fontSize="large" />
        </Avatar>

        <Box>
          <Typography variant="h4" fontWeight="bold">
            AI Crop Doctor
          </Typography>

          <Typography color="text.secondary">
            Upload a crop leaf photo to detect disease
          </Typography>
        </Box>

      </Stack>

      {/* Upload */}

      <Card
        sx={{
          borderRadius: 4,
          p: 4,
          textAlign: "center",
          border: "2px dashed #4caf50",
          background: "#f9fff9"
        }}
      >

        <Button
          variant="contained"
          size="large"
          component="label"
          startIcon={<CameraAltIcon />}
          sx={{ px: 4, py: 1.5 }}
        >

          Upload Crop Image

          <input
            hidden
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) =>
              e.target.files &&
              handleUpload(e.target.files[0])
            }
          />

        </Button>

        <Typography mt={2} color="text.secondary">
          Use camera or gallery to upload leaf image
        </Typography>

      </Card>

      {/* Image Preview */}

      {preview && (

        <Fade in>

          <Box mt={4} textAlign="center">

            <img
              src={preview}
              alt="Preview"
              style={{
                maxWidth: "100%",
                borderRadius: 12,
                maxHeight: 320
              }}
            />

          </Box>

        </Fade>

      )}

      {/* Loading */}

      {loading && (

        <Box mt={5} textAlign="center">

          <CircularProgress size={60} />

          <Typography mt={2}>
            AI is analyzing your crop...
          </Typography>

        </Box>

      )}

      {/* Result */}

      {result && !loading && !result.error && (

        <Fade in>

          <Card sx={{ mt: 5, borderRadius: 4 }}>

            <CardContent>

              <Typography variant="h5" fontWeight="bold">
                Diagnosis Result
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* English */}

              <Typography variant="h6">
                Disease: {result.disease}
              </Typography>

              <Typography mt={1}>
                Confidence: {result.confidence}
              </Typography>

              <Typography mt={1}>
                Severity: {result.severity}
              </Typography>

              <Typography mt={2}>
                {result.description}
              </Typography>

              <StepList
                title="Treatment Steps"
                text={result.treatment}
              />
              <StepList
                title="Prevention"
                text={result.prevention}
              />

              {/* Hindi Section */}

              {hindiResult && (

                <Box mt={4}>

                  <Divider sx={{ mb: 2 }} />

                  <Typography variant="h6" color="primary">
                    हिंदी में जानकारी
                  </Typography>

                  <Typography mt={2}>
                    बीमारी: {hindiResult.disease}
                  </Typography>

                  <Typography mt={1}>
                    गंभीरता: {hindiResult.severity}
                  </Typography>

                  <Typography mt={2}>
                    {hindiResult.description}
                  </Typography>

                  <StepList
                    title="उपचार के उपाय"
                    text={result.treatmentHindi}
                  />

                  <StepList
                    title="बचाव के उपाय"
                    text={result.preventionHindi}
                  />

                </Box>

              )}

              {/* Voice replay */}

              <Button
                sx={{ mt: 3 }}
                startIcon={<VolumeUpIcon />}
                variant="outlined"
                onClick={() =>
                  speakHindi(`
                  आपकी फसल में ${hindiResult?.disease} बीमारी है।
                  ${hindiResult?.treatment}.
                  ${hindiResult?.prevention}.
                  `)
                }
              >
                Listen Again
              </Button>
              <Button
                sx={{ mt: 3, ml: 1 }}
                startIcon={<VolumeDown />}
                variant="outlined"
                disabled={!isSpeaking}
                onClick={pauseVoice}
              >
                Pause
              </Button>

            </CardContent>

          </Card>

        </Fade>

      )}

      {/* No crop */}

      {result?.error && (

        <Alert severity="warning" sx={{ mt: 4 }}>
          No crop detected. Please upload crop leaf image.
        </Alert>

      )}

    </Container>

  );

}