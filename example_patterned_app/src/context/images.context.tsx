import React, { createContext, useState } from "react";
import { Image } from "../types";
import { Styles } from "../constants";

type ImagesContextType = {
  setImages: React.Dispatch<React.SetStateAction<Image[]>>;
  images: Image[];
  selectedImage: string;
  setSelectedImage: React.Dispatch<React.SetStateAction<string>>;
  imageZoom: number;
  setImageZoom: React.Dispatch<React.SetStateAction<number>>;
  prompt: string;
  setPrompt: React.Dispatch<React.SetStateAction<string>>;
  addImageLoading: boolean;
  setAddImageLoading: React.Dispatch<React.SetStateAction<boolean>>;
  isGeneratingImages: boolean;
  setIsGeneratingImages: React.Dispatch<React.SetStateAction<boolean>>;
  numberOfImages: number;
  setNumberOfImages: React.Dispatch<React.SetStateAction<number>>;
  errorMessage: string;
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>;
  style: string;
  setStyle: React.Dispatch<React.SetStateAction<string>>;
  progressBarValue: number;
  setProgressBarValue: React.Dispatch<React.SetStateAction<number>>;
  openGalleryPreviewAccordion: boolean;
  setOpenGalleryPreviewAccordion: React.Dispatch<React.SetStateAction<boolean>>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  promptErrorState: boolean;
  setPromptErrorState: React.Dispatch<React.SetStateAction<boolean>>;
  callId: string;
  setCallId: React.Dispatch<React.SetStateAction<string>>;
  styleName: typeof Styles[number]["styleName"] | undefined;
  setStyleName: (value: typeof Styles[number]["styleName"] | undefined) => void;
};

// Create the user context with a default value
export const ImagesContext = createContext<ImagesContextType>({
  images: [],
  selectedImage: "",
  setImages: () => {},
  setSelectedImage: () => {},
  imageZoom: 80,
  setImageZoom: () => {},
  prompt: "",
  setPrompt: () => {},
  addImageLoading: false,
  setAddImageLoading: () => {},
  isGeneratingImages: false,
  setIsGeneratingImages: () => {},
  numberOfImages: 1,
  setNumberOfImages: () => {},
  errorMessage: "",
  setErrorMessage: () => {},
  setStyle: () => {},
  style: "",
  progressBarValue: 0,
  setProgressBarValue: () => {},
  openGalleryPreviewAccordion: false,
  setOpenGalleryPreviewAccordion: () => {},
  searchTerm: "",
  setSearchTerm: () => {},
  promptErrorState: false,
  setPromptErrorState: () => {},
  callId: "",
  setCallId: () => {},
  styleName: undefined,
  setStyleName: () => {},
});

// User context provider component
export const ImagesProvider = ({ children }: { children: React.ReactNode }) => {
  const [images, setImages] = useState<Image[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [imageZoom, setImageZoom] = useState<number>(80);
  const [prompt, setPrompt] = useState<string>("");
  const [addImageLoading, setAddImageLoading] = useState<boolean>(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState<boolean>(false);
  const [numberOfImages, setNumberOfImages] = useState<number>(2);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [style, setStyle] = useState<string>("");
  const [progressBarValue, setProgressBarValue] = useState<number>(0);
  const [openGalleryPreviewAccordion, setOpenGalleryPreviewAccordion] =
    useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [promptErrorState, setPromptErrorState] = useState<boolean>(false);
  const [callId, setCallId] = useState("");
  const [styleName, setStyleName] = useState<string | undefined>(undefined);

  return (
    <ImagesContext.Provider
      value={{
        images,
        setImages,
        selectedImage,
        setSelectedImage,
        imageZoom,
        setImageZoom,
        setPrompt,
        prompt,
        addImageLoading,
        setAddImageLoading,
        isGeneratingImages,
        setIsGeneratingImages,
        setNumberOfImages,
        numberOfImages,
        errorMessage,
        setErrorMessage,
        setStyle,
        style,
        setProgressBarValue,
        progressBarValue,
        openGalleryPreviewAccordion,
        setOpenGalleryPreviewAccordion,
        setSearchTerm,
        searchTerm,
        setPromptErrorState,
        promptErrorState,
        callId,
        setCallId,
        styleName,
        setStyleName,
      }}
    >
      {children}
    </ImagesContext.Provider>
  );
};
