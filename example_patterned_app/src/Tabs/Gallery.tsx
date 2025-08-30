/*React*/
import React, { useContext, useEffect, useRef, useState } from 'react';

/*Context*/
import { ImagesContext } from '../context/images.context';
import { TabsContext } from '../context/tabs.context';
import { UserContext } from '../context/user.context';

/*Styles*/
import clsx from 'clsx';
import canvaStyles from 'styles/custom.css';

/*Libs*/
import { useInView } from 'react-intersection-observer';
import Fuse from 'fuse.js';
import Papa from 'papaparse';
import { isDesktop, isMobileOnly } from 'react-device-detect';
import { isIos, isIPad, isIPhone } from '../helpers/deviceDetect';

/*Components*/
import { ImagePreview, Accordion, Loading } from '../components';

/*Hooks*/
import { useDebounce } from '../hooks/useDebounce';

/*Helpers*/
import { delay } from '../helpers/delay';
import { shuffleArrayByIndices } from '../helpers';

/*Constants*/
// @ts-ignore
import csvFile from '../constants/gallery_dataset.csv';

/*Types*/
import { Image } from '../types';

/*Icons*/
import { LuSearch, LuXCircle } from 'react-icons/lu';
import { Button, Grid } from '@canva/app-ui-kit';

/*Libs*/
import mixpanel from '../libs/mixpanel';
import { LazyLoadImage } from '../components/LazyLoadImage';
import { DummyLoadingCards } from '../components/DummyLoadingCards';
import { requestUpgrade } from '@canva/app-bundling-experiment';

