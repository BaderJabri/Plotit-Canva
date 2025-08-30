/**
 * Third-party package imports.
 */
import * as crypto from 'crypto';
import axios from 'axios';

require('dotenv').config();
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import morgan from 'morgan';
import Sentry from '@sentry/node';
import { ProfilingIntegration } from '@sentry/profiling-node';
import jwt from 'jsonwebtoken';

/**
 * Local module imports.
 */
import { redisClient } from './libs/redis';
import { db, auth } from './libs/firebase';
import { decodeCanvaToken } from './middleware/decode_canva_token';
import { getCallId } from './Controllers/getCallId';
import { getImageData } from './Controllers/getImageData';
import { removeCanvaApp } from './Controllers/removeCanvaApp';
import { logout } from './Controllers/logout';
import { getMe } from './Controllers/me';
import { getAuthState } from './Controllers/getAuthState';
import { authGoogleRedirect } from './Controllers/authGoogleRedirect';
import { uploadImagesToFirebase } from './Controllers/uploadImagesToFirebase';
import { getUserData } from './Controllers/getUserData';

const packageJson =
  process.env.NODE_ENV === 'local'
    ? require('./package.json')
    : require('../package.json');

import { mixpanel } from './helpers/mixpanel';

import { getNextMonthDate } from './helpers/getNextMonthDate';

import AWS from 'aws-sdk';
import multer from 'multer';
import { getFirstDayOfNextMonth } from './helpers/getFirstDayOfNextMonth';

const upload = multer();

AWS.config.update({
  accessKeyId: process.env.AWS_S3_ACCESSID,
  secretAccessKey: process.env.AWS_S3_SECTRETKEY,
});

const s3 = new AWS.S3({
  signatureVersion: 'v4',
  region: process.env.AWS_S3_REGION,
});

/**
 * Express application setup.
 */
const app = express();

app.post(
  '/uploadToAws',
  decodeCanvaToken,
  upload.single('file'),
  async (req: any, res) => {
    try {
      const userId = req.canva.userId;
      const fileName = `user-upload-${Date.now()}-${Math.random() * 99999999}-${req.body.filename}`;
      const file = req.file; // `multer` middleware handles the file

      console.log({ body: req.body, file });

      const params = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileName,
        ContentType: file.mimetype,
        Expires: 1020,
      };

      const signedUrl = s3.getSignedUrl('putObject', params);

      console.log({ signedUrl });

      const response = await axios.put(signedUrl, file.buffer, {
        headers: {
          'Content-Type': file.mimetype,
        },
      });

      if (response.status === 200) {
        const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.amazonaws.com/${fileName}`;
        return res
          .status(200)
          .json({ status: 200, data: fileUrl, message: 'Success.' });
      } else {
        return res.status(response.status).json({
          status: response.status,
          data: null,
          message: 'Failed to upload file.',
        });
      }
    } catch (error) {
      console.error('Error uploading to AWS:', error);
      return res.status(500).json({
        status: 500,
        data: null,
        message: 'Something went wrong! Please try again later.',
      });
    }
  }
);
