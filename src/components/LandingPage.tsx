import React, { useState, useRef } from 'react';
import { Box, Button, Rows, ProgressBar, Title, Text, FileInput } from "@canva/app-ui-kit";
import styles from './LandingPage.module.css';

interface LandingPageProps {
  onPlotsGenerated: (data: any) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onPlotsGenerated }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const intervalIdRef = useRef<NodeJS.Timer>();

  const ESTIMATED_TIME_TO_COMPLETE_IN_MS = 30 * 1000; // 30 seconds
  const INTERVAL_DURATION_IN_MS = 100; // 0.1 seconds
  const TOTAL_PROGRESS_PERCENTAGE = 100;
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

  const resetLoadingProgressbar = () => {
    clearInterval(intervalIdRef.current);
    setIsLoading(false);
    setProgress(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }
    setIsLoading(true);
    setError(null);
    setProgress(0);

    const totalNumberOfProgressBarUpdates = Math.ceil(ESTIMATED_TIME_TO_COMPLETE_IN_MS / INTERVAL_DURATION_IN_MS);
    let updateCount = 1;

    intervalIdRef.current = setInterval(() => {
      if (updateCount > totalNumberOfProgressBarUpdates) {
        clearInterval(intervalIdRef.current);
        return;
      }
      setProgress(prevProgress => {
        const nextProgressValue = prevProgress + Math.ceil(TOTAL_PROGRESS_PERCENTAGE / totalNumberOfProgressBarUpdates);
        return Math.min(nextProgressValue, TOTAL_PROGRESS_PERCENTAGE);
      });
      updateCount += 1;
    }, INTERVAL_DURATION_IN_MS);

    try {
      const uploadedFileUrl = await uploadFile(file);
      const callId = await getCallId(uploadedFileUrl);
      const plotsData = await getPlots(callId);
      onPlotsGenerated(plotsData);
    } catch (err: any) {
      console.error('Error:', err);
      setError(`An error occurred: ${err.message}`);
    } finally {
      resetLoadingProgressbar();
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    // Get pre-signed URL
    const response = await fetch(`https://amrakm--dev-plotit-api-fastapi-app.modal.run/get-upload-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName: file.name }),
    });

    if (!response.ok) {
      console.log(response);
      throw new Error(`Failed to get upload URL: ${response.statusText}`);
    }

    const { url, success }: { url: string; success: boolean } = await response.json();

    if (!success) {
      throw new Error('Failed to get upload URL');
    }

    // Upload file to pre-signed URL
    const uploadResponse = await fetch(url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error(`Failed to upload file: ${uploadResponse.statusText}`);
    }

    return url.split('?')[0]; // Return the base URL without query parameters
  };

  const getCallId = async (fileUrl: string): Promise<string> => {
    const response = await fetch(`https://amrakm--dev-plotit-api-fastapi-app.modal.run/generate-plots-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ "url": fileUrl }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const data = await response.json();
    return data.call_id;
  };

  const getPlots = async (callId: string): Promise<any> => {
    while (true) {
      const response = await fetch(`https://amrakm--dev-plotit-api-fastapi-app.modal.run/get-plots/${callId}`);
      
      if (response.status === 200) {
        return await response.json();
      } else if (response.status !== 202) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const handleFileChange = (files: File[]) => {
    if (files && files.length > 0) {
      const selectedFile = files[0];
      if (selectedFile.size > MAX_FILE_SIZE) {
        setError('File size exceeds 10MB limit. Please choose a smaller file.');
        setFile(null);
      } else {
        setFile(selectedFile);
        setError(null);
      }
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center">
        <Rows spacing="3u">
          <div style={{ marginTop: '2rem'}}>
          <Title alignment="center" size="small">
            Generating Plots
          </Title>
          </div>
          <div style={{ width: '90%', margin: '0 auto' }}>
            <ProgressBar value={progress} ariaLabel="loading progress bar" />
          </div>
          <div style={{ width: '95%' }}>
          <Text alignment="center" tone="tertiary" size="small">
            Data magic in progress! We're working on transforming your CSV into striking visual insights.
          </Text>
          </div>
        </Rows>
      </Box>
    );
  }

  return (
    <div className={styles.landingPage}>
      <div className={styles.landingPageContent}>
        <Title alignment="center" size="medium">
          Upload a CSV or XLS file to generate plots:
        </Title>
        <div style={{ marginTop: '1.5rem'}}>
          <form onSubmit={handleSubmit}>
            <FileInput
              accept={['.csv', '.xls', '.xlsx']}
              stretchButton
              onDropAcceptedFiles={handleFileChange}
              className={styles.landingPageFileInput}
            />
            <p className={styles.landingPageFileInfo}>
              {file ? file.name : 'Maximum file size 10mb files, accepted format: CSV, XLS, XLSX'}
            </p>
            <Button
              variant="primary"
              type="submit"
              stretch
              disabled={!file}
            >
              Generate Plots
            </Button>
          </form>
        </div>
        {error && <p className={styles.landingPageError}>{error}</p>}
      </div>
    </div>
  );
};

export default LandingPage;