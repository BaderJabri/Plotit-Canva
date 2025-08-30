import axios from 'axios';
import { CallIdProps } from '../types';
import { auth } from '@canva/user';
import { getUserCapabilitiesToken } from '@canva/app-bundling-experiment';

export const getCallId = async (
  type: CallIdProps['type'],
  data: CallIdProps['data']
) => {
  // const token = await auth.getCanvaUserToken();

  const token = await getUserCapabilitiesToken();

  try {
    // Define the apu url
    const GET_CALL_ID = `${BACKEND_HOST}/callId`;

    // API Request
    const res = await axios.post(GET_CALL_ID, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'request-source': 'canva-app',
      },
    });

    return { data: res.data, success: true, token: res.data.token };
  } catch (error: any) {
    if (error.response.data.restricted_content) {
      return {
        data: [],
        success: false,
        message: error.response.data.error,
        restricted_content: error.response.data.restricted_content,
      };
    }

    return { data: [], success: false };
  }
};