export const Gallery = () => {
  /*Context*/
  const {
    setOpenGalleryPreviewAccordion,
    searchTerm,
    setSearchTerm,
    setImages,
    setPrompt,
    setNumberOfImages,
  } = useContext(ImagesContext);
  const { canvaId, user } = useContext(UserContext);

  const { setActive } = useContext(TabsContext);

  /*General gallery state*/
  const chunkSize = 50;
  const filteredImageChunkSize = 50;
  const [gallerySample, setGallerySample] = useState([]);

  const [galleryStartIndex, setGalleryStartIndex] = useState(0);
  const [filteredImagesStartIndex, setFilteredImagesStartIndex] = useState(0);

  /*Gallery State*/
  const [galleryImages, setGalleryImages] = useState<Image[]>([]);
  const [loadingGalleryImages, setLoadingGalleryImages] = useState(true);

  /*Filtered Gallery State*/
  const [filteredGalleryImages, setFilteredGalleryImages] = useState<Image[]>(
    []
  );
  const [displayedFilteredGalleryItemsLength, setFilteredGalleryImagesLength] =
    useState(0);
  const [displayedFilteredGalleryItems, setDisplayedFilteredGalleryItems] =
    useState<Image[]>([]);
  const [loadingFilteredGalleryImages, setLoadingFilteredGalleryImages] =
    useState(false);

  /*Searching state*/
  const [userSearching, setUserSearching] = useState(false);
  const debounceValue: any = useDebounce<string>(() => searchTerm, 1000);

  /*Image preview*/
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  /* Set Loading gallery image to false when mount the component*/
  useEffect(() => {
    setLoadingGalleryImages(false);
  }, []);

  /*Search input*/
  const handleSearchTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserSearching(true);
    if (showImagePreview) {
      setShowImagePreview(false);
    }
    setSearchTerm(e.target.value);
  };

  /*Load Gallery images*/
  useEffect(() => {
    const fetchCsvData = async () => {
      Papa.parse(csvFile, {
        delimiter: ',',
        // @ts-ignore
        newline: '',
        quoteChar: '"',
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const gallery = result.data.map((res: any) => ({
            ...res,
          }));

          setGallerySample(gallery as any);
        },
      });
    };

    fetchCsvData();
  }, []);

  // Fuse.js options
  const fuseOptions = {
    keys: ['text'],
    shouldSort: true,
    threshold: 0.3,
  };

  // Create a new instance of Fuse
  const fuse = new Fuse(gallerySample, fuseOptions);

  /*Update filtered gallery images when user changes the search word*/
  useEffect(() => {
    setFilteredGalleryImages([]);
    setFilteredImagesStartIndex(0);

    setLoadingFilteredGalleryImages(true);

    const searchResults = fuse.search(debounceValue);

    const data: any = searchResults.map((result) => result.item);

    setFilteredGalleryImagesLength(data.length);

    /*Select the first 10 images of the filtered data*/
    const endIndex = Math.min(filteredImageChunkSize, data.length);

    delay();

    const filteredItems = data.slice(0, endIndex);

    setFilteredGalleryImages(data);
    setDisplayedFilteredGalleryItems(filteredItems);

    setFilteredImagesStartIndex(endIndex);

    setLoadingFilteredGalleryImages(false);

    setUserSearching(false);
  }, [debounceValue]);

  /*Refs to a gallery and filtered images*/
  const { ref: galleryRef, inView: galleryRefInView } = useInView({
    threshold: 0,
  });
  const { ref: filterGalleryRef, inView: filterGalleryRefInView } = useInView({
    threshold: 0,
  });

  /*Load more gallery Images*/
  const loadMoreItems = async () => {
    setLoadingGalleryImages(true);

    const endIndex = Math.min(
      galleryStartIndex + chunkSize,
      shuffleArrayByIndices(gallerySample).length
    );

    const newItems: any = shuffleArrayByIndices(gallerySample).slice(
      galleryStartIndex,
      endIndex
    );

    await delay();

    if (galleryImages.length > 0) {
      const userId = user?.loginMethod === 'gmail' ? user?.uid : user?.canvaId;

      mixpanel.track('Canva user scrolls in gallery', {
        numberOfImages: galleryImages.length + newItems.length,
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
      });
    }

    setGalleryImages((prev) => [...galleryImages, ...newItems]);
    setGalleryStartIndex(endIndex);
    setLoadingGalleryImages(false);
  };

  /*Load Gallery image when mount the component*/
  useEffect(() => {
    loadMoreItems();
  }, []);

  /*Load Filtered Gallery image when user is searching*/
  const loadMoreFilteredItems = async () => {
    setLoadingFilteredGalleryImages(true);
    const endIndex = Math.min(
      filteredImagesStartIndex + chunkSize,
      displayedFilteredGalleryItemsLength
    );

    const newItems: any = filteredGalleryImages.slice(
      filteredImagesStartIndex,
      endIndex
    );
    await delay();

    if (displayedFilteredGalleryItems.length > 0) {
      const userId = user?.loginMethod === 'gmail' ? user?.uid : user?.canvaId;

      mixpanel.track('Canva user scrolls throw filtered images on gallery', {
        numberOfImages: displayedFilteredGalleryItems.length + newItems.length,
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
      });
    }

    setDisplayedFilteredGalleryItems((prev) => [...prev, ...newItems]);
    setFilteredImagesStartIndex(endIndex);
    setLoadingFilteredGalleryImages(false);
  };

  /*Load more filtered images when loading component shows up in the filtered images*/
  const [isLoadingMoreFilteredImages, setIsLoadingMoreFilteredImages] =
    useState(false);
  useEffect(() => {
    setIsLoadingMoreFilteredImages(true);
    if (filterGalleryRefInView) {
      loadMoreFilteredItems().then(() => {
        setIsLoadingMoreFilteredImages(false);
      });
    }
  }, [filterGalleryRefInView]);

  /*Load more gallery images when loading component shows up in the filtered images*/

  const [isLoadingGalleryItems, setIsLoadingGalleryItems] = useState(false);
  useEffect(() => {
    setIsLoadingGalleryItems(true);

    if (galleryRefInView) {
      loadMoreItems().then(() => {
        setIsLoadingGalleryItems(false);
      });
    }
  }, [galleryRefInView]);

  /*Handle if the search term is not found*/
  const handleGenerateNotfoundSearchTerm = () => {
    const userId = user?.loginMethod === 'gmail' ? user?.uid : user?.canvaId;
    mixpanel.track('Canva user clicks on generate for not found search term', {
      searchTerm: debounceValue,
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
    });

    setImages([]);
    setPrompt(searchTerm);
    setNumberOfImages(2);
    setActive('generate');
    setSearchTerm('');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/*Search input*/}
      <div
        className={clsx(canvaStyles.gallerySearchInputWrapper)}
        style={{
          zIndex: 99999999,
          boxSizing: 'border-box',
          width: isDesktop && '93.5vw',
          background: 'var(--ui-kit-color-surface)',
          // marginTop: "2rem",
          paddingBlock: isIPhone ? '1rem' : '',
          height: '4rem',
          maxHeight: '4rem',
          position: 'relative',
        }}
      >
        {/* Input for search*/}
        <div
          style={{
            maxWidth: '94.5vw',
            width: '100%',
            height: '4rem',
            maxHeight: '4rem',
            marginBottom: '0.4rem',
          }}
        >
          <LuSearch
            style={{
              position: 'absolute',
              top: isIos
                ? isIPhone
                  ? '2rem'
                  : isIPad
                  ? '1rem'
                  : '4rem'
                : '1rem',
              left: '0.7rem',
              width: '1.8rem',
              height: '1.8rem',
              paddingLeft: '0.2rem',
              transition: 'all 0.2s ease',
            }}
            color={searchTerm.length > 0 ? 'white' : '#878889'}
          />
          <input
            type='text'
            name='search'
            value={searchTerm}
            onChange={handleSearchTermChange}
            placeholder='Search for a pattern'
            className={clsx(canvaStyles.gallerySearchInput)}
            style={{
              paddingLeft: '3rem',
              paddingRight: '3.5rem',
              maxWidth: '100vw',
              width: '100%',
              backgroundColor: 'var(--ui-kit-color-surface)',
              height: '100%',
              boxSizing: 'border-box',
              border: '1px solid var(--ui-kit-color-border)',
              paddingBlock: isIPhone ? '2rem' : '',
            }}
          />
          <LuXCircle
            style={{
              display: searchTerm?.length > 0 ? 'flex' : 'none',
              position: 'absolute',
              top: isIos ? (isIPad || isIPhone ? '3rem' : '4rem') : '0.8rem',
              right: '1rem',
              width: '2.5rem',
              height: '2.5rem',
              paddingRight: '0.2rem',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
            }}
            fill='var(--ui-kit-color-tertiary)' // #878889
            color='rgb(24, 25, 27)'
            onClick={() => setSearchTerm('')}
          />
        </div>
      </div>
      {/*TODO: GET BACK TO THE PREVIEW*/}
      <div style={{ position: 'relative' }}>
        {/*Image preview*/}
        {showImagePreview && (
          <div
            style={{ position: 'absolute', zIndex: 999999999, width: '100%' }}
          >
            <Accordion title='Preview' showImagePreview={showImagePreview}>
              <ImagePreview
                selectedImage={selectedImage}
                imageZoom={80}
                tab='gallery'
                setShowImagePreview={setShowImagePreview}
              />
            </Accordion>
          </div>
        )}
      </div>

      {/*Gallery*/}
      <div
        style={{
          overflowY: 'scroll',
          marginTop: galleryImages.length > 0 ? '1.1rem' : '',
        }}
      >
        {!userSearching && searchTerm.length === 0 ? (
          <div>
            {/*Gallery images*/}
            <div
              style={{
                overflowY: isLoadingGalleryItems ? 'hidden' : 'scroll',
                marginTop: galleryImages.length > 0 ? '1.1rem' : '',
              }}
            >
              <Grid
                columns={2}
                alignX='center'
                alignY='center'
                spacingX='1u'
                spacingY='1u'
              >
                {galleryImages.map((pic, idx) => {
                  return (
                    <LazyLoadImage
                      key={idx}
                      src={pic.imgUrl}
                      premium={pic.premium}
                      onClick={async () => {
                        if (pic.premium === 'true' && !user?.premiumAccess) {
                          await requestUpgrade();
                          return;
                        }

                        setShowImagePreview(true);
                        setOpenGalleryPreviewAccordion(true);

                        setSelectedImage(pic.imgUrl);

                        const userId =
                          user?.loginMethod === 'gmail'
                            ? user?.uid
                            : user?.canvaId;

                        mixpanel.track('User click on image to preview', {
                          distinct_id: userId,
                          userId: userId,
                          canvaUserId: user?.canvaId || canvaId,
                          image: pic.imgUrl,
                        });
                      }}
                      alt={pic.text}
                      className={clsx(canvaStyles.galleryImage)}
                      loading='lazy'
                    />
                  );
                })}
              </Grid>

              {/*Loading*/}
              <div
                ref={galleryRef}
                style={{
                  width: '100%',
                  height: '25px',
                  maxHeight: '150px',
                  marginTop: galleryImages.length > 0 ? '0.85rem' : '',
                }}
              >
                <Grid
                  columns={2}
                  alignX='center'
                  alignY='center'
                  spacingX='1u'
                  spacingY='1u'
                >
                  <DummyLoadingCards />
                </Grid>
              </div>
            </div>
          </div>
        ) : (
          !userSearching &&
          searchTerm.length >= 1 &&
          (displayedFilteredGalleryItems.length === 0 ? (
            <>
              <div className={clsx(canvaStyles.galleryNotFound)}>
                <p
                  style={{
                    textAlign: 'center',
                    marginTop: '5rem',
                    marginBottom: '2rem',
                    maxWidth: '100%',
                    fontSize: '1.5rem',
                    lineHeight: '2.6rem',
                  }}
                >
                  No result for found for{' '}
                  <span className={clsx(canvaStyles.galleryNotFoundSearchTerm)}>
                    &lsquo;{searchTerm}&rsquo;
                  </span>
                  . You may use our AI to make your own unique pattern.
                </p>
              </div>
              <div style={{ maxWidth: '97%' }}>
                <Button
                  variant='primary'
                  stretch={true}
                  onClick={handleGenerateNotfoundSearchTerm}
                >
                  {
                    (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '1.4rem',
                            lineHeight: '2.6rem',
                            color: 'white',
                          }}
                        >
                          Create
                        </span>
                      </div>
                    ) as any
                  }
                </Button>
              </div>
            </>
          ) : (
            /*Filtered images*/
            <div
              style={{
                overflowY: isLoadingMoreFilteredImages ? 'hidden' : 'scroll',
                marginTop: filteredGalleryImages.length > 0 ? '1.1rem' : '',
              }}
            >
              <Grid
                columns={2}
                alignX='center'
                alignY='center'
                spacingX='1u'
                spacingY='1u'
              >
                {displayedFilteredGalleryItems.map((pic, idx) => {
                  return (
                    <LazyLoadImage
                      premium={pic.premium}
                      key={idx}
                      src={pic.imgUrl}
                      onClick={async () => {
                        if (pic.premium === 'true' && !user?.premiumAccess) {
                          await requestUpgrade();
                          return;
                        }

                        setShowImagePreview(true);
                        setOpenGalleryPreviewAccordion(true);

                        setSelectedImage(pic.imgUrl);

                        const userId =
                          user?.loginMethod === 'gmail'
                            ? user?.uid
                            : user?.canvaId;

                        mixpanel.track('User click on image to preview', {
                          distinct_id: userId,
                          userId: userId,
                          canvaUserId: user?.canvaId || canvaId,
                          image: pic.imgUrl,
                        });
                      }}
                      alt={pic.text}
                      className={clsx(canvaStyles.galleryImage)}
                      loading='lazy'
                    />
                  );
                })}
              </Grid>

              {/*Loading*/}
              <div
                ref={filterGalleryRef}
                style={{
                  background: 'transparent',
                  width: '100%',
                  height: '25px',
                  maxHeight: '150px',
                  marginTop:
                    displayedFilteredGalleryItems.length > 0 ? '0.85rem' : '',
                }}
              >
                <Grid
                  columns={2}
                  alignX='center'
                  alignY='center'
                  spacingX='1u'
                  spacingY='1u'
                >
                  <DummyLoadingCards />
                </Grid>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
