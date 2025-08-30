import { getCallId } from './getCallId';
import { getImageData } from './getImageData';
import axios from 'axios';
import mixpanel from '../libs/mixpanel';
import { GmailUserType, CanvaUserType } from '../types';
import { getUserCapabilitiesToken } from '@canva/app-bundling-experiment';

export const generatePattern = async (
  images,
  setUser,
  setSelectedImage,
  setImages,
  setImageZoom,
  user: GmailUserType | CanvaUserType,
  numberOfImages,
  setRequestState,
  prompt,
  style,
  setPrompt,
  setIsGeneratingImages,
  setProgressBarValue,
  handleLogin,
  setErrMsgHeader,
  setErrMsgBody,
  setShowError,
  canvaId,
  setPromptErrorState,
  setCallId
) => {
  try {
    if (!user) {
      await handleLogin();
      setIsGeneratingImages(false);
    }

    const userId = user.loginMethod === 'gmail' ? user.uid : user.canvaId;

    mixpanel.track('Canva user clicks on generate pattern button', {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
      prompt,
      numberOfImages,
      style: style || '',
    });

    if (images?.length > 0) {
      setImages(null);
      setSelectedImage(null);
      setImageZoom(80);
    }

    setRequestState('loading');

    // Data To Get Call ID
    const dataToGetCallId = {
      prompt,
      negative_prompt: '',
      n_images: numberOfImages,
      webapp_version: '1.1.0',
      request_user_id: userId,
      request_user_membership: user.membership,
      img_height: 512,
      img_width: 512,
      text_guidance_scale: 7,
      source: 'canva',
      style_name: style || 'None',
      loginMethod: user.loginMethod,
    };

    // GET CALL ID
    const callIdResponse = await getCallId('text', dataToGetCallId);

    mixpanel.track('CanvaUserGetsCallId', {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
      ...callIdResponse.data,
      ...dataToGetCallId,
    });

    if (!callIdResponse.success && callIdResponse.restricted_content) {
      setShowError(true);
      setErrMsgHeader('Unable to generate images. ');
      setErrMsgBody(callIdResponse.message);

      setIsGeneratingImages(false);
      setRequestState('error');
      setProgressBarValue(0);

      mixpanel.track('CanvaUserFailsToGetCallId', {
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
        ...callIdResponse.data,
        ...dataToGetCallId,
      });

      setCallId('');

      return;
    }

    if (!callIdResponse.success) {
      setShowError(true);
      setErrMsgHeader('Unable to generate images. ');
      setErrMsgBody('No credits were deducted, please try again later.');

      setIsGeneratingImages(false);
      setRequestState('error');
      setProgressBarValue(0);

      mixpanel.track('CanvaUserFailsToGetCallId', {
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
        ...callIdResponse.data,
        ...dataToGetCallId,
      });

      setCallId('');

      return;
    }

    setProgressBarValue(25);

    // store the call ID
    setCallId(callIdResponse.data.call_id);

    // GET IMAGE DATA callIdResponse.call_id
    const imageDataResponse: any = await getImageData(
      callIdResponse.data.call_id,
      userId,
      numberOfImages,
      512,
      callIdResponse.token
    );

    mixpanel.track('CanvaUserGetsImagesData', {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
      ...imageDataResponse.data,
      ...dataToGetCallId,
    });

    if (!imageDataResponse.success && imageDataResponse.restricted_content) {
      setShowError(true);
      setErrMsgHeader('Unable to generate images. ');
      setErrMsgBody(imageDataResponse.message);
      setIsGeneratingImages(false);
      setRequestState('error');
      setProgressBarValue(0);

      mixpanel.track('CanvaUserFailsToGetImagesData', {
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
        ...imageDataResponse.data,
        ...dataToGetCallId,
      });

      setCallId('');

      return;
    }

    if (!imageDataResponse.success) {
      setShowError(true);
      setErrMsgHeader('Unable to generate images. ');
      setErrMsgBody('No credits were deducted, please try again later.');
      setIsGeneratingImages(false);
      setRequestState('error');
      setProgressBarValue(0);

      mixpanel.track('CanvaUserFailsToGetImagesData', {
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
        ...imageDataResponse.data,
        ...dataToGetCallId,
      });

      setCallId('');

      return;
    }

    setProgressBarValue(50);

    let newUserData: CanvaUserType | GmailUserType = user;

    setProgressBarValue(75);

    if (user.loginMethod === 'gmail') {
      // const token = await auth.getCanvaUserToken();
      const userCapabilitiesToken = await getUserCapabilitiesToken();
      const response = await axios.post(
        `${BACKEND_HOST}/getUserData`,
        {
          uid: user?.uid,
        },
        {
          headers: {
            Authorization: `Bearer ${userCapabilitiesToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.data;

      const userCapabilitiesTokenRes = await axios.post(
        `${BACKEND_HOST}/canvaLogin`,
        {},
        {
          headers: {
            Authorization: `Bearer ${userCapabilitiesToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const { premiumAccess } = await userCapabilitiesTokenRes.data;

      newUserData = { ...data.user, loginMethod: 'gmail', premiumAccess };
    }

    if (user.loginMethod === 'canva') {
      const userCapabilitiesToken = await getUserCapabilitiesToken();
      const res = await axios.post(
        `${BACKEND_HOST}/canvaLogin`,
        {},
        {
          headers: {
            Authorization: `Bearer ${userCapabilitiesToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await res.data;
      if (!data.success) {
        // TODO: Show error alert
      }

      newUserData = data.data;
    }

    setUser(newUserData);
    setShowError(false);
    setPromptErrorState(false);

    setImages(imageDataResponse.data.imgs_dict_list);

    setTimeout(() => {
      setProgressBarValue(100);
      setIsGeneratingImages(false);
      setProgressBarValue(0);
    }, 1000);

    setRequestState('success');
  } catch (error: any) {
    setPrompt('');

    if (images.length > 0) {
      setImages([]);
    }

    setRequestState('error');

    setShowError(true);

    setErrMsgHeader('Unable to generate images. ');

    if (!error.success && error.restricted_content) {
      setErrMsgBody(error.message);
    } else {
      setErrMsgBody('No credits were deducted, please try again later.');
    }

    setIsGeneratingImages(false);
    setProgressBarValue(0);

    const userId = user.loginMethod === 'gmail' ? user.uid : user.canvaId;

    mixpanel.track('CanvaUserFailsToGenerateImages', {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
    });

    setCallId('');
  }
};
