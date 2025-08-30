import React, { useState, useEffect, useContext } from 'react';
import { isAndroid, isIPhone } from '../helpers/deviceDetect';
import { PremiumBadge } from '../../sdk/app-bundling-experiment/components';
import { UserContext } from '../context/user.context';

export const LazyLoadImage = ({
  src,
  onClick,
  alt,
  className,
  loading,
  premium,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState('https://via.placeholder.com/250x250');
  const { user } = useContext(UserContext);

  useEffect(() => {
    const img = new Image();

    img.onload = () => {
      setTimeout(() => {
        setImageLoaded(true);
        setImgSrc(src);
      }, 300);
    };

    img.src = src;
  }, [src]);

  return (
    <>
      <div
        style={{
          maxHeight: isIPhone || isAndroid ? '100%' : '150px',
          height: isIPhone || isAndroid ? '100%' : '150px',
          width: '100%',
          background: '#424344',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        {!imageLoaded && (
          <div
            style={{
              maxHeight: isIPhone || isAndroid ? '100%' : '150px',
              height: isIPhone || isAndroid ? '100%' : '150px',
              width: '100%',
              background: '#424344',
            }}
          />
        )}
        {imageLoaded && (
          <div style={{ position: 'relative' }}>
            <img
              src={imgSrc}
              alt={alt}
              className={className}
              loading={loading}
              onClick={onClick}
            />
            {premium === 'true' && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    bottom: '2.5rem',
                    right: '0.8rem',
                    zIndex: 99999999999999999999999999999999999999,
                  }}
                >
                  <PremiumBadge
                    experimentalPremiumAppUi={user?.premiumAccess}
                  />
                </div>
                <div>y</div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};
