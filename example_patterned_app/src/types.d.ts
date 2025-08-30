export type APIState = "idle" | "loading" | "success" | "error";

export interface Image {
  imgUrl: string;
  text?: string;
  premium?: string;
}

export interface CallIdProps {
  type: string;
  data: {
    prompt: string;
    negative_prompt: string;
    n_images: number;
    webapp_version: string;
    request_user_id: string;
    request_user_membership: string;
    img_height: number;
    img_width: number;
    text_guidance_scale: number;
  };
  token: string;
}

export interface GmailUserType {
  uid: string;
  canvaId: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  credit: number;
  subscriptionCredits: number;
  creationDate: Date;
  isActive: boolean;
  membership: string;
  renewalMembership: string;
  creditExpirationDate: string;
  privateImages: boolean;
  userHasActivePlan: boolean;
  usedCredits: number;
  loginMethod: "gmail";
  premiumAccess: boolean;
}

export interface CanvaUserType {
  credits: number;
  membership: "Free" | "Premium";
  premiumAccess: boolean;
  loginMethod: "canva";
  canvaId: string;
  creditExpirationDate: string;
}

export type Size = {
  width: number;
  height: number;
};

export type Position = {
  top: number;
  left: number;
};

export type offset = {
  x: number;
  y: number;
};

export type Placements = "full-drop" | "half-drop" | "brick";
